import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { db } from './admin';

function kstDateKey(date: Date): string {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

/**
 * 매주 월요일 09:00(KST) 지난 7일 대결 기록을 사용자별로 집계해
 * weeklyReports/{uid} 문서를 만든다.
 */
export const generateWeeklyReports = onSchedule(
  { schedule: '0 9 * * 1', timeZone: 'Asia/Seoul' },
  async () => {
    const since = Timestamp.fromDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
    const battles = await db.collection('battles').where('endedAt', '>=', since).get();

    const perUser = new Map<string, { battles: number; wins: number; correct: number; xp: number }>();
    for (const doc of battles.docs) {
      const data = doc.data();
      const uid = typeof data.uid === 'string' ? data.uid : null;
      if (!uid) continue;
      const current = perUser.get(uid) ?? { battles: 0, wins: 0, correct: 0, xp: 0 };
      current.battles += 1;
      current.wins += data.winnerUid === uid ? 1 : 0;
      current.correct += Number(data.correctCount) || 0;
      current.xp += Number(data.earnedXp) || 0;
      perUser.set(uid, current);
    }

    const weekKey = kstDateKey(new Date());
    const batch = db.batch();
    for (const [uid, stats] of perUser.entries()) {
      batch.set(
        db.doc(`weeklyReports/${uid}_${weekKey}`),
        {
          uid,
          weekKey,
          ...stats,
          accuracy: stats.battles === 0 ? 0 : stats.correct / stats.battles,
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    }
    await batch.commit();
  },
);

/** 매일 03:00(KST) 30일 넘게 지난 종료/중단 대결방을 정리한다. */
export const cleanupOldRooms = onSchedule(
  { schedule: '0 3 * * *', timeZone: 'Asia/Seoul' },
  async () => {
    const cutoff = Timestamp.fromDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const oldRooms = await db
      .collection('rooms')
      .where('updatedAt', '<', cutoff)
      .where('status', 'in', ['finished', 'abandoned'])
      .limit(500)
      .get();

    if (oldRooms.empty) return;
    const batch = db.batch();
    for (const doc of oldRooms.docs) batch.delete(doc.ref);
    await batch.commit();
  },
);
