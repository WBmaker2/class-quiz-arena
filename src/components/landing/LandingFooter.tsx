import BrandMark from './BrandMark';
import LanguageSelector from '../LanguageSelector';
import { useTranslation } from '../../hooks/useTranslation';

const LINKS = [
  { href: '#features', key: 'landing.footer.features' },
  { href: '#how', key: 'landing.footer.how' },
  { href: '#classroom', key: 'landing.footer.classroom' },
  { href: '#faq', key: 'landing.footer.faq' },
] as const;

export default function LandingFooter() {
  const { t } = useTranslation();

  return (
    <footer className="landing-footer">
      <div className="landing-footer__inner">
        <div className="landing-footer__brand">
          <a className="landing-brand" href="#top" aria-label={t('common.appName')}>
            <BrandMark size={30} />
            <span className="landing-brand__text">
              {t('common.appName')}
              <small>{t('landing.footer.tagline')}</small>
            </span>
          </a>
          <p className="landing-footer__note">{t('landing.footer.loginNote')}</p>
        </div>

        <nav className="landing-footer__links" aria-label={t('landing.nav.label')}>
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="landing-footer__language">
          <LanguageSelector className="landing-lang" />
        </div>
      </div>
      <div className="landing-footer__bottom">
        <span>{t('landing.footer.copyright')}</span>
        <span aria-hidden="true">✦</span>
      </div>
    </footer>
  );
}
