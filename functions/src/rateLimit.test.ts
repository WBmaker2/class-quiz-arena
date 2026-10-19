import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rateLimit';

describe('createRateLimiter', () => {
  it('allows up to the limit within a window', () => {
    let now = 0;
    const limiter = createRateLimiter({ maxRequests: 3, windowMs: 1000, now: () => now });
    expect(limiter.check('u1')).toBe(true);
    expect(limiter.check('u1')).toBe(true);
    expect(limiter.check('u1')).toBe(true);
    expect(limiter.check('u1')).toBe(false);
  });

  it('resets after the window passes', () => {
    let now = 0;
    const limiter = createRateLimiter({ maxRequests: 1, windowMs: 1000, now: () => now });
    expect(limiter.check('u1')).toBe(true);
    expect(limiter.check('u1')).toBe(false);
    now = 1001;
    expect(limiter.check('u1')).toBe(true);
  });

  it('tracks keys independently', () => {
    const limiter = createRateLimiter({ maxRequests: 1, windowMs: 1000 });
    expect(limiter.check('u1')).toBe(true);
    expect(limiter.check('u2')).toBe(true);
    expect(limiter.check('u1')).toBe(false);
  });
});
