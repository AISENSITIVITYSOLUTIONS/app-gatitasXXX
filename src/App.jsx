import { useEffect, useState } from 'react';
import { AFFILIATES, slotMode, slotText } from './config/affiliates.js';
import { RTA_LABEL, SITE } from './config/site.js';
import { HOME, plansPath, guidePageFor, langFromPath, legalPageFor, legalPagesIn, normalizePath, utilityPageFor } from './routes.js';
import { GUIDES_INDEX } from './content/guides.js';
import { t } from './i18n.js';
import { Brand, PartnerLink, RtaBadge, SparkIcon } from './components/Icons.jsx';
import AgeGate from './components/AgeGate.jsx';
import AccountButtons from './components/AccountButtons.jsx';
import AuthHost from './components/AuthModal.jsx';
import LangSwitch from './components/LangSwitch.jsx';
import { readAgeConfirmation } from './lib/age.js';
import AffiliateSlot from './components/AffiliateSlot.jsx';
import Legal from './pages/Legal.jsx';
import Guide from './pages/Guide.jsx';
import Unsubscribe from './pages/Unsubscribe.jsx';
import Panel from './pages/Panel.jsx';
import Plans from './pages/Plans.jsx';
import { PLANS_ENABLED } from './config/plans.js';
import Subscribe from './components/Subscribe.jsx';
import CookieNotice from './components/CookieNotice.jsx';
import { CursorAura, HeroParticles, Marquee, RotatingTagline, ScrollProgress, useGlobalEffects } from './effects/Effects.jsx';
import './effects/effects.css';

// `path` llega desde el prerender; en el navegador se lee de location.
export default function App({ path }) {
  const current = normalizePath(path ?? (typeof location !== 'undefined' ? location.pathname : '/'));
  const lang = langFromPath(current);
  const legal = legalPageFor(current);
  const guide = guidePageFor(current);
  const util = utilityPageFor(current);
  // Siempre empieza cerrado (igual que el HTML prerenderizado) y se abre tras leer el navegador.
  const [adult, setAdult] = useState(false);
  const [checked, setChecked] = useState(false);
  useEffect(() => { setAdult(readAgeConfirmation(SITE.ageGateDays)); setChecked(true); }, []);
  const plans = util?.key === 'planes';
  useEffect(() => { document.body.classList.toggle('is-gated', !legal && !guide && (!util || plans) && !adult); }, [legal, guide, util, plans, adult]);

  if (legal) return <Shell lang={lang} path={current}><Legal page={legal} lang={lang} /></Shell>;
  if (guide) return <Shell lang={lang} path={current}><Guide page={guide} lang={lang} /><Subscribe lang={lang} source={current} /></Shell>;
  if (plans) return adult
    ? <Shell lang={lang} path={current}><Plans page={util} lang={lang} /></Shell>
    : <div className={checked ? '' : 'age-pending'}><AgeGate lang={lang} path={current} onConfirm={() => setAdult(true)} /></div>;
  if (util) return <Shell lang={lang} path={current} track={false}>{util.key === 'panel' ? <Panel page={util} lang={lang} /> : <Unsubscribe page={util} lang={lang} />}</Shell>;
  if (!adult) return <div className={checked ? '' : 'age-pending'}><AgeGate lang={lang} path={current} onConfirm={() => setAdult(true)} /></div>;
  return <Shell lang={lang} path={current} home><Home lang={lang} /></Shell>;
}

function Shell({ children, lang, path, home = false, track = true }) {
  useGlobalEffects();
  const ui = t(lang);
  const nav = AFFILIATES.filter((slot) => slot.offers || !slotMode(slot).empty || home);
  return <>
    <ScrollProgress />
    <CursorAura />
    <a className="skip-link" href="#inicio">{ui.skip}</a>
    <div className="site-shell">
      <header className="topbar">
        <a href={HOME[lang]} aria-label={`${SITE.name}, ${ui.home}`}><Brand /></a>
        <nav className="main-nav" aria-label={ui.mainNav}>
          {nav.map((slot) => <a key={slot.id} href={`${HOME[lang]}#${slot.anchor}`}>{slotText(slot, lang).nav}</a>)}
        </nav>
        <div className="topbar-actions">
          <LangSwitch lang={lang} path={path} />
          <AccountButtons lang={lang} />
        </div>
      </header>
      {children}
      <AuthHost lang={lang} />
      {track && <CookieNotice lang={lang} />}
      <footer className="footer">
        <div className="footer-top">
          <a href={HOME[lang]} aria-label={`${SITE.name}, ${ui.home}`}><Brand className="footer-brand" /></a>
          <div className="footer-badges">
            <span className="adult-pill" title={ui.adultPillTitle}>{ui.adultPill}</span>
            <RtaBadge title={ui.rtaTitle} />
          </div>
        </div>
        <nav className="footer-legal" aria-label={ui.legalNav}>{PLANS_ENABLED && <a href={plansPath(lang)}>{ui.plans.nav}</a>}<a href={GUIDES_INDEX[lang].path}>{ui.guides.nav}</a>{legalPagesIn(lang).map((p) => <a key={p.key} href={p.path}>{p.label}</a>)}<PartnerLink /></nav>
        <p className="footer-fine">{ui.footerFine(SITE.name, RTA_LABEL)}</p>
      </footer>
    </div>
  </>;
}

function Home({ lang }) {
  const ui = t(lang);
  const first = AFFILIATES[0];
  return <main id="inicio" tabIndex={-1}>
    <section className="hero">
      <HeroParticles />
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" /> {ui.heroEyebrow}</span>
        <h1>{ui.heroTitle[0]}<br/><em>{ui.heroTitle[1]}</em></h1>
        <RotatingTagline phrases={ui.taglines} />
        <p>{ui.heroText}</p>
        <div className="hero-actions">
          <a className="button button-primary" href={`#${first.anchor}`}>{slotText(first, lang).cta} <SparkIcon /></a>
          <a className="button button-quiet" href={`#${AFFILIATES[1].anchor}`}>{ui.heroVideos} <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div className="hero-bottom"><span>{ui.heroBottomLeft(SITE.name)}</span><span>{ui.heroBottomRight} <b>↓</b></span></div>
    </section>
    <Marquee key={`a-${lang}`} words={ui.marqueeA} />
    <Marquee key={`b-${lang}`} words={ui.marqueeB} reverse />
    {AFFILIATES.map((slot) => <AffiliateSlot key={slot.id} slot={slot} lang={lang} />)}
    <Subscribe lang={lang} source={HOME[lang]} />
  </main>;
}
