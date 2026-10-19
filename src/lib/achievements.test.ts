import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, checkAchievements, isAchievementEarned, statsFromProfile, type PlayerStats } from './achievements';

const baseStats: PlayerStats = { winCount: 0, streak: 0, level: 1, correctCount: 0, answerCount: 0 };

describe('achievements', () => {
  it('unlocks the first battle achievement after one answer', () => {
    const stats = { ...baseStats, answerCount: 1 };
    const firstBattle = ACHIEVEMENTS.find((achievement) => achievement.id === 'first_battle')!;
    expect(isAchievementEarned(firstBattle, stats)).toBe(true);
  });

  it('requires five wins for the streak achievement', () => {
    const streakFive = ACHIEVEMENTS.find((achievement) => achievement.id === 'streak_5')!;
    expect(isAchievementEarned(streakFive, { ...baseStats, streak: 4 })).toBe(false);
    expect(isAchievementEarned(streakFive, { ...baseStats, streak: 5 })).toBe(true);
  });

  it('excludes already unlocked achievements', () => {
    const stats = { ...baseStats, answerCount: 1, winCount: 1 };
    const unlocked = checkAchievements(stats, ['first_battle']);
    expect(unlocked.map((achievement) => achievement.id)).toEqual(['first_win']);
  });

  it('converts profile rates into stats', () => {
    const stats = statsFromProfile({ winCount: 3, streak: 2, level: 4, answerCount: 20, correctRate: 0.75 });
    expect(stats.correctCount).toBe(15);
    expect(stats.level).toBe(4);
  });

  it('accepts percentage-style correct rates', () => {
    const stats = statsFromProfile({ answerCount: 20, correctRate: 75 });
    expect(stats.correctCount).toBe(15);
  });
});
