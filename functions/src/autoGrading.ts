import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { requireTeacherGemini, toCallableError } from './byok';
import { callGeminiText, extractJsonObject } from './gemini';
import { enforceRateLimit } from './rateLimit';

interface EssayInput {
  questionText: string;
  studentAnswer: string;
  rubric: string[];
}

function validateInput(data: unknown): EssayInput {
  const input = (data ?? {}) as Record<string, unknown>;
  const questionText = typeof input.questionText === 'string' ? input.questionText.trim() : '';
  const studentAnswer = typeof input.studentAnswer === 'string' ? input.studentAnswer.trim() : '';
  const rubric = Array.isArray(input.rubric)
    ? input.rubric.filter((item): item is string => typeof item === 'string').slice(0, 10)
    : [];
  if (!questionText || !studentAnswer) {
    throw new HttpsError('invalid-argument', '문제와 학생 답안이 필요해요.');
  }
  return {
    questionText: questionText.slice(0, 1000),
    studentAnswer: studentAnswer.slice(0, 2000),
    rubric,
  };
}

/** 서술형 답안을 루브릭 기준으로 채점한다. 점수는 0~100. 담당 선생님이 본인의 Gemini 키(apiKey)로만 부를 수 있다. */
export const gradeEssay = onCall(async (request) => {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  try {
    enforceRateLimit(request.auth.uid, 'gradeEssay');
  } catch {
    throw new HttpsError('resource-exhausted', '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.');
  }

  const input = validateInput(request.data);
  const { apiKey } = await requireTeacherGemini(request);

  const prompt = [
    '초등학생 서술형 답안을 채점해 줘.',
    `문제: ${input.questionText}`,
    input.rubric.length ? `채점 기준:\n- ${input.rubric.join('\n- ')}` : '채점 기준: 정답의 핵심 개념 포함 여부',
    `학생 답안: ${input.studentAnswer}`,
    '반드시 JSON만 출력해: {"score": 0-100 정수, "feedback": "학생에게 줄 2문장 이내 피드백"}',
  ].join('\n');

  const text = await callGeminiText(prompt, apiKey).catch((err) => {
    throw toCallableError(err);
  });
  const parsed = extractJsonObject(text) as { score?: unknown; feedback?: unknown };
  const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)));
  const feedback = typeof parsed.feedback === 'string' ? parsed.feedback.slice(0, 500) : '';
  return { score, feedback };
});
