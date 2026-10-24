import { useEffect, useRef, useState } from 'react';
import BrandMark from './BrandMark';
import LanguageSelector from '../LanguageSelector';
import { useTranslation } from '../../hooks/useTranslation';

const NAV_ITEMS = [
  { href: '#features', key: 'landing.nav.features' },
  { href: '#how', key: 'landing.nav.how' },
  { href: '#classroom', key: 'landing.nav.classroom' },
  { href: '#faq', key: 'landing.nav.faq' },
] as const;

export default function LandingHeader({ onStart, pending }: { onStart: () => void; pending?: boolean }) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="landing-header">
      <div className="landing-header__inner">
        <a className="landing-brand" href="#top" aria-label={t('common.appName')}>
          <BrandMark />
          <span className="landing-brand__text">
            {t('common.appName')}
            <small>{t('landing.brandTagline')}</small>
          </span>
        </a>

        <nav className="landing-nav" aria-label={t('landing.nav.label')}>
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {t(item.key)}
            </a>
          ))}
        </nav>

        <div className="landing-header__actions">
          <LanguageSelector className="landing-lang landing-lang--header" />
          <button
            type="button"
            className="btn-primary landing-login btn-pulse"
            onClick={onStart}
            disabled={pending}
            aria-busy={pending || undefined}
          >
            {pending ? t('landing.header.loginPending') : t('landing.header.login')}
          </button>
          <button
            ref={menuButton}
            type="button"
            className="landing-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            aria-label={menuOpen ? t('landing.header.closeMenu') : t('landing.header.menu')}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={`landing-menu-icon${menuOpen ? ' is-open' : ''}`} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="landing-mobile-menu" className="landing-mobile-menu">
          <nav aria-label={t('landing.nav.label')}>
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                {t(item.key)}
                <span aria-hidden="true">→</span>
              </a>
            ))}
          </nav>
          <div className="landing-mobile-menu__lang">
            <LanguageSelector className="landing-lang" />
          </div>
        </div>
      )}
    </header>
  );
}
