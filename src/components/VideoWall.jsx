import { useState } from 'react';
import { catalog } from '../config/videos.js';
import { VIDEO_SITES, offerView } from '../config/affiliates.js';
import { AUTH } from '../config/firebase.js';
import { useAuth } from '../lib/auth.js';
import { t } from '../i18n.js';
import { openAuth } from './AuthModal.jsx';

const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z" /></svg>;
const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>;

// Posiciones de las miniaturas grandes (2 x 2) para que la cuadrícula cierre en filas completas.
const BIG = { all: [0, 13], one: [0, 5] };

// Catálogo de la portada: todos los videos de TubeProfit en una cuadrícula tipo revista.
// Sin sesión se ven las miniaturas y la duración; los avances y el video completo piden
// cuenta gratis (AUTH.requireForVideos). Con sesión, cada miniatura abre el video en su sitio.
export default function VideoWall({ lang = 'es' }) {
  const ui = t(lang);
  const w = ui.wall;
  const { user, ready } = useAuth();
  const locked = AUTH.requireForVideos && !user;
  const [only, setOnly] = useState('');
  const sites = VIDEO_SITES.map((s) => offerView(s, lang));
  const name = Object.fromEntries(sites.map((s) => [s.id, s.name]));
  const items = catalog(VIDEO_SITES.map((s) => s.id), only);
  const big = only ? BIG.one : BIG.all;
  const ask = () => openAuth('signup', ui.auth.videosReason);

  const play = (e) => { if (!locked) e.currentTarget.querySelector('video')?.play?.().catch(() => {}); };
  const stop = (e) => { const v = e.currentTarget.querySelector('video'); if (v && !v.autoplay) { v.pause(); v.currentTime = 0; } };

  return <div className="wall">
    <div className="wall-bar">
      <div className="wall-chips" role="group" aria-label={w.filter}>
        <button type="button" className={only ? '' : 'is-on'} aria-pressed={!only} onClick={() => setOnly('')}>{w.all} <small>{catalog(VIDEO_SITES.map((s) => s.id)).length}</small></button>
        {sites.map((s) => <button key={s.id} type="button" className={only === s.id ? 'is-on' : ''} aria-pressed={only === s.id} onClick={() => setOnly(s.id)}>{s.name}</button>)}
      </div>
      {locked && <div className="wall-unlock">
        <span><Lock /> {w.lockedHint}</span>
        <button type="button" className="button button-primary" disabled={!ready} onClick={ask}>{w.unlock}</button>
        <button type="button" className="link-plain" onClick={() => openAuth('login', ui.auth.videosReason)}>{ui.auth.toLoginLink}</button>
      </div>}
    </div>
    <ul className={`wall-grid ${locked ? 'is-locked' : ''}`} aria-label={ui.videosLabel}>
      {items.map((v, i) => {
        const isBig = big.includes(i);
        const body = <>
          <img src={v.thumb} alt="" loading={i < 8 ? 'eager' : 'lazy'} referrerPolicy="strict-origin-when-cross-origin" />
          {!locked && <video src={v.trailer} muted loop playsInline preload="none" aria-hidden="true"
            autoPlay={isBig && i === 0} />}
          <span className="wall-shade" />
          <span className="wall-site">{name[v.site]}</span>
          <span className="wall-len">{v.length}</span>
          <span className="wall-hover">{locked ? <><Lock /> {w.tileLocked}</> : <><Play /> {w.watch(name[v.site])}</>}</span>
        </>;
        const label = `${name[v.site]} · ${v.length}`;
        return <li key={`${v.site}-${v.id}`} className={isBig ? 'is-big' : ''}>
          {locked
            ? <button type="button" className="wall-tile" onClick={ask} aria-label={`${label}. ${w.tileLocked}`}>{body}</button>
            : <a className="wall-tile" href={v.url} target="_blank" rel="sponsored nofollow noopener" aria-label={`${label}. ${w.watch(name[v.site])}`}
              onPointerEnter={play} onPointerLeave={stop} onFocus={play} onBlur={stop}>{body}</a>}
        </li>;
      })}
    </ul>
    <div className="wall-more">
      <span>{w.more}</span>
      {sites.filter((s) => s.href).map((s) => <a key={s.id} href={s.href} target="_blank" rel="sponsored nofollow noopener">{s.name} ↗</a>)}
    </div>
    <p className="offers-note">{ui.offersNote}</p>
  </div>;
}
