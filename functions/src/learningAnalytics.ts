import { Timestamp } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { db } from './admin';
import { enforceRateLimit } from './rateLimit';

/**
 * 최근 30일 대결 기록에서 학습 패턴을 요약한다.
 * 과목 정보는 battle 문서에 없으므로 시간대·승률·정답 수만 다룬다.
 */
export const analyzeLearningPattern = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  try {
    enforceRateLimit(uid, 'analyzeLearningPattern');
  } catch {
    throw new HttpsError('resource-exhausted', '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.');
  }

  const since = Timestamp.fromDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const snapshot = await db
    .collection('battles')
    .where('uid', '==', uid)
    .where('endedAt', '>=', since)
    .orderBy('endedAt', 'desc')
    .limit(100)
    .get();

  let wins = 0;
  let correct = 0;
  let totalAnswers = 0;
  const hourBuckets = new Array<number>(24).fill(0);
  const activeDays = new Set<string>();

  for (const doc of snapshot.docs) {
    const data = doc.data();
    if (data.winnerUid === uid) wins += 1;
    correct += Number(data.correctCount) || 0;
    totalAnswers += Number(data.correctCount) || 0;
    const endedAt = data.endedAt instanceof Timestamp ? data.endedAt.toDate() : null;
    if (endedAt) {
      const kst = new Date(endedAt.getTime() + 9 * 60 * 60 * 1000);
      hourBuckets[kst.getUTCHours()] += 1;
      activeDays.add(kst.toISOString().slice(0, 10));
    }
  }

  const battles = snapshot.size;
  let preferredHour: number | null = null;
  let maxCount = 0;
  hourBuckets.forEach((count, hour) => {
    if (count > maxCount) {
      maxCount = count;
      preferredHour = hour;
    }
  });

  return {
    battles,
    wins,
    winRate: battles === 0 ? 0 : wins / battles,
    correct,
    totalAnswers,
    activeDays: activeDays.size,
    preferredHour,
  };
});
