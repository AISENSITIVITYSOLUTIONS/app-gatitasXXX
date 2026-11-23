import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG } from './data/catalog.js';
import { EDITIONS, RELEASE_WEEKDAY } from './data/editions.js';
import { isPublishedItem } from './lib/video.js';
import {
  buildShareText, buildShareUrl, checkReturnEdition, editionOf, getDailyPet, latestEdition, loadSeen,
  padEdition, pickSurprise, readDeepLink, SHARE_TEMPLATES, saveSeen, sortByEdition,
} from './lib/discovery.js';
import { editionPath, parseEditionPath } from './lib/seo.js';
import { useAuth } from './context/AuthContext.jsx';
import { authEnabled } from './services/auth.js';
import { Brand, SparkIcon } from './components/Icons.jsx';
import VideoCard from './components/VideoCard.jsx';
import HeroReel from './components/HeroReel.jsx';
import PlayerModal from './components/PlayerModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import Toast from './components/Toast.jsx';
import VideoGenerator from './pages/VideoGenerator.jsx';
import { CountUp, CoverWheel, CursorAura, HeroParticles, Marquee, RotatingTagline, ScrollProgress, useGlobalEffects } from './effects/Effects.jsx';
import './effects/effects.css';

const TAGLINES = [
  'Para reír cuando el día pesa.',
  'Ternura en menos de un minuto.',
  'Elegidos uno a uno, nunca al azar.',
  'Cada viernes, diez descubrimientos nuevos.',
  'Para mandárselo a quien quieres.',
];
const MARQUEE_A = ['Ternura', 'Humor', 'Calma', 'Amistad', 'Zoomies', 'Siestas', 'Ronroneos'];
const MARQUEE_B = ['Elegidos uno a uno', 'Para todo público', 'Nuevos cada viernes', 'Sorpréndeme'];

const CATEGORIES = [
  { id: 'all', emoji: '✨', label: 'Todos', value: null },
  { id: 'Humor', emoji: '😂', label: 'Reírme', value: 'Humor' },
  { id: 'Ternura', emoji: '🥹', label: 'Ternura', value: 'Ternura' },
  { id: 'Cotidiano', emoji: '😌', label: 'Calma', value: 'Cotidiano' },
  { id: 'Amistad', emoji: '🐶🐱', label: 'Amigos', value: 'Amistad' },
];

const allPublished = sortByEdition(CATALOG.filter(isPublishedItem));
const latest = latestEdition(EDITIONS);
// En /edicion/NN/ se muestra esa edición primero.
const focusNumber = typeof location !== 'undefined' ? parseEditionPath(location.pathname, EDITIONS) : null;
const focus = focusNumber ? EDITIONS.find((e) => e.number === focusNumber) : null;
const published = focus
  ? [...allPublished.filter((i) => editionOf(i) === focus.number), ...allPublished.filter((i) => editionOf(i) !== focus.number)]
  : allPublished;
const newCount = latest.number > 1 ? allPublished.filter((item) => editionOf(item) === latest.number).length : 0;

