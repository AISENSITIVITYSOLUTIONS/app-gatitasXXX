import { useEffect, useState } from 'react';
import { AFFILIATES, slotMode } from './config/affiliates.js';
import { RTA_LABEL, SITE } from './config/site.js';
import { LEGAL_PAGES, legalPageFor } from './routes.js';
import { Brand, RtaBadge, SparkIcon } from './components/Icons.jsx';
import AgeGate from './components/AgeGate.jsx';
import { readAgeConfirmation } from './lib/age.js';
import AffiliateSlot from './components/AffiliateSlot.jsx';
import Legal from './pages/Legal.jsx';
import { CursorAura, HeroParticles, Marquee, RotatingTagline, ScrollProgress, useGlobalEffects } from './effects/Effects.jsx';
import './effects/effects.css';

const TAGLINES = [
  'Discreto, directo y solo para adultos.',
  'Cámaras en vivo a cualquier hora.',
  'Lo mejor de los sitios para adultos, en un solo lugar.',
  'Mira gratis; regístrate solo si quieres.',
];
const MARQUEE_A = ['En vivo', 'Solo +18', 'Discreto', 'Webcams', 'Videos', 'Citas', 'A tu ritmo'];
const MARQUEE_B = ['Entrada libre', 'Sin registro para mirar', 'Las 24 horas', 'Solo adultos'];

// `path` llega desde el prerender; en el navegador se lee de location.
export default function App({ path }) {
  const current = path ?? (typeof location !== 'undefined' ? location.pathname : '/');
  const legal = legalPageFor(current);
  // Siempre empieza cerrado (igual que el HTML prerenderizado) y se abre tras leer el navegador.
  const [adult, setAdult] = useState(false);
  const [checked, setChecked] = useState(false);
  useEffect(() => { setAdult(readAgeConfirmation(SITE.ageGateDays)); setChecked(true); }, []);
  useEffect(() => { document.body.classList.toggle('is-gated', !legal && !adult); }, [legal, adult]);

  if (legal) return <Shell><Legal page={legal} /></Shell>;
  if (!adult) return <div className={checked ? '' : 'age-pending'}><AgeGate onConfirm={() => setAdult(true)} /></div>;
  return <Shell home><Home /></Shell>;
}

function Shell({ children, home = false }) {
  useGlobalEffects();
  const nav = AFFILIATES.filter((slot) => !slotMode(slot).empty || home);
  return <>
    <ScrollProgress />
    <CursorAura />
    <a className="skip-link" href="#inicio">Ir al contenido</a>
    <div className="site-shell">
      <header className="topbar">
        <a href="/" aria-label={`${SITE.name}, inicio`}><Brand /></a>
        <nav className="main-nav" aria-label="Navegación principal">
          {nav.map((slot) => <a key={slot.id} href={`/#${slot.anchor}`}>{slot.eyebrow.split('— ')[1]}</a>)}
        </nav>
        <span className="adult-pill" title="Solo para mayores de 18 años">Solo +18</span>
      </header>
      {children}
      <footer className="footer">
        <div className="footer-top">
          <a href="/" aria-label={`${SITE.name}, inicio`}><Brand className="footer-brand" /></a>
          <RtaBadge />
        </div>
        <nav className="footer-legal" aria-label="Legal">{LEGAL_PAGES.map((p) => <a key={p.key} href={p.path}>{p.label}</a>)}</nav>
        <p className="footer-fine">
          Sitio exclusivo para mayores de 18 años. {SITE.name} no produce ni aloja contenido: muestra widgets y enlaces de
          afiliado de terceros, que pueden pagarnos una comisión. Todas las personas que aparecen en el contenido de esos
          terceros son mayores de edad según sus propias verificaciones. Etiqueta {RTA_LABEL}.
        </p>
      </footer>
    </div>
  </>;
}

function Home() {
  const first = AFFILIATES[0];
  return <main id="inicio" tabIndex={-1}>
    <section className="hero">
      <HeroParticles />
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" /> Solo para adultos · 18+</span>
        <h1>Sin rodeos.<br/><em>Sin pena.</em></h1>
        <RotatingTagline phrases={TAGLINES} />
        <p>Cámaras en vivo, videos y citas de los mejores sitios para adultos, reunidos en un solo lugar. Mirar es gratis.</p>
        <div className="hero-actions">
          <a className="button button-primary" href={`#${first.anchor}`}>{first.cta} <SparkIcon /></a>
          <a className="button button-quiet" href={`#${AFFILIATES[1].anchor}`}>Ver videos <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div className="hero-bottom"><span>{SITE.name.toUpperCase()} · SOLO MAYORES DE 18</span><span>DESLIZA PARA DESCUBRIR <b>↓</b></span></div>
    </section>
    <Marquee words={MARQUEE_A} />
    <Marquee words={MARQUEE_B} reverse />
    {AFFILIATES.map((slot) => <AffiliateSlot key={slot.id} slot={slot} />)}
  </main>;
}
