export interface PlayerStats {
  winCount: number;
  streak: number;
  level: number;
  correctCount: number;
  answerCount: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: (stats: PlayerStats) => boolean;
  reward: { xp: number; stars: number };
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_battle',
    title: '첫 대결',
    description: '첫 문제에 답해 보세요',
    icon: '🎯',
    condition: (stats) => stats.answerCount >= 1,
    reward: { xp: 20, stars: 5 },
  },
  {
    id: 'first_win',
    title: '첫 승리',
    description: '첫 대결에서 승리하세요',
    icon: '🏆',
    condition: (stats) => stats.winCount >= 1,
    reward: { xp: 50, stars: 10 },
  },
  {
    id: 'streak_3',
    title: '3연승',
    description: '3연승을 달성하세요',
    icon: '🔥',
    condition: (stats) => stats.streak >= 3,
    reward: { xp: 80, stars: 15 },
  },
  {
    id: 'streak_5',
    title: '5연승',
    description: '5연승을 달성하세요',
    icon: '⚡',
    condition: (stats) => stats.streak >= 5,
    reward: { xp: 100, stars: 20 },
  },
  {
    id: 'level_5',
    title: '레벨 5',
    description: '레벨 5에 도달하세요',
    icon: '🌟',
    condition: (stats) => stats.level >= 5,
    reward: { xp: 150, stars: 30 },
  },
  {
    id: 'level_10',
    title: '레벨 10',
    description: '레벨 10에 도달하세요',
    icon: '⭐',
    condition: (stats) => stats.level >= 10,
    reward: { xp: 200, stars: 50 },
  },
  {
    id: 'correct_50',
    title: '정답 50개',
    description: '누적 정답 50개를 달성하세요',
    icon: '✅',
    condition: (stats) => stats.correctCount >= 50,
    reward: { xp: 100, stars: 20 },
  },
  {
    id: 'correct_100',
    title: '정답 100개',
    description: '누적 정답 100개를 달성하세요',
    icon: '💯',
    condition: (stats) => stats.correctCount >= 100,
    reward: { xp: 250, stars: 60 },
  },
];

export function isAchievementEarned(achievement: Achievement, stats: PlayerStats): boolean {
  return achievement.condition(stats);
}

/** 아직 달성하지 않은 업적만 반환한다. */
export function checkAchievements(stats: PlayerStats, unlockedIds: string[]): Achievement[] {
  return ACHIEVEMENTS.filter(
    (achievement) => !unlockedIds.includes(achievement.id) && achievement.condition(stats),
  );
}

/** 프로필 값에서 정답 수를 보수적으로 추정한다. correctRate는 0~1 또는 0~100을 모두 받는다. */
export function statsFromProfile(profile: {
  winCount?: number;
  streak?: number;
  level?: number;
  answerCount?: number;
  correctRate?: number;
}): PlayerStats {
  const answerCount = profile.answerCount ?? 0;
  const correctRateRaw = profile.correctRate ?? 0;
  const correctRate = correctRateRaw > 1 ? correctRateRaw / 100 : correctRateRaw;
  return {
    winCount: profile.winCount ?? 0,
    streak: profile.streak ?? 0,
    level: profile.level ?? 1,
    answerCount,
    correctCount: Math.round(answerCount * correctRate),
  };
}
