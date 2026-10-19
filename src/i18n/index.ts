import ko from './ko.json';
import en from './en.json';
import zh from './zh.json';
import ja from './ja.json';

export type Language = 'ko' | 'en' | 'zh' | 'ja';

export const LANGUAGE_LABELS: Record<Language, string> = {
  ko: '한국어',
  en: 'English',
  zh: '中文',
  ja: '日本語',
};

export const dictionaries: Record<Language, typeof ko> = { ko, en, zh, ja };

export const LANGUAGE_STORAGE_KEY = 'quiz-arena-language';
export const LANGUAGE_CHANGE_EVENT = 'quiz-arena-language-change';

export function isLanguage(value: unknown): value is Language {
  return value === 'ko' || value === 'en' || value === 'zh' || value === 'ja';
}

export function readStoredLanguage(): Language {
  try {
    const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(stored) ? stored : 'ko';
  } catch {
    return 'ko';
  }
}

export function translate(language: Language, key: string, vars?: Record<string, string | number>): string {
  const parts = key.split('.');
  let value: unknown = dictionaries[language];
  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = (value as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  if (typeof value !== 'string') return key;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}
