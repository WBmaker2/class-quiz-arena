import { beforeEach, describe, expect, it } from 'vitest';
import { loadDailyProgress, missionViews, recordDailyProgress, todayKey } from './dailyMissions';

beforeEach(() => {
  localStorage.clear();
});

describe('dailyMissions', () => {
  it('formats today as a local date key', () => {
    expect(todayKey(new Date(2026, 9, 19))).toBe('2026-10-19');
  });

  it('starts from zero progress', () => {
    expect(loadDailyProgress('2026-10-19')).toEqual({ battles: 0, wins: 0, correct: 0 });
  });

  it('accumulates progress', () => {
    recordDailyProgress({ battles: 1, wins: 1, correct: 3 }, '2026-10-19');
    const progress = recordDailyProgress({ battles: 1, correct: 2 }, '2026-10-19');
    expect(progress).toEqual({ battles: 2, wins: 1, correct: 5 });
  });

  it('ignores negative deltas', () => {
    const progress = recordDailyProgress({ battles: -5, wins: -1, correct: -3 }, '2026-10-19');
    expect(progress).toEqual({ battles: 0, wins: 0, correct: 0 });
  });

  it('marks missions done when the target is reached', () => {
    const views = missionViews({ battles: 3, wins: 1, correct: 10 });
    expect(views.find((mission) => mission.id === 'play-3-battles')?.done).toBe(true);
    expect(views.find((mission) => mission.id === 'win-2-battles')?.done).toBe(false);
    expect(views.find((mission) => mission.id === 'get-10-correct')?.done).toBe(true);
  });
});
