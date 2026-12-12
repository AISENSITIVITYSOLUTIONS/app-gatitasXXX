// Premium con pago por SPEI u OXXO y activación manual.
// - orders/{código}: la crea la cuenta con sesión al elegir plan; ahí sube su comprobante.
// - subscriptions/{uid}: acceso vigente. Solo lo escribe el admin al aprobar en /panel/.
// Reglas en firestore.rules; guía en docs/cobros-spei-oxxo.md.
import { useEffect, useState } from 'react';
import { authConfigured } from '../config/firebase.js';
import { accessState, extendUntil, newOrderCode, orderRef, planById } from '../config/plans.js';
import { firebaseApp } from './firebaseApp.js';
import { useAuth } from './auth.js';

const date = (v) => (v?.toDate ? v.toDate() : v ? new Date(v) : null);

async function db() {
  if (!authConfigured()) throw Object.assign(new Error('not-configured'), { code: 'gx/not-configured' });
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  return { store: fs.getFirestore(app), fs };
}
const fromDoc = (d) => { const x = d.data(); return { id: d.id, ...x, createdAt: date(x.createdAt), sentAt: date(x.sentAt), reviewedAt: date(x.reviewedAt), activeUntil: date(x.activeUntil), updatedAt: date(x.updatedAt) }; };

export async function loadSubscription(uid) {
  if (!authConfigured() || !uid) return null;
  const { store, fs } = await db();
  const snap = await fs.getDoc(fs.doc(store, 'subscriptions', uid));
  return snap.exists() ? fromDoc(snap) : null;
}

// Cache por cuenta para no leer Firestore en cada componente que pregunta por Premium.
const cache = new Map();
export const refreshPremium = (uid) => cache.delete(uid);

// { ready, user, access: { active, until, plan } }
export function usePremium() {
  const { ready, user } = useAuth();
  const [access, setAccess] = useState({ active: false, loading: true });
  useEffect(() => {
    if (!ready) return;
    if (!user) { setAccess({ active: false }); return; }
    let live = true;
    if (!cache.has(user.uid)) cache.set(user.uid, loadSubscription(user.uid).catch(() => null));
    cache.get(user.uid).then((s) => live && setAccess(accessState(s)));
    return () => { live = false; };
  }, [ready, user]);
  return { ready, user, access };
}

// ---- Cliente ----

export async function createOrder(user, planId, method) {
  const plan = planById(planId);
  if (!plan || !user?.uid || !['spei', 'oxxo'].includes(method)) throw new Error('bad-order');
  const { store, fs } = await db();
  for (let i = 0; i < 3; i++) {
    const code = newOrderCode();
    const order = { uid: user.uid, email: user.email, plan: plan.id, amount: plan.amount, days: plan.days, method, ref: orderRef(code), status: 'pending' };
    try {
      await fs.setDoc(fs.doc(store, 'orders', code), { ...order, createdAt: fs.serverTimestamp() });
      return { id: code, ...order, createdAt: new Date() };
    } catch (error) {
      // Si el código ya existe, las reglas lo rechazan (sería una edición): probamos otro.
      if (error?.code !== 'permission-denied' || i === 2) throw error;
    }
  }
  throw new Error('bad-order');
}

export async function myOrders(uid) {
  const { store, fs } = await db();
  const snap = await fs.getDocs(fs.query(fs.collection(store, 'orders'), fs.where('uid', '==', uid)));
  return snap.docs.map(fromDoc).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function sendProof(code, { proof = '', proofImg = '' }) {
  const { store, fs } = await db();
  const data = { proof: String(proof).trim().slice(0, 80), sentAt: fs.serverTimestamp() };
  if (proofImg) data.proofImg = proofImg;
  await fs.updateDoc(fs.doc(store, 'orders', code), data);
}

export async function cancelOrder(code) {
  const { store, fs } = await db();
  await fs.deleteDoc(fs.doc(store, 'orders', code));
}

// Reduce la foto del comprobante a JPEG de máximo ~600 KB (cabe en un documento de Firestore,
// sin Cloud Storage). Solo en el navegador.
export const MAX_PROOF = 650000;
export async function compressImage(file, maxSide = 1400) {
  if (!file || !/^image\//.test(file.type)) throw Object.assign(new Error('not-image'), { code: 'gx/not-image' });
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
    let side = maxSide;
    for (let tries = 0; tries < 6; tries++) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const out = canvas.toDataURL('image/jpeg', tries < 3 ? 0.72 : 0.6);
      if (out.length <= MAX_PROOF) return out;
      side = Math.round(side * 0.75);
    }
    throw Object.assign(new Error('too-big'), { code: 'gx/too-big' });
  } finally { URL.revokeObjectURL(url); }
}
export const safeProofImg = (s) => typeof s === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';

// ---- Admin (/panel/) ----

export async function loadSubscriptions() {
  if (!authConfigured()) return [];
  const { store, fs } = await db();
  const snap = await fs.getDocs(fs.collection(store, 'subscriptions'));
  return snap.docs.map(fromDoc);
}
export async function loadOrders() {
  if (!authConfigured()) return [];
  const { store, fs } = await db();
  const snap = await fs.getDocs(fs.collection(store, 'orders'));
  return snap.docs.map(fromDoc).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

// Aprueba el pago: marca la orden y suma los días del plan al Premium de esa cuenta.
export async function approveOrder(order) {
  const plan = planById(order.plan);
  if (!plan) throw new Error('bad-plan');
  const { store, fs } = await db();
  const orderRefDoc = fs.doc(store, 'orders', order.id);
  const subRef = fs.doc(store, 'subscriptions', order.uid);
  return fs.runTransaction(store, async (tx) => {
    const [o, s] = await Promise.all([tx.get(orderRefDoc), tx.get(subRef)]);
    if (!o.exists() || o.data().status === 'approved') throw new Error('already');
    const cur = s.exists() ? s.data() : {};
    const until = extendUntil(accessState({ ...cur, activeUntil: date(cur.activeUntil) }).active ? date(cur.activeUntil) : null, plan.days);
    tx.set(subRef, {
      email: order.email, plan: plan.id, status: 'active', activeUntil: until, updatedAt: fs.serverTimestamp(),
      payments: (cur.payments || 0) + 1, paidMxn: (cur.paidMxn || 0) + plan.amount, lastOrder: order.id,
    });
    tx.update(orderRefDoc, { status: 'approved', reviewedAt: fs.serverTimestamp(), note: '' });
    return until;
  });
}
export async function rejectOrder(order, note = '') {
  const { store, fs } = await db();
  await fs.updateDoc(fs.doc(store, 'orders', order.id), { status: 'rejected', reviewedAt: fs.serverTimestamp(), note: String(note).slice(0, 200) });
}
// Quita el Premium (por ejemplo, si el depósito se revirtió).
export async function revokeSubscription(uid) {
  const { store, fs } = await db();
  await fs.updateDoc(fs.doc(store, 'subscriptions', uid), { status: 'revoked', updatedAt: fs.serverTimestamp() });
}
