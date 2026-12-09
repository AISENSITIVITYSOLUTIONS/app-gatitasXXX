import { useState } from 'react';
import { videosFor } from '../config/videos.js';
import { VIDEO_SITES, offerView, slotMode } from '../config/affiliates.js';
import { AUTH } from '../config/firebase.js';
import { useAuth } from '../lib/auth.js';
import { t } from '../i18n.js';
import { openAuth } from './AuthModal.jsx';

const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM10 9.5v5l4.5-2.5z" /></svg>;
const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z" /></svg>;

// Sección «Videos»: un recuadro por sitio de TubeProfit. Hay que tener cuenta para verlos;
// con sesión iniciada, el recuadro elegido muestra el widget oficial de ese sitio.
export default function VideoGrid({ lang = 'es' }) {
  const ui = t(lang);
  const v = ui.videos;
  const { user, ready } = useAuth();
  const locked = AUTH.requireForVideos && !user;
  const [active, setActive] = useState(VIDEO_SITES[0]?.id);
  const site = VIDEO_SITES.find((s) => s.id === active) || VIDEO_SITES[0];
  const view = offerView(site, lang);
  const { frame, sandboxed } = slotMode(site);

  const videos = videosFor(site.id);
  const [current, setCurrent] = useState(null);
  const playing = videos.find((x) => x.id === current) || videos[0];
  const pick = (id) => {
    if (locked) { openAuth('signup', ui.auth.videosReason); return; }
    setActive(id); setCurrent(null);
  };

  return <div className="offers offers-videos" data-reveal>
    <ul className="offer-grid" aria-label={ui.videosLabel}>
      {VIDEO_SITES.map((s) => {
        const o = offerView(s, lang);
        const on = !locked && s.id === site.id;
        return <li key={o.id}>
          <button type="button" className={`offer video-tile ${on ? 'is-active' : ''}`} aria-pressed={on} onClick={() => pick(o.id)}>
            <span className={`offer-cover kind-${o.kind}`}>
              {o.image ? <img src={o.image} alt="" loading="lazy" referrerPolicy="no-referrer" /> : locked ? <Lock /> : <Play />}
              <span className={`offer-badge ${locked ? 'is-soon' : ''}`}>{locked ? v.locked : (on ? '▶' : ui.offerOpen)}</span>
            </span>
            <span className="offer-text"><b>{o.name}</b><span className="offer-tag">{o.tag}</span><span className="offer-line">{o.line}</span></span>
          </button>
        </li>;
      })}
    </ul>
    <div className={`video-player ${locked ? 'is-locked' : ''}`}>
      {locked
        ? <div className="video-lock">
          <Lock />
          <p>{ui.auth.videosReason}</p>
          <button type="button" className="button button-primary" disabled={!ready} onClick={() => openAuth('signup', ui.auth.videosReason)}>{v.unlock}</button>
          <button type="button" className="link-plain" onClick={() => openAuth('login', ui.auth.videosReason)}>{ui.auth.toLogin} {ui.auth.toLoginLink}</button>
        </div>
        : playing
          ? <div className="video-feed">
            <div className="video-main">
              <video key={playing.id} src={playing.trailer} poster={playing.thumb} autoPlay muted loop playsInline preload="metadata" />
              <div className="video-main-bar">
                <span>{view.name} · {playing.length}</span>
                <a className="button button-primary" href={playing.url} target="_blank" rel="sponsored nofollow noopener">{v.watchFull(view.name)}</a>
              </div>
            </div>
            <ul className="video-thumbs">
              {videos.map((x) => <li key={x.id}>
                <button type="button" className={x.id === playing.id ? 'is-on' : ''} onClick={() => setCurrent(x.id)}
                  aria-label={`${v.preview} ${x.length}`}
                  onPointerEnter={(e) => { const el = e.currentTarget.querySelector('video'); el?.play?.().catch(() => {}); }}
                  onPointerLeave={(e) => { const el = e.currentTarget.querySelector('video'); if (el) { el.pause(); el.currentTime = 0; } }}>
                  <img src={x.thumb} alt="" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
                  <video src={x.trailer} muted loop playsInline preload="none" aria-hidden="true" />
                  <span className="video-len">{x.length}</span>
                </button>
              </li>)}
            </ul>
          </div>
          : frame
            ? <iframe key={site.id} src={frame} title={v.frameTitle(view.name)} loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
              sandbox={sandboxed ? 'allow-scripts allow-popups allow-popups-to-escape-sandbox'
                : 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms'} />
            : <div className="video-lock">
              <Play />
              <p>{v.playerSoon(view.name)}</p>
              {view.href && <a className="button button-quiet" href={view.href} target="_blank" rel="sponsored nofollow noopener">{v.openSite(view.name)}</a>}
            </div>}
    </div>
    <p className="offers-note">{ui.offersNote}</p>
  </div>;
}
