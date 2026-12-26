import { useState } from 'react';
import { catalog, VIDEO_CATS } from '../config/videos.js';
import { VIDEO_SITES, offerView } from '../config/affiliates.js';
import { AUTH } from '../config/firebase.js';
import { useAuth } from '../lib/auth.js';
import { t } from '../i18n.js';
import { hintInvite } from '../lib/invite.js';
import { openAuth } from './AuthModal.jsx';

const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z" /></svg>;
const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>;

// Miniaturas grandes (2 x 2): dos por cada bloque de PAGE videos, para que la cuadrícula de
// 6 columnas cierre en filas completas (48 + 2 x 3 = 54 celdas = 9 filas).
const PAGE = 48;
// Ancho en pantalla de cada miniatura, para que el navegador escoja la versión. En el celular
// las chicas declaran 100px a propósito: así usan la de 320x240 (30 KB, no 300) y se gastan
// menos datos; ahí miden unos 180 px y se ven bien.
const sizesFor = (big, first) => `(max-width: 640px) ${first ? '94vw' : '100px'}, ${big ? 490 : 240}px`;
const isBig = (i, one) => one ? [0, 5].includes(i % 24) : [0, 13].includes(i % PAGE);

// Catálogo de la portada: todos los videos de TubeProfit en una cuadrícula tipo revista.
// Sin sesión se ven las miniaturas y la duración; los avances y el video completo piden
// cuenta gratis (AUTH.requireForVideos). Con sesión, cada miniatura abre el video en su sitio.
export default function VideoWall({ lang = 'es' }) {
  const ui = t(lang);
  const w = ui.wall;
  const { user, ready } = useAuth();
  const locked = AUTH.requireForVideos && !user;
  const [only, setOnly] = useState('');
  const [cat, setCat] = useState('');
  const [shown, setShown] = useState(PAGE);
  const sites = VIDEO_SITES.map((s) => offerView(s, lang));
  const name = Object.fromEntries(sites.map((s) => [s.id, s.name]));
  const everything = catalog(VIDEO_SITES.map((s) => s.id));
  const all = everything.filter((v) => (!only || v.site === only) && (!cat || v.cats.includes(cat)));
  const items = all.slice(0, shown);
  const ask = () => openAuth('signup', ui.auth.videosReason);

  const play = (e) => { if (!locked) e.currentTarget.querySelector('video')?.play?.().catch(() => {}); };
  const stop = (e) => { const v = e.currentTarget.querySelector('video'); if (v && !v.autoplay) { v.pause(); v.currentTime = 0; } };

  return <div className="wall">
    <div className="wall-bar">
      <div className="wall-chips" role="group" aria-label={w.filter}>
        <button type="button" className={only ? '' : 'is-on'} aria-pressed={!only} onClick={() => { setOnly(''); setShown(PAGE); }}>{w.all} <small>{everything.length}</small></button>
        {sites.map((s) => <button key={s.id} type="button" className={only === s.id ? 'is-on' : ''} aria-pressed={only === s.id} onClick={() => { setOnly(s.id); setShown(PAGE); }}>{s.name}</button>)}
      </div>
      <div className="wall-chips wall-cats" role="group" aria-label={w.catFilter}>
        {Object.entries(VIDEO_CATS).map(([k, id]) => <button key={k} type="button" className={cat === k ? 'is-on' : ''} aria-pressed={cat === k} onClick={() => { setCat(cat === k ? '' : k); setShown(PAGE); }}>{w.cats[id]}</button>)}
      </div>
      {locked && <div className="wall-unlock">
        <span><Lock /> {w.lockedHint}</span>
        <button type="button" className="button button-primary" disabled={!ready} onClick={ask}>{w.unlock}</button>
        <button type="button" className="link-plain" onClick={() => openAuth('login', ui.auth.videosReason)}>{ui.auth.toLoginLink}</button>
      </div>}
    </div>
    <ul className={`wall-grid ${locked ? 'is-locked' : ''}`} aria-label={ui.videosLabel}>
      {items.map((v, i) => {
        const big = isBig(i, !!(only || cat));
        const body = <>
          <img src={v.thumb} srcSet={`${v.thumb} 320w, ${v.thumbBig} 1280w`} sizes={sizesFor(big, i === 0)} alt="" decoding="async" loading={i < 8 ? 'eager' : 'lazy'} referrerPolicy="strict-origin-when-cross-origin" />
          {!locked && <video src={v.trailer} muted loop playsInline preload="none" aria-hidden="true"
            autoPlay={big && i === 0} />}
          <span className="wall-shade" />
          <span className="wall-site">{name[v.site]}</span>
          <span className="wall-len">{v.length}</span>
          <span className="wall-hover">{locked ? <><Lock /> {w.tileLocked}</> : <><Play /> {w.watch(name[v.site])}</>}</span>
        </>;
        const label = `${name[v.site]} · ${v.length}`;
        return <li key={`${v.site}-${v.id}`} className={big ? 'is-big' : ''}>
          {locked
            ? <button type="button" className="wall-tile" onClick={ask}
              onPointerEnter={() => hintInvite(true)} onPointerLeave={() => hintInvite(false)} onFocus={() => hintInvite(true)} onBlur={() => hintInvite(false)} aria-label={`${label}. ${w.tileLocked}`}>{body}</button>
            : <a className="wall-tile" href={v.url} target="_blank" rel="sponsored nofollow noopener" aria-label={`${label}. ${w.watch(name[v.site])}`}
              onPointerEnter={play} onPointerLeave={stop} onFocus={play} onBlur={stop}>{body}</a>}
        </li>;
      })}
    </ul>
    {shown < all.length && <div className="wall-load">
      <button type="button" className="button button-quiet" onClick={() => setShown((n) => n + PAGE)}>{w.showMore} <span aria-hidden="true">↓</span></button>
    </div>}
    <div className="wall-more">
      <span>{w.more}</span>
      {sites.filter((s) => s.href).map((s) => <a key={s.id} href={s.href} target="_blank" rel="sponsored nofollow noopener">{s.name} ↗</a>)}
    </div>
    <p className="offers-note">{ui.offersNote}</p>
  </div>;
}
