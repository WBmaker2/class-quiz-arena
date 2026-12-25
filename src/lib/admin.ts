import { sha256Hex } from './sha256';

/** 마스터 관리자 이메일(소문자)의 SHA-256 값. 주소를 저장소에 남기지 않으려고 값만 둔다. firestore.rules와 같아야 한다. */
export const MASTER_ADMIN_EMAIL_SHA256 = '53e4537aafeaab61d48bc4b9ab1e9f3a4bd6c9f816d58005e8383845cd2b627d';

export function isMasterEmail(
  email: string | null | undefined,
  expectedHash: string = MASTER_ADMIN_EMAIL_SHA256,
): boolean {
  return Boolean(email) && sha256Hex(String(email).trim().toLowerCase()) === expectedHash;
}

export const TEACHER_NOT_ALLOWLISTED = '등록된 선생님 계정이 아니에요. 마스터 관리자에게 문의해주세요';
