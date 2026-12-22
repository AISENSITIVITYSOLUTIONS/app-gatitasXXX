import { useEffect, useState } from 'react';
import { SITE } from '../config/site.js';
import { advertisePath } from '../routes.js';
import { usePremium } from '../lib/premium.js';
import { t } from '../i18n.js';
import { MegaphoneIcon } from './Icons.jsx';

const KEY = 'gx-ad-notice-small';
const START = 240; // píxeles que hay que bajar para que aparezca
const GAP = 10;

const readSmall = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

// Correo para pedir un espacio, con asunto y cuerpo ya escritos.
export function advertiseMailto(lang) {
  const a = t(lang).advertise;
  return `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(a.subject)}&body=${encodeURIComponent(a.body)}`;
}

// Aviso «Anúnciate» que acompaña al bajar por la página. No se cierra del todo: la × lo reduce
// a una pastilla durante la visita. Si está el aviso de cookies o el del boletín, se pone
// encima en forma de pastilla para no taparlos. Premium = sin banners: no se muestra.
export default function AdvertiseNotice({ lang }) {
  const n = t(lang).adNotice;
  const { access } = usePremium();
  const [show, setShow] = useState(false);
  const [small, setSmall] = useState(false);
  const [lift, setLift] = useState(0);
  useEffect(() => {
    setSmall(readSmall());
    const update = () => {
      setShow(scrollY > START);
      const other = document.querySelector('.cookie-notice, .nudge');
      setLift(other ? Math.round(other.offsetHeight + GAP) : 0);
    };
    update();
    const seen = new MutationObserver(update);
    seen.observe(document.body, { childList: true, subtree: true });
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => { seen.disconnect(); removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, []);
  if (!show || access.active || access.loading) return null;

  const resize = (v) => { setSmall(v); try { sessionStorage.setItem(KEY, v ? '1' : '0'); } catch { /* nada */ } };
  if (small || lift) return <aside className="ad-notice is-small" aria-label={n.label} style={{ '--lift': `${lift}px` }}>
    {lift
      ? <a className="ad-pill" href={advertisePath(lang)}><MegaphoneIcon />{n.menu}</a>
      : <button type="button" className="ad-pill" onClick={() => resize(false)} aria-expanded="false"><MegaphoneIcon />{n.menu}</button>}
  </aside>;
  return <aside className="ad-notice" aria-label={n.label}>
    <span className="ad-notice-icon"><MegaphoneIcon /></span>
    <p>
      <b>{n.title}</b>
      <span className="ad-notice-text">{n.text}</span>
      <a className="ad-notice-mail" href={advertiseMailto(lang)}>{SITE.contactEmail}</a>
    </p>
    <a className="button button-primary" href={advertisePath(lang)}>{n.btn}</a>
    <button type="button" className="nudge-x" onClick={() => resize(true)} aria-label={n.shrink}>×</button>
  </aside>;
}
