export interface DailyMissionDef {
  id: string;
  kind: 'battles' | 'wins' | 'correct';
  title: string;
  description: string;
  target: number;
  reward: { xp: number; stars: number };
}

export interface DailyProgress {
  battles: number;
  wins: number;
  correct: number;
}

export const DAILY_MISSIONS: DailyMissionDef[] = [
  {
    id: 'play-3-battles',
    kind: 'battles',
    title: '3번 대결하기',
    description: '오늘 3번 대결하세요',
    target: 3,
    reward: { xp: 50, stars: 10 },
  },
  {
    id: 'win-2-battles',
    kind: 'wins',
    title: '2번 승리하기',
    description: '오늘 2번 승리하세요',
    target: 2,
    reward: { xp: 100, stars: 20 },
  },
  {
    id: 'get-10-correct',
    kind: 'correct',
    title: '10문제 맞히기',
    description: '오늘 10문제를 맞히세요',
    target: 10,
    reward: { xp: 75, stars: 15 },
  },
];

const EMPTY_PROGRESS: DailyProgress = { battles: 0, wins: 0, correct: 0 };

export function todayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function storageKey(dateKey: string): string {
  return `quiz-arena-daily-${dateKey}`;
}

function safeStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function loadDailyProgress(dateKey: string = todayKey()): DailyProgress {
  const storage = safeStorage();
  if (!storage) return { ...EMPTY_PROGRESS };
  try {
    const raw = storage.getItem(storageKey(dateKey));
    if (!raw) return { ...EMPTY_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<DailyProgress>;
    return {
      battles: Math.max(0, Number(parsed.battles) || 0),
      wins: Math.max(0, Number(parsed.wins) || 0),
      correct: Math.max(0, Number(parsed.correct) || 0),
    };
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

export function recordDailyProgress(delta: Partial<DailyProgress>, dateKey: string = todayKey()): DailyProgress {
  const current = loadDailyProgress(dateKey);
  const next: DailyProgress = {
    battles: current.battles + Math.max(0, delta.battles ?? 0),
    wins: current.wins + Math.max(0, delta.wins ?? 0),
    correct: current.correct + Math.max(0, delta.correct ?? 0),
  };
  const storage = safeStorage();
  if (storage) {
    try {
      storage.setItem(storageKey(dateKey), JSON.stringify(next));
    } catch {
      /* 저장 공간이 부족해도 앱 사용을 막지 않는다. */
    }
  }
  return next;
}

export interface DailyMissionView extends DailyMissionDef {
  current: number;
  done: boolean;
}

export function missionViews(progress: DailyProgress): DailyMissionView[] {
  return DAILY_MISSIONS.map((mission) => {
    const current = progress[mission.kind];
    return { ...mission, current, done: current >= mission.target };
  });
}
