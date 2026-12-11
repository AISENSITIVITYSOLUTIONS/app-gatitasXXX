// Acceso Premium de la cuenta con sesión: lee subscriptions/{uid}, que solo escribe el
// postback de Verotel (Apps Script con la cuenta dueña del proyecto; ver docs/cobros-verotel.md).
import { useEffect, useState } from 'react';
import { authConfigured } from '../config/firebase.js';
import { accessState } from '../config/plans.js';
import { firebaseApp } from './firebaseApp.js';
import { useAuth } from './auth.js';

const date = (v) => (v?.toDate ? v.toDate() : v ? new Date(v) : null);

export async function loadSubscription(uid) {
  if (!authConfigured() || !uid) return null;
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  const snap = await fs.getDoc(fs.doc(fs.getFirestore(app), 'subscriptions', uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  return { ...d, activeUntil: date(d.activeUntil), updatedAt: date(d.updatedAt) };
}

// { ready, user, access: { active, until, plan } }
export function usePremium() {
  const { ready, user } = useAuth();
  const [access, setAccess] = useState({ active: false, loading: true });
  useEffect(() => {
    if (!ready) return;
    if (!user) { setAccess({ active: false }); return; }
    let live = true;
    loadSubscription(user.uid).then((s) => live && setAccess(accessState(s))).catch(() => live && setAccess({ active: false }));
    return () => { live = false; };
  }, [ready, user]);
  return { ready, user, access };
}

// Lista para el panel de admin (las reglas solo la dejan leer a ADMINS).
export async function loadSubscriptions() {
  if (!authConfigured()) return [];
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  const snap = await fs.getDocs(fs.collection(fs.getFirestore(app), 'subscriptions'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), activeUntil: date(d.data().activeUntil), updatedAt: date(d.data().updatedAt) }));
}
