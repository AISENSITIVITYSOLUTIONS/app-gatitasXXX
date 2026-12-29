import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/manrope';
import App from './App.jsx';
import './styles.css';
import { captureAttribution, readAttribution, withSubId } from './lib/attribution.js';
import { track } from './lib/analytics.js';
import { countClick, countVisit } from './lib/hits.js';
import { readAgeConfirmation } from './lib/age.js';
import { SITE } from './config/site.js';

// Campañas pagadas: guarda utm_* y cid de la llegada; al abrir un enlace de afiliado
// mide el clic en GA (si hay consentimiento) y le pasa el cid si el programa admite sub-ID.
captureAttribution();
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[rel~="sponsored"]');
  if (!a) return;
  a.href = withSubId(a.href);
  if (e.isTrusted) countClick(a.href);
  let host = '';
  try { host = new URL(a.href).hostname; } catch { /* nada */ }
  track('affiliate_click', { link_domain: host, traffic_source: readAttribution()?.utm_source || '(direct)' });
}, true);

hydrateRoot(document.getElementById('root'), <React.StrictMode><App /></React.StrictMode>);

// Conteo propio sin cookies (lib/hits.js): cuenta todas las visitas, acepten o no Analytics.
countVisit({ gated: !readAgeConfirmation(SITE.ageGateDays) });
