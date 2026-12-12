import { useEffect, useState } from 'react';
import { t } from '../i18n.js';
import { savedSubscription } from '../lib/subscribe.js';

const KEY = 'gx-nudge-closed';
const QUIET_DAYS = 14;

// Barra discreta que invita al boletín cuando la persona ya bajó por la página.
// No aparece si ya está suscrita o si la cerró en los últimos 14 días.
export function nudgeAllowed(storage = globalThis.localStorage, now = Date.now()) {
  try {
    const closed = Number(storage.getItem(KEY));
    return !(closed && now - closed < QUIET_DAYS * 864e5);
  } catch { return false; }
}

export default function SubscribeNudge({ lang }) {
  const s = t(lang).nudge;
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (savedSubscription() || !nudgeAllowed()) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      // Espera a que se cierre el aviso de cookies para no taparlo.
      if (max > 0 && scrollY / max > 0.45 && !document.querySelector('.cookie-notice')) { setShow(true); removeEventListener('scroll', onScroll); }
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  if (!show) return null;
  const close = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* nada */ } setShow(false); };
  return <div className="nudge" role="region" aria-label={s.label}>
    <p><b>{s.title}</b> {s.text}</p>
    <a className="button button-primary" href="#boletin" onClick={close}>{s.btn}</a>
    <button type="button" className="nudge-x" onClick={close} aria-label={s.close}>×</button>
  </div>;
}
