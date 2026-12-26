import { HttpsError, onCall } from 'firebase-functions/v2/https';

import { db } from './admin';
import { requireTeacherGemini, toCallableError } from './byok';
import { GEMINI_MODEL, callGeminiText, extractJsonArray } from './gemini';

import {
  AI_DAILY_LIMIT,
  kindMix,
  kstToday,
  nextUsage,
  requireAuth,
  validateGenerateArenaInput,
  validateProblems,
  type DraftProblem,
  type GenerateArenaInput,
  type UsageState,
} from './validate';

/** Request shape Task 5's editor sends (all fields plain JSON). */
export interface GenerateArenaRequest {
  grade: number;
  subject: string;
  standards: string[];
  count: number;
  topic?: string;
  /** 선생님 본인의 Gemini API 키. 저장하지 않는다. */
  apiKey: string;
}

/** Response: problems only. Nothing is persisted — the editor saves
 * the final arena after teacher review, so no orphan docs accumulate. */
export interface GenerateArenaResponse {
  problems: DraftProblem[];
}

function buildPrompt(input: GenerateArenaInput): string {
  const topicLine = input.topic ? `주제: ${input.topic}\n` : '';
  const mix = kindMix(input.count);
  return [
    '초등학생이 읽는 쉬운 말로 문제를 만들어줘.',
    `학년: ${input.grade} (이 학년 수준의 어휘와 문장 길이를 써줘. 저학년은 짧은 문장, 쉬운 말로.)`,
    `과목: ${input.subject}`,
    `성취기준: ${input.standards.join(', ')} (기준 동사의 수준에 맞춰 출제해. '알기'는 예시·상황으로 이해를 확인하고, '적용하기'는 실생활 문장제·사례 판단으로 내줘.)`,
    topicLine,
    `문제 수: ${input.count}개 — 4지선다 ${mix.choice}개, O/X ${mix.ox}개, 단답형 주관식 ${mix.short}개.`,
    '너무 쉬운 문제(상식선에서 풀리는 것)와 너무 어려운 문제(상위 학년 개념)는 내지 마.',
    '4지선다 오답은 학생들이 흔히 하는 실수(오개념)로 만들어. O/X 문제는 단정적 표현 함정을 1개 이상 넣어. 단답형 정답은 30자 이내 짧은 답으로.',
    '각 문제는 해설 1줄을 포함하고, 해설에는 왜 정답인지 이유를 써줘. 반드시 JSON 배열만 출력해줘.',
    '형식: [{"kind": "choice"|"ox"|"short", "text": "...", "options": ["...", "...", "...", "..."], "answerIndex": 0, "answerText": "단답형일 때만", "explanation": "..."}]',
    '(choice면 options 4개, ox면 options ["O","X"]에 answerIndex 0 또는 1, short면 options [] 와 answerText 필수)',
  ].join('\n');
}

export const generateArena = onCall(
  async (request): Promise<GenerateArenaResponse> => {
    const authed = requireAuth(request);
    if (!authed.ok) {
      console.error('generateArena failed', { stage: 'auth', error: authed.error });
      throw new HttpsError('unauthenticated', authed.error);
    }

    const parsed = validateGenerateArenaInput(request.data);
    if (!parsed.ok) {
      console.error('generateArena failed', { stage: 'input', error: parsed.error });
      throw new HttpsError('invalid-argument', parsed.error);
    }

    const { uid, apiKey } = await requireTeacherGemini(request);

    // 요금폭탄 방지: 교사 1명 하루 20회(KST 기준).
    // 실패한 호출은 횟수를 깎지 않는다: Gemini 성공 뒤에만 차감한다.
    const today = kstToday();
    const usageRef = db.collection('aiUsage').doc(uid);
    const preSnap = await usageRef.get();
    const pre = preSnap.exists ? (preSnap.data() as UsageState) : null;
    if (!nextUsage(pre, today).allowed) {
      console.error('generateArena failed', { stage: 'quota', used: pre?.count ?? 0, limit: AI_DAILY_LIMIT });
      throw new HttpsError('resource-exhausted', '오늘 AI 만들기 20회를 다 썼어요. 내일 다시 해주세요.');
    }

    let raw: unknown;
    try {
      raw = extractJsonArray(await callGeminiText(buildPrompt(parsed.value), apiKey));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini call failed';
      console.error('generateArena failed', { stage: 'gemini', model: GEMINI_MODEL, error: message });
      throw toCallableError(err);
    }

    const problems = validateProblems(raw).slice(0, parsed.value.count);
    if (problems.length === 0) {
      console.error('generateArena failed', { stage: 'validate', error: 'No valid problems generated' });
      throw new HttpsError('internal', 'No valid problems generated');
    }

    // 성공한 뒤에만 하루 횟수를 1 올린다 (동시 호출 경합은 트랜잭션으로 막는다).
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(usageRef);
      const cur = snap.exists ? (snap.data() as UsageState) : null;
      const { allowed, next } = nextUsage(cur, today);
      if (!allowed) {
        throw new HttpsError('resource-exhausted', '오늘 AI 만들기 20회를 다 썼어요. 내일 다시 해주세요.');
      }
      tx.set(usageRef, next);
    });

    return { problems };
  },
);
