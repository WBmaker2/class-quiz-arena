import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useTranslation } from './useTranslation';
import { translate } from '../i18n';

beforeEach(() => {
  localStorage.clear();
});

describe('translate', () => {
  it('resolves nested keys', () => {
    expect(translate('ko', 'login.start')).toBe('Google 계정으로 시작하기');
    expect(translate('en', 'login.start')).toBe('Start with Google');
  });

  it('falls back to the key when missing', () => {
    expect(translate('ko', 'nope.missing')).toBe('nope.missing');
  });

  it('interpolates variables', () => {
    expect(translate('ko', 'common.greeting', { name: '민수' })).toBe('안녕하세요, 민수님');
    expect(translate('ko', 'role.teacher')).toBe('선생님으로 시작');
  });
});

describe('useTranslation', () => {
  it('defaults to Korean and switches language', () => {
    const { result } = renderHook(() => useTranslation());
    expect(result.current.language).toBe('ko');
    expect(result.current.t('login.title')).toBe('퀴즈 아레나');

    act(() => result.current.setLanguage('en'));
    expect(result.current.language).toBe('en');
    expect(result.current.t('login.title')).toBe('Quiz Arena');
    expect(localStorage.getItem('quiz-arena-language')).toBe('en');
  });
});
