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
