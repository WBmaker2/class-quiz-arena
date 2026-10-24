import { useEffect, useState, type ReactNode } from 'react';
import Avatar from '../components/Avatar';
import FeatureArt, { type FeatureArtName } from '../components/landing/FeatureArt';
import BattlePreview from '../components/landing/BattlePreview';
import LandingHeader from '../components/landing/LandingHeader';
import LandingFooter from '../components/landing/LandingFooter';
import { Illust } from '../components/illustrations';
import { useTranslation } from '../hooks/useTranslation';
import '../styles/landing.css';

export type LandingError = 'popupBlocked' | 'generic' | null;

const TICKER = [
  'landing.ticker.arenas',
  'landing.ticker.battle',
  'landing.ticker.curriculum',
  'landing.ticker.grades',
  'landing.ticker.avatars',
] as const;

const FAQ_KEYS = [1, 2, 3, 4, 5, 6, 7] as const;

const ANALYTICS_INSIGHTS = [
  { title: 'landing.analytics.hardTitle', body: 'landing.analytics.hardBody', color: '#f5a8c0' },
  { title: 'landing.analytics.coverageTitle', body: 'landing.analytics.coverageBody', color: '#7fb3e8' },
  { title: 'landing.analytics.reportsTitle', body: 'landing.analytics.reportsBody', color: '#8fd694' },
  { title: 'landing.analytics.csvTitle', body: 'landing.analytics.csvBody', color: '#ffd94d' },
] as const;

const SCENES = [
  {
    tag: 'landing.classroom.warmTag',
    title: 'landing.classroom.warmTitle',
    body: 'landing.classroom.warmBody',
    art: ['math-plus', 'math-dice'] as const,
    tone: 'gold',
  },
  {
    tag: 'landing.classroom.wrapTag',
    title: 'landing.classroom.wrapTitle',
    body: 'landing.classroom.wrapBody',
    art: ['math-pizza', 'math-scale'] as const,
    tone: 'green',
  },
  {
    tag: 'landing.classroom.reviewTag',
    title: 'landing.classroom.reviewTitle',
    body: 'landing.classroom.reviewBody',
    art: ['sci-drop', 'sci-flask'] as const,
    tone: 'pink',
  },
] as const;

function FeatureCard({
  name,
  className,
  title,
  body,
  children,
  tag,
}: {
  name: FeatureArtName;
  className: string;
  title: string;
  body: string;
  children?: ReactNode;
  tag?: string;
}) {
  return (
    <article className={`feature-card ${className}`}>
      <div className="feature-card__top">
        <span className="feature-card__icon">
          <FeatureArt name={name} />
        </span>
        {tag && <span className="landing-tag">{tag}</span>}
      </div>
      {children}
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  );
}