export default function App() {
  const { user, logout } = useAuth();
  const [playback, setPlayback] = useState(null);
  const [playing, setPlaying] = useState(null);
  const [highlight, setHighlight] = useState(null);
  const [toast, setToast] = useState(null);
  const [returnBanner, setReturnBanner] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(() => {
    try { return localStorage.getItem('gatitos-category') || 'all'; } catch { return 'all'; }
  });
  const seen = useRef(loadSeen());
  const closePlayer = useCallback(() => setPlayback(null), []);
  useGlobalEffects();

  // Filtra por categoría seleccionada
  const filtered = useMemo(() => {
    const selected = CATEGORIES.find((c) => c.id === selectedCategory);
    return selected?.value ? published.filter((item) => item.category === selected.value) : published;
  }, [selectedCategory]);

  const featured = useMemo(() => filtered.slice(0, 12), [filtered]);
  const dailyPet = useMemo(() => getDailyPet(filtered), [filtered]);

  const scrollToCard = (id) => requestAnimationFrame(() =>
    document.getElementById('video-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));

  const play = useCallback((id) => {
    setPlaying(id);
    setHighlight(null);
    if (!seen.current.includes(id)) { seen.current = [...seen.current, id]; saveSeen(seen.current); }
    try { history.replaceState(null, '', '?v=' + encodeURIComponent(id)); } catch { /* opcional */ }
    scrollToCard(id);
  }, []);

  const stop = useCallback(() => {
    setPlaying(null);
    try { history.replaceState(null, '', location.pathname); } catch { /* opcional */ }
  }, []);

  const surprise = () => {
    const { item, exhausted } = pickSurprise(filtered, seen.current, playing);
    if (exhausted) setToast({ message: `Ya viste todos. La Edición ${padEdition(latest.number + 1)} llega el ${RELEASE_WEEKDAY}; mientras, aquí va una repetida.` });
    if (item) play(item.id);
  };

  const changeCategory = (catId) => {
    setSelectedCategory(catId);
    try { localStorage.setItem('gatitos-category', catId); } catch { /* opcional */ }
  };

  const share = async (item) => {
    const url = buildShareUrl(location.origin, item.id);
    setToast({
      message: '¿Cómo quieres compartirlo?',
      actions: SHARE_TEMPLATES.map((template) => ({
        label: `${template.emoji} ${template.label}`,
        onClick: async () => {
          const text = buildShareText(item.title, template.text);
          if (navigator.share) {
            try { await navigator.share({ title: 'Gatit@s', text, url }); return; }
            catch (error) { if (error?.name === 'AbortError') return; }
          }
          let copied = false;
          try { await navigator.clipboard.writeText(`${text} ${url}`); copied = true; } catch { /* sin portapapeles */ }
          const encoded = encodeURIComponent(`${text} ${url}`);
          setToast({
            message: copied ? 'Enlace copiado. También puedes enviarlo por:' : 'Comparte este enlace:',
            detail: copied ? null : url,
            actions: [
              { label: 'WhatsApp', href: `https://wa.me/?text=${encoded}` },
              { label: 'X', href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
            ],
          });
        },
      })),
    });
  };

  useEffect(() => {
    const linked = readDeepLink(location.search, published);
    if (linked) { setHighlight(linked); scrollToCard(linked); }
    else if (focus) requestAnimationFrame(() => document.getElementById('seleccion')?.scrollIntoView({ block: 'start' }));
    const previous = checkReturnEdition(latest.number);
    if (previous !== null && previous < latest.number && newCount) setReturnBanner(latest);
  }, []);

  return <>
    <ScrollProgress />
    <CursorAura />
    <a className="skip-link" href="#inicio">Ir al contenido</a>
    <div className="site-shell">
      <header className="topbar">
        <a href="#inicio" aria-label="Gatit@s, inicio"><Brand /></a>
        <nav className="main-nav" aria-label="Navegación principal"><a className="nav-active" href="#inicio">Inicio</a><a href="#ruleta">La ruleta</a><a href="#seleccion">La selección</a></nav>
        <div className="topbar-actions">
          <button type="button" className="topbar-cta surprise-cta" onClick={surprise}><SparkIcon /> Sorpréndeme</button>
          {user ? (
            <div className="topbar-user">
              <span className="user-email">{user.email}</span>
              <button type="button" className="logout-btn" onClick={logout}>Cerrar sesión</button>
            </div>
          ) : authEnabled && (
            <button type="button" className="login-btn" onClick={() => setShowAuthModal(true)}>Entrar</button>
          )}
        </div>
        <button type="button" className="menu-button" onClick={surprise} aria-label="Sorpréndeme: reproducir un video al azar"><SparkIcon /></button>
      </header>
      {returnBanner && <div className="return-banner" role="status">
        <span><b>{returnBanner.title} disponible.</b> {newCount} descubrimientos nuevos desde tu última visita.</span>
        <a href="#seleccion" onClick={() => setReturnBanner(null)}>Verlos ↓</a>
        <button type="button" onClick={() => setReturnBanner(null)} aria-label="Cerrar aviso">×</button>
      </div>}
      <main id="inicio" tabIndex={-1}>
        {typeof window !== 'undefined' && user && <VideoGenerator />}
        <section className="hero">
          <HeroParticles />
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> Para cuando necesitas un gatito</span>
            <h1>Elegidos<br/><em>uno a uno.</em></h1>
            <RotatingTagline phrases={TAGLINES} />
            <p>Videos cortos para reír, enternecerte o mandárselos a quien quieres. Cada {RELEASE_WEEKDAY} llegan diez nuevos.</p>
            <div className="hero-actions">
              <button type="button" className="button button-primary" onClick={surprise}>Dame un gatito <SparkIcon /></button>
              <a className="button button-quiet" href="#seleccion">Ver la selección <span aria-hidden="true">↓</span></a>
              <span className="hero-count"><b>{String(filtered.length).padStart(2, '0')}</b> gatitos<br/>disponibles</span>
            </div>
          </div>
          <div>
            {dailyPet && <div className="daily-pet">
              <span className="daily-label">Gatito del día</span>
              <button type="button" className="daily-button" onClick={() => play(dailyPet.id)} aria-label={`Reproducir gatito del día: ${dailyPet.title}`}>
                <span className="daily-cover">
                  {dailyPet.thumbnailUrl && <img src={dailyPet.thumbnailUrl} alt="" loading="eager" decoding="async" />}
                </span>
                <span className="daily-meta">
                  <strong>{dailyPet.title}</strong>
                  {dailyPet.author && <span>{dailyPet.author}</span>}
                </span>
              </button>
            </div>}
            <HeroReel items={featured} onPlay={play} />
          </div>
          <div className="hero-bottom"><span>GATIT@S · PARA TODO PÚBLICO</span><span>DESLIZA PARA DESCUBRIR <b>↓</b></span></div>
        </section>
        <Marquee words={MARQUEE_A} />
        <Marquee words={MARQUEE_B} reverse />
        <section className="fx-showcase section-wrap" id="ruleta">
          <div className="fx-showcase-copy" data-reveal>
            <span className="eyebrow">00 — La ruleta</span>
            <h2>Gira y elige<br/><em>tu gatito.</em></h2>
            <p>Arrastra la ruleta o usa las flechas. El que quede al frente se reproduce con un toque.</p>
            <div className="fx-stats">
              <CountUp to={allPublished.length} label="Gatitos" />
              <CountUp to={EDITIONS.length} label="Ediciones" />
              <CountUp to={CATEGORIES.length - 1} label="Estados de ánimo" />
            </div>
          </div>
          <div data-reveal><CoverWheel items={featured} onPlay={play} /></div>
        </section>
        <section className="selection section-wrap" id="seleccion">
          <div className="section-heading" data-reveal><div><span className="eyebrow">01 — La selección</span><h2>{filtered.length} gatitos,<br/><em>a tu ritmo.</em></h2></div>
            <p>¿Qué necesitas hoy? Toca cualquier gatito para verlo aquí mismo.</p></div>
          {focus && <div className="edition-focus"><span><b>{focus.title}</b> · {focus.intro}</span>{focus.number !== latest.number && <a href="/">Ver la edición más reciente →</a>}</div>}
          <div className="selection-meta">
            <span>{newCount ? `${latest.title.toUpperCase()} · ${newCount} NUEVOS PRIMERO` : 'EN CARTELERA'}</span>
            <span>{latest.title.toUpperCase()} · PRÓXIMA EL {RELEASE_WEEKDAY.toUpperCase()} <i className="status-dot" /></span>
          </div>
          <nav className="category-filter" aria-label="Filtrar por">
            {CATEGORIES.map((cat) => <button
              key={cat.id}
              type="button"
              className={'filter-btn' + (selectedCategory === cat.id ? ' is-active' : '')}
              onClick={() => changeCategory(cat.id)}
              aria-pressed={selectedCategory === cat.id}>
              <span className="filter-emoji">{cat.emoji}</span>
              <span className="filter-label">{cat.label}</span>
            </button>)}
          </nav>
          <div className="video-grid">
            {filtered.map((item, index) => <VideoCard key={item.id} item={item} index={index} playing={playing === item.id}
              isNew={newCount > 0 && editionOf(item) === latest.number} highlighted={highlight === item.id}
              onPlay={play} onStop={stop} onShare={share} />)}
          </div>
        </section>
      </main>
      <footer className="footer">
        <a href="#inicio" aria-label="Gatit@s, inicio"><Brand className="footer-brand" /></a>
        <span className="footer-note">Siempre hay algo nuevo por descubrir.</span>
        <nav className="footer-editions" aria-label="Ediciones">{EDITIONS.map((e) => <a key={e.number} href={editionPath(e.number)}>{e.title}</a>)}</nav>
        <a className="back-top" href="#inicio">VOLVER ARRIBA ↑</a>
      </footer>
    </div>
    {playback && <PlayerModal playback={playback} onClose={closePlayer} />}
    {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
    {showAuthModal && <AuthModal onAuthSuccess={() => setShowAuthModal(false)} onClose={() => setShowAuthModal(false)} />}
  </>;
}
