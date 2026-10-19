/**
 * 간단한 인메모리 호출 제한기.
 * Cloud Functions 인스턴스마다 따로 동작하므로 강한 보장은 아니지만,
 * 한 인스턴스에 몰리는 연속 호출(연타·중복 클릭)을 막는 1차 방어선이다.
 */
export interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  now?: () => number;
}

export function createRateLimiter({ maxRequests, windowMs, now = Date.now }: RateLimiterOptions) {
  const store = new Map<string, RateLimitEntry>();

  function check(key: string): boolean {
    const currentTime = now();
    const entry = store.get(key);
    if (!entry || currentTime >= entry.resetAt) {
      store.set(key, { count: 1, resetAt: currentTime + windowMs });
      return true;
    }
    if (entry.count >= maxRequests) return false;
    entry.count += 1;
    return true;
  }

  function reset(): void {
    store.clear();
  }

  return { check, reset, size: () => store.size };
}

const limiters = new Map<string, ReturnType<typeof createRateLimiter>>();

/** 액션별 기본 제한: 1분에 30회. */
export function enforceRateLimit(uid: string, action: string): void {
  let limiter = limiters.get(action);
  if (!limiter) {
    limiter = createRateLimiter({ maxRequests: 30, windowMs: 60_000 });
    limiters.set(action, limiter);
  }
  if (!limiter.check(uid)) {
    throw new Error(`RATE_LIMIT_EXCEEDED:${action}`);
  }
}
