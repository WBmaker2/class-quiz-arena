import { createHash } from 'node:crypto';

/** 마스터 관리자 이메일(소문자)의 SHA-256 값. firestore.rules, src/lib/admin.ts와 같아야 한다. */
export const MASTER_ADMIN_EMAIL_SHA256 = '53e4537aafeaab61d48bc4b9ab1e9f3a4bd6c9f816d58005e8383845cd2b627d';

export function isMasterEmail(
  email: string | null | undefined,
  expectedHash: string = MASTER_ADMIN_EMAIL_SHA256,
): boolean {
  if (!email) return false;
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex') === expectedHash;
}
