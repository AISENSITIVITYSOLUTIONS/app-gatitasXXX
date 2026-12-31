// Conteo propio de visitas, sin cookies y sin datos personales.
// Cada página vista suma +1 a contadores del día en Firestore (visits/AAAA-MM-DD): vistas,
// visitas (una por pestaña, con una marca en sessionStorage que se borra al cerrarla), de
// dónde llegan, qué sección ven, móvil o computadora e idioma. No guarda IP, ni
// identificadores, ni nada que permita reconocer a una persona. Así se ve el tráfico real
// aunque casi nadie acepte las cookies de Google Analytics.
// Además, la primera vez que alguien mueve el ratón, toca la pantalla o usa el teclado se suma
// +1 a `h` (personas) y a su origen `h_src_*`. Una visita sin esa señal es probablemente un robot.
// Al abrir un enlace a un sitio externo de la portada se suma +1 a `c`, al programa (`c_to_*`) y al
// origen de la visita (`c_src_*`): así se sabe qué red manda gente que da clic en lo que paga.
import { FIREBASE } from '../config/firebase.js';
import { OFFERS, VIDEO_SITES } from '../config/affiliates.js';
import { readAttribution } from './attribution.js';
import { isInternal } from './analytics.js';
import { HOME, LANGS, langFromPath } from '../routes.js';

// Mismos nombres que en firestore.rules (match /visits/{day}).
export const SOURCES = ['direct', 'google', 'bing', 'x', 'bluesky', 'telegram', 'whatsapp', 'reddit', 'yandex', 'other'];
export const PAGES = ['home', 'gate', 'guides', 'legal', 'plans', 'other'];
export const VISIT_KEYS = ['v', 's', ...SOURCES.map((k) => `src_${k}`), ...PAGES.map((k) => `p_${k}`), 'd_mobile', 'd_desktop', ...LANGS.map((l) => `l_${l}`)];
// `unpaid` = enlaces de «Más para adultos» que todavía no llevan código de afiliado.
export const PROGRAMS = ['stripchat', 'tubeprofit', 'crakrevenue', 'chaturbate', 'unpaid', 'other'];
export const CLICK_KEYS = ['c', ...PROGRAMS.map((k) => `c_to_${k}`), ...SOURCES.map((k) => `c_src_${k}`)];
export const HUMAN_KEYS = ['h', ...SOURCES.map((k) => `h_src_${k}`)];

const SESSION = 'gx-hit-session'; // guarda el origen de la visita
const HUMAN = 'gx-hit-human';
// Solo gestos reales: `scroll` no cuenta porque también lo dispara el propio código.
const GESTURES = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'];
const SKIP = /^\/(panel|baja|zonas|(en|zh|hi)\/(panel|unsubscribe))\//;

// Programa al que lleva un enlace externo.
export function programOf(href, offers = OFFERS) {
  let u;
  try { u = new URL(href); } catch { return 'other'; }
  const same = (link) => { try { const l = new URL(link); return l.hostname === u.hostname && l.pathname === u.pathname; } catch { return false; } };
  const host = u.hostname.replace(/^www\./, '');
  if (/(^|\.)(septaent|whitetrafsa)\.com$/.test(host)) return 'stripchat';
  if (VIDEO_SITES.some((s) => new URL(s.loginUrl).hostname.replace(/^www\./, '') === host)) return 'tubeprofit';
  const paid = offers.find((o) => same(o.link));
  if (paid) return PROGRAMS.find((p) => paid.program.toLowerCase().startsWith(p)) || 'other';
  return offers.some((o) => same(o.loginUrl)) ? 'unpaid' : 'other';
}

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
    if (s === 'whatsapp' || /(^|\.)(whatsapp\.com|wa\.me)$/.test(s)) return 'whatsapp';
    if (s === 'yandex' || /(^|\.)(yandex\.[a-z.]+|ya\.ru)$/.test(s)) return 'yandex';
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
  if (/^\/(guias|(en|zh|hi)\/guides)\//.test(path)) return 'guides';
  if (/^\/(planes|en\/plans)\//.test(path)) return 'plans';
  if (/^\/(terminos|privacidad|2257|reportar|(en|zh|hi)\/(terms|privacy|2257|report))\//.test(path)) return 'legal';
  return 'other';
}

// Campos que suma esta vista. La primera vista de la pestaña también cuenta la visita.
export function hitFields({ path, gated, newSession, source, mobile }) {
  const f = ['v', `p_${pageOf(path, gated)}`];
  if (newSession) f.push('s', `src_${source}`, mobile ? 'd_mobile' : 'd_desktop', `l_${langFromPath(path)}`);
  return f;
}

function send(fields) {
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
}

// Espera el primer gesto de la visita y la cuenta como persona, una sola vez por pestaña.
let watching = false;
function watchHuman(source) {
  if (watching || sessionStorage.getItem(HUMAN)) return;
  watching = true;
  const opts = { capture: true, passive: true };
  const onGesture = (e) => {
    if (!e.isTrusted) return;
    GESTURES.forEach((g) => window.removeEventListener(g, onGesture, opts));
    try {
      if (isInternal() || sessionStorage.getItem(HUMAN)) return;
      sessionStorage.setItem(HUMAN, '1');
      send(['h', `h_src_${source}`]);
    } catch { /* nunca rompe la página */ }
  };
  GESTURES.forEach((g) => window.addEventListener(g, onGesture, opts));
}

// Clic en un enlace de afiliado o a un sitio recomendado.
export function countClick(href) {
  try {
    if (typeof window === 'undefined' || navigator.webdriver || isInternal()) return;
    const saved = sessionStorage.getItem(SESSION);
    const source = SOURCES.includes(saved) ? saved : 'direct';
    send(['c', `c_to_${programOf(href)}`, `c_src_${source}`]);
  } catch { /* nunca rompe la página */ }
}

export function countVisit({ gated = false } = {}) {
  try {
    if (typeof window === 'undefined' || navigator.webdriver || isInternal()) return;
    const path = location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`;
    if (SKIP.test(path)) return;
    const saved = sessionStorage.getItem(SESSION);
    const newSession = !saved;
    const source = SOURCES.includes(saved) ? saved : sourceOf(readAttribution()?.utm_source, document.referrer, location.hostname);
    sessionStorage.setItem(SESSION, source);
    const mobile = matchMedia('(pointer: coarse)').matches || /Mobi|Android/i.test(navigator.userAgent);
    send(hitFields({ path, gated, newSession, source, mobile }));
    watchHuman(source);
  } catch { /* nunca rompe la página */ }
}
