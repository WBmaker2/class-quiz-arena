import { describe, expect, it } from 'vitest';
import ko from './ko.json';
import en from './en.json';
import zh from './zh.json';
import ja from './ja.json';

function flatten(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    flatten(child, prefix ? `${prefix}.${key}` : key),
  );
}

const languages = { ko, en, zh, ja } as const;

describe('landing translations', () => {
  const koKeys = flatten(ko.landing);

  it('has the same landing keys in every language', () => {
    for (const [language, dictionary] of Object.entries(languages)) {
      expect(flatten(dictionary.landing).sort(), language).toEqual(koKeys.sort());
    }
  });

  it('has no empty landing strings', () => {
    for (const [language, dictionary] of Object.entries(languages)) {
      for (const [key, value] of Object.entries(dictionary.landing as Record<string, unknown>)) {
        if (typeof value === 'string') {
          expect(value.trim(), `${language}.${key}`).not.toBe('');
        }
      }
      const all = flatten(dictionary.landing);
      expect(all.length, language).toBeGreaterThan(80);
    }
  });
});
