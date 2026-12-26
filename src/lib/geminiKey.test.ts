import { beforeEach, describe, expect, it } from 'vitest';
import { clearPublicPcKeys, isPublicPc, loadGeminiKey, saveGeminiKey, setPublicPc } from './geminiKey';

describe('geminiKey', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('기본은 개인 PC로 보고 창을 닫아도 기억한다', () => {
    expect(isPublicPc()).toBe(false);
    saveGeminiKey('t1', ' my-key ');
    window.sessionStorage.clear();
    expect(loadGeminiKey('t1')).toBe('my-key');
  });

  it('공용 PC면 창을 닫을 때 사라지는 곳에만 둔다', () => {
    setPublicPc('t1', true);
    saveGeminiKey('t1', 'my-key');
    expect(loadGeminiKey('t1')).toBe('my-key');
    expect(JSON.stringify({ ...window.localStorage })).not.toContain('my-key');
    window.sessionStorage.clear();
    expect(loadGeminiKey('t1')).toBe('');
  });

  it('이미 저장한 키도 공용 PC로 바꾸면 옮긴다', () => {
    saveGeminiKey('t1', 'my-key');
    setPublicPc('t1', true);
    expect(JSON.stringify({ ...window.localStorage })).not.toContain('my-key');
    expect(loadGeminiKey('t1')).toBe('my-key');
    setPublicPc('t1', false);
    window.sessionStorage.clear();
    expect(loadGeminiKey('t1')).toBe('my-key');
  });

  it('공용 PC로 바꾸면 다른 선생님이 저장해 둔 키도 지운다', () => {
    saveGeminiKey('t2', 'other-key');
    setPublicPc('t1', true);
    expect(JSON.stringify({ ...window.localStorage })).not.toContain('other-key');
  });

  it('다른 선생님의 키는 보이지 않는다', () => {
    saveGeminiKey('t1', 'my-key');
    expect(loadGeminiKey('t2')).toBe('');
  });

  it('빈 값을 저장하면 지운다', () => {
    saveGeminiKey('t1', 'my-key');
    saveGeminiKey('t1', '');
    expect(loadGeminiKey('t1')).toBe('');
    expect(window.localStorage.length).toBe(0);
  });

  it('로그아웃 때 공용 PC 키만 지운다', () => {
    saveGeminiKey('t1', 'home-key');
    clearPublicPcKeys();
    expect(loadGeminiKey('t1')).toBe('home-key');
    setPublicPc('t1', true);
    clearPublicPcKeys();
    expect(loadGeminiKey('t1')).toBe('');
  });
});
