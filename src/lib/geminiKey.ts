/**
 * 선생님 본인의 Gemini API 키를 이 브라우저에만 보관한다.
 * - 기본(개인 PC): localStorage에 두고 계속 기억한다.
 * - 공용 PC 체크: sessionStorage에만 두어 창을 닫거나 로그아웃하면 사라진다.
 * 키는 로그인한 계정(uid)별로 나눠 둔다.
 */
const KEY_PREFIX = 'quiz-arena-gemini-key:';
const PUBLIC_PC_KEY = 'quiz-arena-public-pc';

function attempt<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    // 저장소가 막혀 있어도 입력한 키로 이번 요청은 쓸 수 있다
    return fallback;
  }
}

function removeAllKeys(store: Storage): void {
  for (const name of Object.keys(store)) {
    if (name.startsWith(KEY_PREFIX)) store.removeItem(name);
  }
}

export function isPublicPc(): boolean {
  return attempt(() => window.localStorage.getItem(PUBLIC_PC_KEY) === '1', false);
}

export function loadGeminiKey(uid: string): string {
  return attempt(() => {
    const store = isPublicPc() ? window.sessionStorage : window.localStorage;
    return store.getItem(KEY_PREFIX + uid) ?? '';
  }, '');
}

export function saveGeminiKey(uid: string, key: string): void {
  attempt(() => {
    const name = KEY_PREFIX + uid;
    const value = key.trim();
    window.localStorage.removeItem(name);
    window.sessionStorage.removeItem(name);
    if (value) (isPublicPc() ? window.sessionStorage : window.localStorage).setItem(name, value);
  }, undefined);
}

/** 공용 PC 여부를 바꾸고, 저장해 둔 키를 알맞은 곳으로 옮긴다. */
export function setPublicPc(uid: string, publicPc: boolean): void {
  attempt(() => {
    const key = loadGeminiKey(uid);
    if (publicPc) {
      window.localStorage.setItem(PUBLIC_PC_KEY, '1');
      removeAllKeys(window.localStorage);
    } else {
      window.localStorage.removeItem(PUBLIC_PC_KEY);
      removeAllKeys(window.sessionStorage);
    }
    saveGeminiKey(uid, key);
  }, undefined);
}

/** 로그아웃 때 부른다. 공용 PC로 쓰던 키만 지운다. */
export function clearPublicPcKeys(): void {
  attempt(() => removeAllKeys(window.sessionStorage), undefined);
}
