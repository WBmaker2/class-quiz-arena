import { LANGUAGE_LABELS, type Language } from '../i18n';
import { useTranslation } from '../hooks/useTranslation';

export default function LanguageSelector({ className }: { className?: string }) {
  const { language, setLanguage, t } = useTranslation();

  return (
    <select
      className={className}
      aria-label={t('common.language')}
      value={language}
      onChange={(event) => setLanguage(event.target.value as Language)}
    >
      {(Object.entries(LANGUAGE_LABELS) as Array<[Language, string]>).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
