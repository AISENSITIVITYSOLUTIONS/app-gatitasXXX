// Lista de correo de GatitasXXX en Firestore (capa gratuita de Firebase).
// Cada suscripción es un documento subscribers/{token}. El token es aleatorio y largo:
// quien lo tiene (el enlace de baja) puede borrar su suscripción; nadie más puede leer la lista
// salvo las cuentas de ADMINS (ver firestore.rules).
import { SITE } from '../config/site.js';
import { authConfigured } from '../config/firebase.js';
import { firebaseApp } from './firebaseApp.js';
import { LANGS, translatePath } from '../routes.js';

export const ADMINS = ['murrieta.filipo@gmail.com'];
export const isAdmin = (user) => Boolean(user?.email && ADMINS.includes(user.email.toLowerCase()));

const KEY = 'gx-subscription';
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const cleanEmail = (email) => String(email ?? '').trim().toLowerCase();
export const validEmail = (email) => { const e = cleanEmail(email); return e.length <= 254 && EMAIL_RE.test(e); };

export function newToken() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const unsubscribePath = (lang) => translatePath('/baja/', LANGS.includes(lang) ? lang : 'es');
export const unsubscribeUrl = (token, lang = 'es') => `${SITE.url}${unsubscribePath(lang)}?t=${token}`;
export const validToken = (token) => /^[a-f0-9]{32}$/.test(String(token ?? ''));

// Suscripción guardada en este navegador (para mostrar «ya estás suscrito» y la baja).
export function savedSubscription(storage = globalThis.localStorage) {
  try { const v = JSON.parse(storage?.getItem(KEY) || 'null'); return v && validToken(v.token) ? v : null; } catch { return null; }
}
function remember(value, storage = globalThis.localStorage) {
  try { if (value) storage.setItem(KEY, JSON.stringify(value)); else storage.removeItem(KEY); } catch { /* modo privado */ }
}

async function db() {
  if (!authConfigured()) throw Object.assign(new Error('not-configured'), { code: 'gx/not-configured' });
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  return { store: fs.getFirestore(app), fs };
}

export async function subscribe({ email, lang, source }) {
  const { store, fs } = await db();
  const token = newToken();
  const clean = cleanEmail(email);
  await fs.setDoc(fs.doc(store, 'subscribers', token), {
    email: clean, lang: LANGS.includes(lang) ? lang : 'es', source: String(source || '/').slice(0, 120),
    consent: true, createdAt: fs.serverTimestamp(),
  });
  const saved = { token, email: clean, lang };
  remember(saved);
  return saved;
}

export async function unsubscribe(token, lang = 'es') {
  if (!validToken(token)) throw Object.assign(new Error('bad-token'), { code: 'gx/bad-token' });
  const { store, fs } = await db();
  try { await fs.deleteDoc(fs.doc(store, 'subscribers', token)); } catch (error) {
    // Las reglas solo dejan borrar una suscripción que existe: si no existe, ya estaba dada de baja.
    if (error?.code === 'permission-denied') { if (savedSubscription()?.token === token) remember(null); return { already: true }; }
    throw error;
  }
  // Conteo anónimo de bajas (sin correo) para las métricas.
  await fs.addDoc(fs.collection(store, 'unsubscribes'), { lang: LANGS.includes(lang) ? lang : 'es', createdAt: fs.serverTimestamp() }).catch(() => {});
  if (savedSubscription()?.token === token) remember(null);
  return { already: false };
}

// Solo para el panel (cuentas de ADMINS).
export async function loadList() {
  const { store, fs } = await db();
  const [subs, bajas] = await Promise.all([fs.getDocs(fs.collection(store, 'subscribers')), fs.getDocs(fs.collection(store, 'unsubscribes'))]);
  const date = (v) => (v?.toDate ? v.toDate() : new Date(0));
  return {
    subscribers: subs.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: date(d.data().createdAt) })),
    unsubscribes: bajas.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: date(d.data().createdAt) })),
  };
}
export async function removeSubscriber(token) {
  const { store, fs } = await db();
  await fs.deleteDoc(fs.doc(store, 'subscribers', token));
}

// Día local AAAA-MM-DD.
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Métricas para el panel: totales, por día (últimos `days`), por página y por idioma.
export function summarize(subscribers, unsubscribes = [], now = new Date(), days = 30) {
  const start = (n) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const since = (list, n) => list.filter((r) => r.createdAt >= start(n)).length;
  const byDay = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = dayKey(start(i));
    byDay.push({ day: key, subs: subscribers.filter((r) => dayKey(r.createdAt) === key).length, bajas: unsubscribes.filter((r) => dayKey(r.createdAt) === key).length });
  }
  const count = (list, f) => Object.entries(list.reduce((acc, r) => { const k = f(r) || '—'; acc[k] = (acc[k] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1]);
  return {
    total: subscribers.length,
    unique: new Set(subscribers.map((r) => r.email)).size,
    today: since(subscribers, 0), last7: since(subscribers, 6), last30: since(subscribers, days - 1),
    bajas30: since(unsubscribes, days - 1), bajasTotal: unsubscribes.length,
    byDay, bySource: count(subscribers, (r) => r.source), byLang: count(subscribers, (r) => r.lang),
  };
}

// CSV para descargar la lista (con el enlace de baja de cada persona, para incluirlo en cada correo).
export function toCsv(subscribers) {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [...subscribers].sort((a, b) => a.createdAt - b.createdAt)
    .map((r) => [r.email, r.lang, r.source, r.createdAt.toISOString(), unsubscribeUrl(r.id, r.lang)].map(q).join(','));
  return ['email,idioma,pagina,fecha,enlace_baja', ...rows].join('\n');
}
