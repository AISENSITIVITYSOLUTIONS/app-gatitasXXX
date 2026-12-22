// Conteo propio de visitas, sin cookies y sin datos personales.
// Cada página vista suma +1 a contadores del día en Firestore (visits/AAAA-MM-DD): vistas,
// visitas (una por pestaña, con una marca en sessionStorage que se borra al cerrarla), de
// dónde llegan, qué sección ven, móvil o computadora e idioma. No guarda IP, ni
// identificadores, ni nada que permita reconocer a una persona. Así se ve el tráfico real
// aunque casi nadie acepte las cookies de Google Analytics.
import { FIREBASE } from '../config/firebase.js';
import { readAttribution } from './attribution.js';
import { isInternal } from './analytics.js';
import { HOME, LANGS, langFromPath } from '../routes.js';

// Mismos nombres que en firestore.rules (match /visits/{day}).
export const SOURCES = ['direct', 'google', 'bing', 'x', 'bluesky', 'telegram', 'reddit', 'other'];
export const PAGES = ['home', 'gate', 'guides', 'legal', 'plans', 'other'];
export const VISIT_KEYS = ['v', 's', ...SOURCES.map((k) => `src_${k}`), ...PAGES.map((k) => `p_${k}`), 'd_mobile', 'd_desktop', ...LANGS.map((l) => `l_${l}`)];

const SESSION = 'gx-hit-session';
const SKIP = /^\/(panel|baja|zonas|(en|zh|hi|fr)\/(panel|unsubscribe))\//;

// Fecha del día en la Ciudad de México (igual que el correo diario).
export function dayKey(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

// De dónde llega la visita: utm_source si vino de un enlace nuestro; si no, el sitio que la mandó.
export function sourceOf(utm, referrer, ownHost) {
  const pick = (s) => {
    s = String(s || '').toLowerCase();
    if (/(^|\.)google\./.test(s) || s === 'google') return 'google';
    if (/(^|\.)bing\.com$/.test(s) || s === 'bing') return 'bing';
    if (/^(x|twitter)$/.test(s) || /(^|\.)(x\.com|twitter\.com|t\.co)$/.test(s)) return 'x';
    if (s === 'bluesky' || s === 'bsky' || /(^|\.)bsky\.(app|social)$/.test(s)) return 'bluesky';
    if (s === 'telegram' || /(^|\.)(t\.me|telegram\.(org|me))$/.test(s)) return 'telegram';
    if (s === 'reddit' || /(^|\.)reddit\.com$/.test(s)) return 'reddit';
    return 'other';
  };
  if (utm) return pick(utm);
  let host = '';
  try { host = referrer ? new URL(referrer).hostname : ''; } catch { host = ''; }
  if (!host || host === ownHost) return 'direct';
  return pick(host);
}

// Sección del sitio. `gated` = la portada mostró el aviso de edad (aún no confirma).
export function pageOf(path, gated) {
  if (Object.values(HOME).includes(path)) return gated ? 'gate' : 'home';
  if (/^\/(guias|(en|zh|hi|fr)\/guides)\//.test(path)) return 'guides';
  if (/^\/(planes|en\/plans)\//.test(path)) return 'plans';
  if (/^\/(terminos|privacidad|2257|reportar|(en|zh|hi|fr)\/(terms|privacy|2257|report))\//.test(path)) return 'legal';
  return 'other';
}

// Campos que suma esta vista. La primera vista de la pestaña también cuenta la visita.
export function hitFields({ path, gated, newSession, source, mobile }) {
  const f = ['v', `p_${pageOf(path, gated)}`];
  if (newSession) f.push('s', `src_${source}`, mobile ? 'd_mobile' : 'd_desktop', `l_${langFromPath(path)}`);
  return f;
}

export function countVisit({ gated = false } = {}) {
  try {
    if (typeof window === 'undefined' || navigator.webdriver || isInternal()) return;
    const path = location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`;
    if (SKIP.test(path)) return;
    const newSession = !sessionStorage.getItem(SESSION);
    sessionStorage.setItem(SESSION, '1');
    const source = sourceOf(readAttribution()?.utm_source, document.referrer, location.hostname);
    const mobile = matchMedia('(pointer: coarse)').matches || /Mobi|Android/i.test(navigator.userAgent);
    const fields = hitFields({ path, gated, newSession, source, mobile });
    const db = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
    fetch(`https://firestore.googleapis.com/v1/${db}:commit?key=${FIREBASE.apiKey}`, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes: [{
        update: { name: `${db}/visits/${dayKey()}`, fields: {} },
        updateMask: { fieldPaths: [] },
        updateTransforms: fields.map((fieldPath) => ({ fieldPath, increment: { integerValue: '1' } })),
      }] }),
    }).catch(() => {});
  } catch { /* nunca rompe la página */ }
}
