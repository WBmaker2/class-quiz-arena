import { useCallback, useEffect, useState } from 'react';
import {
  LANGUAGE_CHANGE_EVENT,
  LANGUAGE_STORAGE_KEY,
  readStoredLanguage,
  translate,
  type Language,
} from '../i18n';

export function useTranslation() {
  const [language, setLanguageState] = useState<Language>(() => readStoredLanguage());

  useEffect(() => {
    const sync = () => setLanguageState(readStoredLanguage());
    window.addEventListener('storage', sync);
    window.addEventListener(LANGUAGE_CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(LANGUAGE_CHANGE_EVENT, sync);
    };
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      /* 저장할 수 없어도 현재 세션에서는 적용한다. */
    }
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(language, key, vars),
    [language],
  );

  return { t, language, setLanguage };
}
