import { useEffect, useState } from 'react';
import { legalPagesIn } from '../routes.js';
import { t } from '../i18n.js';
import { analyticsConfigured, readConsent, saveConsent, startAnalytics } from '../lib/analytics.js';

// Aviso de cookies de analítica. Sin respuesta no se carga Google Analytics.
export default function CookieNotice({ lang }) {
  const c = t(lang).cookies;
  const privacy = legalPagesIn(lang).find((p) => p.key === 'privacidad');
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!analyticsConfigured()) return;
    const v = readConsent();
    if (v === 'granted') startAnalytics();
    else if (!v) setAsk(true);
    const reopen = () => setAsk(true);
    window.addEventListener('gx-cookie-settings', reopen);
    return () => window.removeEventListener('gx-cookie-settings', reopen);
  }, []);
  if (!ask) return null;
  const answer = (v) => { saveConsent(v); setAsk(false); if (v === 'granted') startAnalytics(); else if (readConsent() === 'denied' && window.gtag) location.reload(); };
  return <div className="cookie-notice" role="region" aria-label={c.label}>
    <p>{c.text} <a href={privacy.path}>{c.more}</a></p>
    <div className="cookie-actions">
      <button className="button button-quiet" type="button" onClick={() => answer('denied')}>{c.deny}</button>
      <button className="button button-primary" type="button" onClick={() => answer('granted')}>{c.accept}</button>
    </div>
  </div>;
}

// Botón para cambiar la decisión (en el aviso de privacidad).
export function CookieSettingsButton({ lang }) {
  const c = t(lang).cookies;
  if (!analyticsConfigured()) return null;
  return <button className="link-plain" type="button" onClick={() => { saveConsent(null); window.dispatchEvent(new Event('gx-cookie-settings')); }}>{c.change}</button>;
}