export default function LandingPage({
  onStart,
  error = null,
  pending = false,
}: {
  onStart: () => void;
  error?: LandingError;
  pending?: boolean;
}) {
  const { t, language } = useTranslation();
  const [audience, setAudience] = useState<'teacher' | 'student'>('teacher');
  const [toastDismissed, setToastDismissed] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    setToastDismissed(false);
  }, [error]);

  const errorMessage =
    error === 'popupBlocked'
      ? t('login.error.popup_blocked')
      : error === 'generic'
        ? t('login.error.generic')
        : null;

  const steps =
    audience === 'teacher'
      ? [
          { title: t('landing.how.teacherOneTitle'), body: t('landing.how.teacherOneBody') },
          { title: t('landing.how.teacherTwoTitle'), body: t('landing.how.teacherTwoBody') },
          { title: t('landing.how.teacherThreeTitle'), body: t('landing.how.teacherThreeBody') },
        ]
      : [
          { title: t('landing.how.studentOneTitle'), body: t('landing.how.studentOneBody') },
          { title: t('landing.how.studentTwoTitle'), body: t('landing.how.studentTwoBody') },
          { title: t('landing.how.studentThreeTitle'), body: t('landing.how.studentThreeBody') },
        ];

  return (
    <div className="landing-page" id="top">
      <LandingHeader onStart={onStart} pending={pending} />

      <main id="main-content" tabIndex={-1}>
        <section className="landing-hero" aria-labelledby="landing-hero-title">
          <div className="landing-wrap">
            <div className="landing-hero__grid">
              <div className="landing-hero__copy">
                <p className="landing-eyebrow">{t('landing.hero.eyebrow')}</p>
                <h1 id="landing-hero-title">
                  <span>{t('landing.hero.title1')}</span>{' '}
                  <span>{t('landing.hero.title2')}</span>
                </h1>
                <p className="landing-hero__lead">{t('landing.hero.lead')}</p>
                <p className="landing-hero__body">{t('landing.hero.body')}</p>
                <div className="landing-hero__actions">
                  <button
                    type="button"
                    className="btn-primary landing-cta landing-cta--primary btn-pulse"
                    onClick={onStart}
                    disabled={pending}
                    aria-busy={pending || undefined}
                  >
                    {pending ? t('landing.header.loginPending') : t('login.start')}
                  </button>
                  <a className="landing-cta landing-cta--ghost" href="#how">
                    {t('landing.hero.secondary')}
                    <span aria-hidden="true">↓</span>
                  </a>
                </div>
                <p className="landing-hero__note">
                  <span aria-hidden="true">✦</span>
                  {t('landing.hero.note')}
                </p>
              </div>

              <div className="landing-hero__art">
                <BattlePreview />
              </div>
            </div>
          </div>
        </section>

        <div className="landing-ticker">
          <div className="landing-wrap landing-ticker__inner">
            {TICKER.map((key) => (
              <span key={key}>
                <i aria-hidden="true">✦</i>
                {t(key)}
              </span>
            ))}
          </div>
        </div>

        <section id="features" className="landing-section landing-features" aria-labelledby="landing-features-title">
          <div className="landing-wrap">
            <div className="landing-section__head">
              <p className="landing-kicker">{t('landing.features.eyebrow')}</p>
              <h2 id="landing-features-title" className="landing-h2">
                {t('landing.features.title1')}
                <br />
                {t('landing.features.title2')}
              </h2>
              <p className="landing-sub">{t('landing.features.subtitle')}</p>
            </div>

            <div className="landing-features__grid">
              <FeatureCard
                name="prep"
                className="feature-card--prep"
                title={t('landing.features.prepTitle')}
                body={t('landing.features.prepBody')}
                tag={t('landing.features.prepTag')}
              >
                <div className="feature-stamps" aria-hidden="true">
                  <Illust id="math-plus" size={46} />
                  <Illust id="kor-book" size={46} />
                  <Illust id="sci-flask" size={46} />
                </div>
              </FeatureCard>

              <FeatureCard
                name="battle"
                className="feature-card--battle"
                title={t('landing.features.battleTitle')}
                body={t('landing.features.battleBody')}
                tag={t('landing.features.battleTag')}
              >
                <div className="feature-versus" aria-hidden="true">
                  <span>
                    <Avatar animal="frog" size={30} />
                    <b>3</b>
                  </span>
                  <i>:</i>
                  <span>
                    <Avatar animal="panda" size={30} />
                    <b>1</b>
                  </span>
                  <em>◷ 00:24</em>
                </div>
              </FeatureCard>

              <FeatureCard
                name="curriculum"
                className="feature-card--curriculum"
                title={t('landing.features.curriculumTitle')}
                body={t('landing.features.curriculumBody')}
              >
                <p className="feature-code" aria-hidden="true">
                  [4수01-03] <span>✓</span>
                </p>
              </FeatureCard>

              <FeatureCard
                name="analytics"
                className="feature-card--analytics"
                title={t('landing.features.analyticsTitle')}
                body={t('landing.features.analyticsBody')}
                tag={t('landing.features.analyticsTag')}
              >
                <div className="feature-bars" aria-hidden="true">
                  <i style={{ height: '34%', background: '#f5a8c0' }} />
                  <i style={{ height: '58%', background: '#ffd94d' }} />
                  <i style={{ height: '44%', background: '#8fd694' }} />
                  <i style={{ height: '78%', background: '#7fb3e8' }} />
                </div>
              </FeatureCard>

              <FeatureCard
                name="rewards"
                className="feature-card--rewards"
                title={t('landing.features.rewardsTitle')}
                body={t('landing.features.rewardsBody')}
              >
                <div className="feature-rewards" aria-hidden="true">
                  <span>★ 12</span>
                  <span>Lv.3</span>
                  <div>
                    <Avatar animal="frog" size={24} />
                    <Avatar animal="rabbit" size={24} />
                    <Avatar animal="panda" size={24} />
                  </div>
                </div>
              </FeatureCard>

              <FeatureCard
                name="care"
                className="feature-card--care"
                title={t('landing.features.careTitle')}
                body={t('landing.features.careBody')}
              >
                <div className="feature-care" aria-hidden="true">
                  <span>▦ {t('landing.features.careQr')}</span>
                  <span>♪ {t('landing.features.careTts')}</span>
                  <span>↓ {t('landing.features.careInstall')}</span>
                </div>
              </FeatureCard>
            </div>
          </div>
        </section>

        <section id="how" className="landing-how" aria-labelledby="landing-how-title">
          <div className="landing-wrap">
            <div className="landing-how__head">
              <div>
                <p className="landing-kicker">{t('landing.how.eyebrow')}</p>
                <h2 id="landing-how-title" className="landing-h2">
                  {t('landing.how.title1')}
                  <br />
                  {t('landing.how.title2')}
                </h2>
                <p className="landing-sub landing-sub--light">{t('landing.how.subtitle')}</p>
              </div>
              <div className="landing-tabs" role="group" aria-label={t('landing.how.eyebrow')}>
                <button type="button" aria-pressed={audience === 'teacher'} onClick={() => setAudience('teacher')}>
                  {t('landing.how.teacherTab')}
                </button>
                <button type="button" aria-pressed={audience === 'student'} onClick={() => setAudience('student')}>
                  {t('landing.how.studentTab')}
                </button>
              </div>
            </div>

            <div className="landing-steps" key={audience} aria-live="polite">
              {steps.map((step, index) => (
                <article className="step-card" key={step.title}>
                  <span className="step-card__num">0{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </article>
              ))}
            </div>
            {audience === 'teacher' && <p className="landing-how__note">{t('landing.how.teacherNote')}</p>}
          </div>
        </section>

        <section className="landing-section landing-analytics" aria-labelledby="landing-analytics-title">
          <div className="landing-wrap landing-analytics__grid">
            <div className="landing-analytics__copy">
              <p className="landing-kicker">{t('landing.analytics.eyebrow')}</p>
              <h2 id="landing-analytics-title" className="landing-h2">
                {t('landing.analytics.title1')}
                <br />
                {t('landing.analytics.title2')}
              </h2>
              <p className="landing-sub">{t('landing.analytics.body')}</p>

              <div className="landing-insights">
                {ANALYTICS_INSIGHTS.map((insight, index) => (
                  <div className="landing-insight" key={insight.title}>
                    <span className="landing-insight__mark" style={{ background: insight.color }} aria-hidden="true">
                      {index + 1}
                    </span>
                    <div>
                      <h3>{t(insight.title)}</h3>
                      <p>{t(insight.body)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <figure className="landing-frame">
              <div className="landing-frame__bar">
                <span className="landing-frame__dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>{t('landing.analytics.previewTitle')}</span>
                <span className="landing-frame__label">{t('landing.analytics.previewLabel')}</span>
              </div>
              <div className="landing-frame__body" aria-hidden="true">
                <div className="landing-frame__head">
                  <div>
                    <p>{t('landing.analytics.previewTitle')}</p>
                    <span>{t('landing.analytics.previewSubtitle')}</span>
                  </div>
                  <span className="landing-frame__pill">✦</span>
                </div>

                <div className="landing-frame__grid">
                  <div className="landing-frame__card">
                    <p className="landing-frame__card-title">{t('landing.analytics.hardTitle')}</p>
                    {[
                      { label: t('landing.analytics.hard1'), value: 42 },
                      { label: t('landing.analytics.hard2'), value: 38 },
                      { label: t('landing.analytics.hard3'), value: 31 },
                    ].map((row) => (
                      <div className="landing-bar-row" key={row.label}>
                        <span>{row.label}</span>
                        <i>
                          <b style={{ width: `${row.value}%` }} />
                        </i>
                        <em>{row.value}%</em>
                      </div>
                    ))}
                    <span className="landing-frame__hint">{t('landing.analytics.accuracy')}</span>
                  </div>

                  <div className="landing-frame__card">
                    <p className="landing-frame__card-title">{t('landing.analytics.coverageTitle')}</p>
                    {[
                      { label: t('landing.analytics.subjectMath'), value: 63, color: '#7fb3e8' },
                      { label: t('landing.analytics.subjectKorean'), value: 48, color: '#f5a8c0' },
                      { label: t('landing.analytics.subjectScience'), value: 35, color: '#8fd694' },
                    ].map((row) => (
                      <div className="landing-bar-row" key={row.label}>
                        <span>{row.label}</span>
                        <i>
                          <b style={{ width: `${row.value}%`, background: row.color }} />
                        </i>
                        <em>{row.value}%</em>
                      </div>
                    ))}
                    <span className="landing-frame__hint">{t('landing.analytics.coverage')}</span>
                  </div>
                </div>

                <div className="landing-report-strip">
                  <div>
                    <p>{t('landing.analytics.reportsTitle')}</p>
                    <span>{t('landing.analytics.reportsBody')}</span>
                  </div>
                  <div className="landing-report-strip__avatars">
                    <Avatar animal="frog" size={26} />
                    <Avatar animal="cat" size={26} />
                    <Avatar animal="panda" size={26} />
                  </div>
                </div>
              </div>
            </figure>
          </div>
        </section>

        <section id="classroom" className="landing-section landing-classroom" aria-labelledby="landing-classroom-title">
          <div className="landing-wrap">
            <div className="landing-section__head landing-section__head--center">
              <p className="landing-kicker">{t('landing.classroom.eyebrow')}</p>
              <h2 id="landing-classroom-title" className="landing-h2">
                {t('landing.classroom.title1')}
                <br />
                {t('landing.classroom.title2')}
              </h2>
              <p className="landing-sub">{t('landing.classroom.subtitle')}</p>
            </div>

            <div className="landing-scenes">
              {SCENES.map((scene) => (
                <article className={`scene-card scene-card--${scene.tone}`} key={scene.tag}>
                  <span className="scene-card__tag">{t(scene.tag)}</span>
                  <div className="scene-card__art" aria-hidden="true">
                    <Illust id={scene.art[0]} size={64} />
                    <Illust id={scene.art[1]} size={38} />
                  </div>
                  <h3>{t(scene.title)}</h3>
                  <p>{t(scene.body)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-quote">
          <div className="landing-wrap">
            <span className="landing-quote__star" aria-hidden="true">
              ✦
            </span>
            <p>
              {t('landing.quote.line1')}
              <br />
              {t('landing.quote.line2')}
            </p>
            <span className="landing-quote__source">{t('landing.quote.source')}</span>
          </div>
        </section>

        <section id="faq" className="landing-section landing-faq" aria-labelledby="landing-faq-title">
          <div className="landing-wrap landing-faq__grid">
            <div className="landing-faq__intro">
              <p className="landing-kicker">{t('landing.nav.faq')}</p>
              <h2 id="landing-faq-title" className="landing-h2">
                {t('landing.faq.title')}
              </h2>
              <p className="landing-sub">{t('landing.faq.subtitle')}</p>
            </div>

            <div className="landing-faq__list">
              {FAQ_KEYS.map((number, index) => (
                <details className="landing-faq__item" key={number} open={index === 0 || undefined}>
                  <summary>
                    <span>{t(`landing.faq.q${number}`)}</span>
                    <span className="landing-faq__icon" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p>{t(`landing.faq.a${number}`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-final" aria-labelledby="landing-final-title">
          <div className="landing-wrap">
            <div className="landing-final__panel">
              <span className="landing-final__spark" aria-hidden="true">
                ✦
              </span>
              <span className="landing-final__vs" aria-hidden="true">
                VS
              </span>
              <h2 id="landing-final-title">
                {t('landing.final.title1')}
                <br />
                {t('landing.final.title2')}
              </h2>
              <p>{t('landing.final.body')}</p>
              <button
                type="button"
                className="btn-primary landing-final__cta btn-pulse"
                onClick={onStart}
                disabled={pending}
                aria-busy={pending || undefined}
              >
                {pending ? t('landing.header.loginPending') : t('landing.final.cta')}
              </button>
              <p className="landing-final__note">{t('landing.final.note')}</p>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />

      {errorMessage && !toastDismissed && (
        <div className="landing-toast" role="alert" aria-live="assertive">
          <p>{errorMessage}</p>
          <button type="button" onClick={() => setToastDismissed(true)} aria-label={t('landing.toastDismiss')}>
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
