import { HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import { db } from './admin';
import { GeminiRequestError } from './gemini';
import { isMasterEmail } from './masterAdmin';
import { authorizeArenaTeacher } from './validate';

/**
 * AI 기능 공용 문지기: 등록된 담당 선생님인지 확인하고, 그 선생님이 보낸 본인 Gemini 키를 돌려준다.
 * 서버에는 공용 키가 없다. 받은 키는 이번 요청에만 쓰고 저장하거나 로그로 남기지 않는다.
 */
export async function requireTeacherGemini(
  request: CallableRequest<unknown>,
): Promise<{ uid: string; apiKey: string }> {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  const { uid, token } = request.auth;

  const email = token.email_verified === true && typeof token.email === 'string' ? token.email : null;
  const profile = (await db.doc(`users/${uid}`).get()).data();
  const authz = authorizeArenaTeacher({
    authenticated: true,
    role: profile?.role,
    allowlisted: email ? (await db.doc(`teacherAllowlist/${email}`).get()).exists : false,
    master: isMasterEmail(email),
    ownerUid: uid,
    uid,
    classroomId: profile?.classroomId,
  });
  if (!authz.ok) throw new HttpsError('permission-denied', '등록된 선생님만 AI 기능을 쓸 수 있어요.');
  const classroom = await db.doc(`classrooms/${authz.classroomId}`).get();
  if (!classroom.exists || classroom.data()?.teacherId !== uid) {
    throw new HttpsError('permission-denied', '이 학급의 담당 선생님만 AI 기능을 쓸 수 있어요.');
  }

  return { uid, apiKey: readApiKey(request.data) };
}

function readApiKey(data: unknown): string {
  const raw = (data as { apiKey?: unknown } | null | undefined)?.apiKey;
  const apiKey = typeof raw === 'string' ? raw.trim() : '';
  if (!/^[A-Za-z0-9._-]{20,200}$/.test(apiKey)) {
    throw new HttpsError('failed-precondition', '선생님의 Gemini API 키를 확인해 주세요.');
  }
  return apiKey;
}

/** Gemini 호출 실패를 화면에 보여줄 수 있는 오류로 바꾼다. */
export function toCallableError(err: unknown): HttpsError {
  if (err instanceof HttpsError) return err;
  if (err instanceof GeminiRequestError && err.reason === 'key') {
    return new HttpsError('failed-precondition', '선생님의 Gemini API 키를 확인해 주세요.');
  }
  if (err instanceof GeminiRequestError && err.reason === 'quota') {
    return new HttpsError('unavailable', '이 API 키의 Gemini 사용량을 다 썼어요. 잠시 후 다시 시도해 주세요.');
  }
  return new HttpsError('internal', 'AI 응답을 받지 못했어요. 잠시 후 다시 시도해 주세요.');
}
