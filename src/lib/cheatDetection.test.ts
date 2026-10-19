import { describe, expect, it } from 'vitest';
import { detectSuspiciousActivity } from './cheatDetection';

describe('detectSuspiciousActivity', () => {
  it('flags impossibly fast answers', () => {
    const result = detectSuspiciousActivity({ answerTimesMs: [100, 120, 90, 80, 110], correctCount: 5, totalCount: 5 });
    expect(result?.type).toBe('impossible_speed');
  });

  it('flags perfect accuracy over many questions', () => {
    const result = detectSuspiciousActivity({
      answerTimesMs: [3000, 4000, 3500, 5000, 4500, 3200, 4100, 3900, 3700, 4200],
      correctCount: 10,
      totalCount: 10,
    });
    expect(result?.type).toBe('perfect_accuracy');
  });

  it('flags identical answer intervals', () => {
    const result = detectSuspiciousActivity({
      answerTimesMs: [2000, 2000, 2000, 2000, 2000, 2000],
      correctCount: 3,
      totalCount: 6,
    });
    expect(result?.type).toBe('unusual_pattern');
  });

  it('returns null for normal play', () => {
    const result = detectSuspiciousActivity({
      answerTimesMs: [3000, 5000, 4200, 6800, 3900],
      correctCount: 4,
      totalCount: 5,
    });
    expect(result).toBeNull();
  });
});
