import { useEffect, useRef, useState } from 'react';
import { xvideosList } from '../config/xvideos.js';
import { rotate } from '../lib/rotation.js';
import { useAuth } from '../lib/auth.js';
import { t } from '../i18n.js';
import { openAuth } from './AuthModal.jsx';

const PAGE = 24;

// Videos de XVideos debajo del catálogo de TubeProfit. Sin sesión no se carga nada de XVideos,
// ni miniaturas. Con sesión, cada miniatura abre el reproductor oficial en una ventana.
export default function XvideosWall({ lang = 'es' }) {
  const ui = t(lang);
  const x = ui.xv;
  const { user } = useAuth();
  const [shown, setShown] = useState(PAGE);
  const [playing, setPlaying] = useState(null);
  const all = rotate(xvideosList(), PAGE);
  if (!all.length) return null;
  return <div className="xv" id="xvideos">
    <h3>{x.title}</h3>
    <p className="xv-text">{x.text}</p>
    {!user ? <button type="button" className="button button-primary" onClick={() => openAuth('signup', ui.auth.videosReason)}>{x.unlock(all.length)}</button> : <>
      <ul className="wall-grid">
        {all.slice(0, shown).map((v) => <li key={v.id}>
          <button type="button" className="wall-tile" onClick={() => setPlaying(v)} aria-label={`${v.title} · ${v.channel} · ${v.length}`} title={v.title}>
            <img src={v.thumb} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
            <span className="wall-shade" />
            <span className="wall-site">{v.channel}</span>
            <span className="wall-len">{v.length}</span>
          </button>
        </li>)}
      </ul>
      {shown < all.length && <div className="wall-load">
        <button type="button" className="button button-quiet" onClick={() => setShown((n) => n + PAGE)}>{ui.wall.showMore} <span aria-hidden="true">↓</span></button>
      </div>}
    </>}
    {user && playing && <Player video={playing} x={x} onClose={() => setPlaying(null)} />}
  </div>;
}

function Player({ video, x, onClose }) {
  const box = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const back = document.activeElement;
    box.current?.showModal();
    document.body.classList.add('modal-open');
    return () => { document.body.classList.remove('modal-open'); back?.focus?.(); };
  }, []);
  return <dialog ref={box} className="xv-player" aria-label={video.title} onClose={() => close.current()}
    onClick={(e) => { if (e.target === e.currentTarget) box.current.close(); }}>
    <div className="xv-box">
      <div className="xv-head"><b>{video.title}</b><button type="button" className="button button-quiet" onClick={() => box.current.close()}>{x.close}</button></div>
      <iframe src={video.embed} title={video.title} allow="fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      <p>{x.source(video.channel)} <a href={x.reportPath}>{x.report}</a></p>
    </div>
  </dialog>;
}
