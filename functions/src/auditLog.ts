import { FieldValue } from 'firebase-admin/firestore';
import { db } from './admin';

/** 선생님·관리자 동작을 감사 로그로 남긴다. 실패해도 원래 동작을 막지 않는다. */
export async function logAuditEvent(uid: string, action: string, details: Record<string, unknown>): Promise<void> {
  try {
    await db.collection('auditLogs').add({
      uid,
      action,
      details,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch {
    /* 감사 로그 실패는 사용자 요청을 막지 않는다. */
  }
}
