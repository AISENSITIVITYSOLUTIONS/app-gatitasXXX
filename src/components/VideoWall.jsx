import { useState } from 'react';
import { catalog, VIDEO_CATS } from '../config/videos.js';
import { VIDEO_SITES, offerView } from '../config/affiliates.js';
import { AUTH } from '../config/firebase.js';
import { useAuth } from '../lib/auth.js';
import { t } from '../i18n.js';
import { hintInvite } from '../lib/invite.js';
import { openAuth } from './AuthModal.jsx';
import VideoImage from './VideoImage.jsx';

const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z" /></svg>;
const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>;

// Miniaturas grandes (2 x 2): dos por cada bloque de PAGE videos, para que la cuadrícula de
// 6 columnas cierre en filas completas (48 + 2 x 3 = 54 celdas = 9 filas).
const PAGE = 48;
const isBig = (i, one) => one ? [0, 5].includes(i % 24) : [0, 13].includes(i % PAGE);

// Catálogo de la portada: todos los videos de TubeProfit en una cuadrícula tipo revista.
// Abre con el destacado del turno en grande (16:9), que pasa solo sus cuadros en HD; con un filtro
// puesto, los pasa la primera miniatura. Sin sesión se ven las miniaturas y la duración;
// los demás avances y el video completo piden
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
  const star = only || cat ? null : all[0];
  const items = star ? all.slice(1, shown + 1) : all.slice(0, shown);
  const ask = () => openAuth('signup', ui.auth.videosReason);

  // Avance en HD al pasar el cursor o el teclado; pide sesión, como el video.
  const [hover, setHover] = useState('');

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
    {star && <div className="wall-star">
      {locked
        ? <button type="button" className="wall-tile" onClick={ask} aria-label={`${w.star}: ${name[star.site]} · ${star.length}. ${w.tileLocked}`}><VideoImage video={star} eager first show every={3600} /></button>
        : <a className="wall-tile" href={star.url} target="_blank" rel="sponsored nofollow noopener" aria-label={`${w.star}: ${name[star.site]} · ${star.length}. ${w.watch(name[star.site])}`}><VideoImage video={star} eager first show every={3600} /></a>}
      <div className="wall-star-text">
        <h3>{w.star}</h3>
        <p className="wall-star-meta">{[name[star.site], star.length, ...[...star.cats].map((c) => w.cats[VIDEO_CATS[c]])].map((x) => <span key={x}>{x}</span>)}</p>
        <p>{w.starText}</p>
        {locked
          ? <button type="button" className="button button-primary" disabled={!ready} onClick={ask}>{w.unlock}</button>
          : <a className="button button-primary" href={star.url} target="_blank" rel="sponsored nofollow noopener">{w.watch(name[star.site])} <span aria-hidden="true">↗</span></a>}
      </div>
    </div>}
    <ul className={`wall-grid ${locked ? 'is-locked' : ''}`} aria-label={ui.videosLabel}>
      {items.map((v, i) => {
        const big = isBig(i, !!(only || cat));
        const key = `${v.site}-${v.id}`;
        const body = <>
          <VideoImage video={v} eager={i < 8} show={(!star && i === 0) || hover === key} every={hover === key ? 1000 : 3200} />
          <span className="wall-shade" />
          <span className="wall-site">{name[v.site]}</span>
          <span className="wall-len">{v.length}</span>
          <span className="wall-hover">{locked ? <><Lock /> {w.tileLocked}</> : <><Play /> {w.watch(name[v.site])}</>}</span>
        </>;
        const label = `${name[v.site]} · ${v.length}`;
        return <li key={key} className={big ? 'is-big' : ''}>
          {locked
            ? <button type="button" className="wall-tile" onClick={ask}
              onPointerEnter={() => hintInvite(true)} onPointerLeave={() => hintInvite(false)} onFocus={() => hintInvite(true)} onBlur={() => hintInvite(false)} aria-label={`${label}. ${w.tileLocked}`}>{body}</button>
            : <a className="wall-tile" href={v.url} target="_blank" rel="sponsored nofollow noopener" aria-label={`${label}. ${w.watch(name[v.site])}`}
              onPointerEnter={() => setHover(key)} onPointerLeave={() => setHover('')} onFocus={() => setHover(key)} onBlur={() => setHover('')}>{body}</a>}
        </li>;
      })}
    </ul>
    {items.length + (star ? 1 : 0) < all.length && <div className="wall-load">
      <button type="button" className="button button-quiet" onClick={() => setShown((n) => n + PAGE)}>{w.showMore} <span aria-hidden="true">↓</span></button>
    </div>}
    <div className="wall-more">
      <span>{w.more}</span>
      {sites.filter((s) => s.href).map((s) => <a key={s.id} href={s.href} target="_blank" rel="sponsored nofollow noopener">{s.name} ↗</a>)}
    </div>
    <p className="offers-note">{ui.offersNote}</p>
  </div>;
}
