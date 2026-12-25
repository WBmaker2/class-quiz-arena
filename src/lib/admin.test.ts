import { describe, expect, it } from 'vitest';
import { sha256Hex } from './sha256';
import { TEACHER_NOT_ALLOWLISTED, isMasterEmail } from './admin';

describe('admin', () => {
  it('recognizes the master email', () => {
    const hash = sha256Hex('admin@example.com');
    expect(isMasterEmail('admin@example.com', hash)).toBe(true);
    expect(isMasterEmail('Admin@Example.com', hash)).toBe(true);
    expect(isMasterEmail('teacher@example.com', hash)).toBe(false);
    expect(isMasterEmail('teacher@example.com')).toBe(false);
    expect(isMasterEmail(null)).toBe(false);
    expect(isMasterEmail(undefined)).toBe(false);
  });

  it('has a help message for unlisted teachers', () => {
    expect(TEACHER_NOT_ALLOWLISTED).toContain('마스터 관리자');
  });
});
