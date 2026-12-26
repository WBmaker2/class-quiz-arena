import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { requireTeacherGemini, toCallableError } from './byok';
import { callGeminiText } from './gemini';
import { enforceRateLimit } from './rateLimit';

interface TutorInput {
  questionText: string;
  correctAnswer: string;
  studentAnswer?: string;
  subject?: string;
  grade?: number;
}

function validateInput(data: unknown): TutorInput {
  const input = (data ?? {}) as Record<string, unknown>;
  const questionText = typeof input.questionText === 'string' ? input.questionText.trim() : '';
  const correctAnswer = typeof input.correctAnswer === 'string' ? input.correctAnswer.trim() : '';
  if (!questionText || !correctAnswer) {
    throw new HttpsError('invalid-argument', '문제와 정답이 필요해요.');
  }
  return {
    questionText: questionText.slice(0, 500),
    correctAnswer: correctAnswer.slice(0, 200),
    studentAnswer: typeof input.studentAnswer === 'string' ? input.studentAnswer.slice(0, 200) : undefined,
    subject: typeof input.subject === 'string' ? input.subject.slice(0, 30) : undefined,
    grade: typeof input.grade === 'number' ? input.grade : undefined,
  };
}

/**
 * 학생의 오답을 짧고 친절하게 설명해 주는 AI 튜터.
 * 담당 선생님이 본인의 Gemini 키(apiKey)로만 부를 수 있다. 키가 없으면 failed-precondition으로 알린다.
 */
export const aiTutor = onCall(async (request) => {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  try {
    enforceRateLimit(request.auth.uid, 'aiTutor');
  } catch {
    throw new HttpsError('resource-exhausted', '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.');
  }

  const input = validateInput(request.data);
  const { apiKey } = await requireTeacherGemini(request);

  const prompt = [
    '초등학생에게 문제 풀이를 설명해 줘.',
    input.grade ? `학년: ${input.grade}학년` : '',
    input.subject ? `과목: ${input.subject}` : '',
    `문제: ${input.questionText}`,
    `정답: ${input.correctAnswer}`,
    input.studentAnswer ? `학생이 고른 답: ${input.studentAnswer}` : '학생이 답을 고르지 못했어.',
    '3문장 이내로, 왜 정답인지와 학생이 헷갈린 부분을 짚어 줘. 이모지는 쓰지 마.',
  ]
    .filter(Boolean)
    .join('\n');

  const explanation = await callGeminiText(prompt, apiKey).catch((err) => {
    throw toCallableError(err);
  });
  return { explanation: explanation.trim().slice(0, 1000) };
});
