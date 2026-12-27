import { useEffect, useState } from 'react';
import { AFFILIATES, VIDEO_SITES, slotMode, slotText } from './config/affiliates.js';
import { videosFor } from './config/videos.js';
import { RTA_LABEL, SITE, SOCIAL } from './config/site.js';
import { socialLink } from './lib/share.js';
import { HOME, advertisePath, plansPath, guidePageFor, langFromPath, legalPageFor, legalPagesIn, normalizePath, utilityPageFor } from './routes.js';
import { GUIDES_INDEX } from './content/guides.js';
import { t } from './i18n.js';
import { Brand, PartnerLink, RtaBadge } from './components/Icons.jsx';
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
import Advertise from './pages/Advertise.jsx';
import Sponsors from './components/Sponsors.jsx';
import Subscribe from './components/Subscribe.jsx';
import AdvertiseNotice from './components/AdvertiseNotice.jsx';
import CookieNotice from './components/CookieNotice.jsx';
import Share from './components/Share.jsx';
import TelegramInvite from './components/TelegramInvite.jsx';
import SubscribeNudge from './components/SubscribeNudge.jsx';
import { CursorAura, ScrollProgress, useGlobalEffects } from './effects/Effects.jsx';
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
  if (guide) return <Shell lang={lang} path={current}><Guide page={guide} lang={lang} /><Share lang={lang} path={current} text={guide.title} /><TelegramInvite lang={lang} /><Subscribe lang={lang} source={current} /><SubscribeNudge lang={lang} /></Shell>;
  if (plans) return adult
    ? <Shell lang={lang} path={current}><Plans page={util} lang={lang} /></Shell>
    : <div className={checked ? '' : 'age-pending'}><AgeGate lang={lang} path={current} onConfirm={() => setAdult(true)} /></div>;
  if (util?.key === 'anunciate') return <Shell lang={lang} path={current}><Advertise page={util} lang={lang} /></Shell>;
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
          <a className="nav-ad" href={advertisePath(lang)} aria-current={path === advertisePath(lang) ? 'page' : undefined}>{ui.adNotice.menu}</a>
        </nav>
        <div className="topbar-actions">
          <LangSwitch lang={lang} path={path} />
          <AccountButtons lang={lang} />
        </div>
      </header>
      {children}
      <AuthHost lang={lang} />
      {track && <CookieNotice lang={lang} />}
      {track && path !== advertisePath(lang) && <AdvertiseNotice lang={lang} />}
      <footer className="footer">
        <div className="footer-top">
          <a href={HOME[lang]} aria-label={`${SITE.name}, ${ui.home}`}><Brand className="footer-brand" /></a>
          <div className="footer-badges">
            <span className="adult-pill" title={ui.adultPillTitle}>{ui.adultPill}</span>
            <RtaBadge title={ui.rtaTitle} />
          </div>
        </div>
        <Follow lang={lang} />
        <nav className="footer-legal" aria-label={ui.legalNav}>{plansPath(lang) && <a href={plansPath(lang)}>{ui.plans.nav}</a>}<a href={GUIDES_INDEX[lang].path}>{ui.guides.nav}</a><a href={advertisePath(lang)}>{ui.sponsors.nav}</a>{legalPagesIn(lang).map((p) => <a key={p.key} href={p.path}>{p.label}</a>)}<PartnerLink /></nav>
        <p className="footer-fine">{ui.footerFine(SITE.name, RTA_LABEL)}</p>
      </footer>
    </div>
  </>;
}

function Home({ lang }) {
  const ui = t(lang);
  const total = String(VIDEO_SITES.reduce((n, site) => n + videosFor(site.id).length, 0));
  // Portada directa: una franja corta y, debajo, el catálogo de videos y las cámaras.
  return <main id="inicio" tabIndex={-1}>
    <section className="intro">
      <div className="intro-head">
        <span className="eyebrow"><span className="eyebrow-dot" /> {ui.intro.eyebrow}</span>
        <h1>{ui.intro.title[0]} <em>{ui.intro.title[1]}</em></h1>
      </div>
      <ul className="intro-stats">
        {ui.intro.stats(total, String(VIDEO_SITES.length)).map(([n, label]) => <li key={label}><b>{n}</b> {label}</li>)}
      </ul>
      <nav className="intro-jump" aria-label={ui.mainNav}>
        {ui.intro.jump.map(([anchor, label]) => <a key={anchor} href={`#${anchor}`}>{label} <span aria-hidden="true">↓</span></a>)}
      </nav>
    </section>
    {AFFILIATES.map((slot) => <AffiliateSlot key={slot.id} slot={slot} lang={lang} />)}
    <Sponsors lang={lang} />
    <Share lang={lang} path={HOME[lang]} />
    <TelegramInvite lang={lang} />
    <Subscribe lang={lang} source={HOME[lang]} />
    <SubscribeNudge lang={lang} />
  </main>;
}

// Enlaces a las redes del sitio (solo las que ya existen en SOCIAL).
function Follow({ lang }) {
  const f = t(lang).follow;
  const links = [['x', socialLink(SOCIAL.x, 'x.com')], ['telegram', socialLink(SOCIAL.telegram, 't.me')]].filter(([, url]) => url);
  if (!links.length) return null;
  return <nav className="footer-follow" aria-label={f.title}>
    <span>{f.title}</span>
    {links.map(([id, url]) => <a key={id} href={url} target="_blank" rel="me noopener noreferrer">{f[id]}</a>)}
  </nav>;
}
