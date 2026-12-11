// Google Analytics 4 con consentimiento: no se carga nada de Google hasta que la persona
// pulsa «Aceptar» en el aviso de cookies. La decisión se guarda en este navegador.
import { ANALYTICS } from '../config/firebase.js';

const KEY = 'gx-analytics-consent';
export const analyticsConfigured = () => /^G-[A-Z0-9]+$/.test(ANALYTICS.measurementId || '');

export function readConsent(storage = globalThis.localStorage) {
  try { const v = storage?.getItem(KEY); return v === 'granted' || v === 'denied' ? v : null; } catch { return null; }
}
export function saveConsent(value, storage = globalThis.localStorage) {
  try { if (value) storage.setItem(KEY, value); else storage.removeItem(KEY); } catch { /* modo privado */ }
}

let started = false;
export function startAnalytics() {
  if (started || !analyticsConfigured() || typeof window === 'undefined' || readConsent() !== 'granted') return;
  started = true;
  const id = ANALYTICS.measurementId;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
}

// Evento propio (por ejemplo, suscripción al boletín). No hace nada sin consentimiento.
export function track(name, params = {}) {
  if (started && typeof window !== 'undefined' && window.gtag) window.gtag('event', name, params);
}
