import Avatar from '../Avatar';
import { useTranslation } from '../../hooks/useTranslation';

function Check() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="m4 10 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function BattlePreview() {
  const { t } = useTranslation();

  return (
    <div className="battle-preview" aria-hidden="true">
      <span className="battle-preview__vs">VS</span>
      <span className="battle-preview__doodle battle-preview__doodle--one">✦</span>
      <span className="battle-preview__doodle battle-preview__doodle--two">✦</span>

      <div className="battle-preview__card">
        <div className="battle-preview__top">
          <span className="battle-preview__live">
            <i />
            {t('landing.hero.live')}
          </span>
          <span>{t('landing.hero.round')}</span>
        </div>

        <div className="battle-preview__players">
          <div className="battle-player">
            <Avatar animal="frog" size={42} />
            <span>{t('landing.hero.me')}</span>
            <strong>3</strong>
          </div>
          <span className="battle-preview__colon">:</span>
          <div className="battle-player battle-player--friend">
            <Avatar animal="panda" size={42} />
            <span>{t('landing.hero.friend')}</span>
            <strong>1</strong>
          </div>
        </div>

        <div className="battle-preview__question">
          <p>{t('landing.hero.question')}</p>
          <div className="battle-preview__answers">
            <span className="is-correct">
              355 <Check />
            </span>
            <span>345</span>
            <span>365</span>
            <span>445</span>
          </div>
        </div>

        <div className="battle-preview__foot">
          <span className="battle-chip">◷ {t('landing.hero.time')}</span>
          <span className="battle-chip battle-chip--gold">★ {t('landing.hero.stars')}</span>
          <span className="battle-chip battle-chip--level">{t('landing.hero.level')}</span>
        </div>
      </div>

      <div className="battle-preview__correct">{t('landing.hero.correct')}</div>
      <div className="battle-preview__example">{t('landing.hero.example')}</div>
    </div>
  );
}
