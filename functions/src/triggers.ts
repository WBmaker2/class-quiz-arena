import { FieldValue } from 'firebase-admin/firestore';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { db } from './admin';

/**
 * 새 사용자가 만들어지면 알림 문서를 남긴다.
 * 학생/선생님 모두 환영 알림을 받고, 학생이면 안내 문구가 조금 더 친절하다.
 */
export const onUserCreated = onDocumentCreated('users/{userId}', async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const user = snapshot.data();
  const isStudent = user.role !== 'teacher';
  await db.collection('notifications').add({
    userId: event.params.userId,
    type: 'welcome',
    message: isStudent ? '퀴즈 아레나에 오신 것을 환영해요! 선생님 초대 코드로 학급에 들어가 보세요.' : '퀴즈 아레나에 오신 것을 환영해요! 새 학급을 만들고 아레나를 준비해 보세요.',
    read: false,
    createdAt: FieldValue.serverTimestamp(),
  });
});
