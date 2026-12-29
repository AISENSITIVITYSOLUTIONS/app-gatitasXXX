// Datos del panel de admin (solo cuentas de ADMINS; las reglas de Firestore lo garantizan).
import { AFFILIATES, OFFERS, VIDEO_SITES } from '../config/affiliates.js';
import { authConfigured } from '../config/firebase.js';
import { GUIDES, GUIDES_UPDATED } from '../content/guides.js';
import { firebaseApp } from './firebaseApp.js';

const https = (v) => /^https:\/\//.test(String(v || '').trim());

// Estado de cada enlace de afiliado: activo (paga comisión) o pendiente (falta pegar el enlace).
export function affiliateStatus() {
  const row = (group, x, name) => {
    const active = https(x.link) || https(x.widgetUrl) || Boolean(String(x.adCode || '').trim());
    return { group, id: x.id, name, program: x.program, active, url: https(x.link) ? x.link : '' };
  };
  const rows = [
    ...AFFILIATES.map((a) => row('Secciones', a, a.program)),
    ...OFFERS.map((o) => row('Más para adultos', o, o.name)),
    ...VIDEO_SITES.map((v) => row('Videos', v, v.name)),
  ];
  return { rows, active: rows.filter((r) => r.active).length, total: rows.length };
}

export const guideList = () => ({ updated: GUIDES_UPDATED, items: GUIDES.map((g) => ({ key: g.key, es: g.es, en: g.en })) });

export async function loadMembers() {
  if (!authConfigured()) return [];
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  const snap = await fs.getDocs(fs.collection(fs.getFirestore(app), 'members'));
  const date = (v) => (v?.toDate ? v.toDate() : new Date(0));
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: date(d.data().createdAt), lastLogin: date(d.data().lastLogin) }));
}

// Totales de usuarios: total, altas en 7 y 30 días, activos (entraron) en 7 días, por proveedor.
export function memberStats(members, now = new Date()) {
  const ago = (n) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  return {
    total: members.length,
    new7: members.filter((m) => m.createdAt >= ago(6)).length,
    new30: members.filter((m) => m.createdAt >= ago(29)).length,
    active7: members.filter((m) => m.lastLogin >= ago(6)).length,
    google: members.filter((m) => m.provider === 'google').length,
    facebook: members.filter((m) => m.provider === 'facebook').length,
  };
}

// Visitas de Google Analytics guardadas cada mañana por el script diario (stats/ga).
export async function loadVisits() {
  if (!authConfigured()) return null;
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  const db = fs.getFirestore(app);
  const [ga, cfg] = await Promise.all([fs.getDoc(fs.doc(db, 'stats', 'ga')), fs.getDoc(fs.doc(db, 'stats', 'config'))]);
  let data = null;
  try { data = ga.exists() ? JSON.parse(ga.data().json) : null; } catch { data = null; }
  return { data, recipients: cfg.exists() ? cfg.data().recipients || [] : null };
}

// Destinatarios del correo diario (máximo 10).
export async function saveRecipients(list) {
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  await fs.setDoc(fs.doc(fs.getFirestore(app), 'stats', 'config'), { recipients: cleanRecipients(list) });
}
export const DEFAULT_RECIPIENTS = ['fdealbam@gmail.com', 'aeelenmirandagtz@gmail.com'];
export function cleanRecipients(list) {
  const ok = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
  return [...new Set(list.map((e) => String(e).trim().toLowerCase()).filter(ok))].slice(0, 10);
}

// Conteo propio sin cookies (lib/hits.js): documentos visits/AAAA-MM-DD de los últimos días.
export async function loadHits(days = 30) {
  if (!authConfigured()) return null;
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  const db = fs.getFirestore(app);
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  const snap = await fs.getDocs(fs.query(fs.collection(db, 'visits'), fs.where(fs.documentId(), '>=', since)));
  return summarizeHits(snap.docs.map((d) => ({ day: d.id, ...d.data() })), days);
}

// Primer día completo con la señal de persona (`h`); antes no se medía.
export const HUMANS_SINCE = '2026-12-28';
const addHumans = (list) => (list.some((x) => x.humans !== null) ? list.reduce((a, x) => a + (x.humans || 0), 0) : null);

// Resume los contadores diarios: totales, serie por día (con ceros) y repartos de 7 días.
export function summarizeHits(docs, days = 30, now = new Date()) {
  const byDay = new Map(docs.map((d) => [d.day, d]));
  const key = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = key(new Date(now.getTime() - i * 864e5));
    const d = byDay.get(day) || {};
    series.push({ day, views: d.v || 0, sessions: d.s || 0, gate: d.p_gate || 0, humans: day >= HUMANS_SINCE ? d.h || 0 : null, raw: d });
  }
  const last7 = series.slice(-7);
  const sum = (list, k) => list.reduce((a, x) => a + x[k], 0);
  const split = (prefix) => {
    const totals = {};
    for (const { raw, humans } of last7) if (prefix !== 'h_src_' || humans !== null) for (const [k, v] of Object.entries(raw)) if (k.startsWith(prefix)) totals[k.slice(prefix.length)] = (totals[k.slice(prefix.length)] || 0) + v;
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  };
  const today = series[series.length - 1];
  return {
    series: series.map(({ raw, ...x }) => x),
    today: { views: today.views, sessions: today.sessions, humans: today.humans },
    yesterday: { views: series[series.length - 2]?.views || 0, sessions: series[series.length - 2]?.sessions || 0, humans: series[series.length - 2]?.humans ?? null },
    week: { views: sum(last7, 'views'), sessions: sum(last7, 'sessions'), humans: addHumans(last7) },
    month: { views: sum(series, 'views'), sessions: sum(series, 'sessions') },
    sources: split('src_'), humanSources: split('h_src_'), clicks: split('c_to_'), clickSources: split('c_src_'), pages: split('p_'), devices: split('d_'), langs: split('l_'),
  };
}
