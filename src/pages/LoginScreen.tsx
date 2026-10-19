import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import LanguageSelector from '../components/LanguageSelector';
import { useTranslation } from '../hooks/useTranslation';

export default function LoginScreen({ onStart, error }: { onStart: () => void; error?: string | null }) {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen grid place-items-center px-6 py-10">
      <div className="w-full max-w-md text-center">
        <Card>
          <p className="text-5xl mb-3" aria-hidden="true">
            🛡️
          </p>
          <h1 id="login-title" className="text-4xl font-extrabold mb-5 tracking-tight">{t('login.title')}</h1>
          <p id="login-description" className="text-[15px] mb-7 whitespace-pre-line font-bold">
            {t('login.description')}
          </p>
          <div aria-describedby="login-description">
            <PrimaryButton pulse onClick={onStart}>{t('login.start')}</PrimaryButton>
          </div>
          {error && <p className="mt-3 text-sm font-bold" role="alert" aria-live="assertive">{error}</p>}
          <div className="mt-4 flex justify-center">
            <LanguageSelector />
          </div>
        </Card>
      </div>
    </div>
  );
}
