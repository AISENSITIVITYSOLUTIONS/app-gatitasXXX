// Cuentas de GatitasXXX con Firebase Authentication (correo y contraseña, o Google).
// El SDK se carga bajo demanda en el navegador para que la portada siga siendo ligera.
import { useEffect, useState } from 'react';
import { authConfigured } from '../config/firebase.js';
import { firebaseApp } from './firebaseApp.js';
import { isOwn, markInternal } from './analytics.js';

let loading = null;
let state = { ready: false, user: null };
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn(state));

function load() {
  if (!authConfigured() || typeof window === 'undefined') return Promise.resolve(null);
  if (!loading) {
    loading = Promise.all([firebaseApp(), import('firebase/auth')]).then(([app, fa]) => {
      const auth = fa.getAuth(app);
      auth.useDeviceLanguage();
      fa.onAuthStateChanged(auth, (user) => {
        state = { ready: true, user: user ? { uid: user.uid, email: user.email, name: user.displayName } : null };
        emit();
        if (user && isOwn(user.email)) markInternal();
        if (user) recordMember(user).catch(() => {});
      });
      return { auth, fa };
    }).catch((error) => { loading = null; state = { ready: true, user: null }; emit(); throw error; });
  }
  return loading;
}

// Estado de la sesión para React: { ready, user }.
export function useAuth() {
  const [s, setS] = useState(state);
  useEffect(() => {
    listeners.add(setS);
    if (authConfigured()) load().catch(() => {});
    else { state = { ready: true, user: null }; setS(state); }
    return () => listeners.delete(setS);
  }, []);
  return s;
}

async function sdk() {
  const m = await load();
  if (!m) throw Object.assign(new Error('not-configured'), { code: 'gx/not-configured' });
  return m;
}

export async function signUp(email, password) {
  const { auth, fa } = await sdk();
  await fa.createUserWithEmailAndPassword(auth, email.trim(), password);
}
export async function signIn(email, password) {
  const { auth, fa } = await sdk();
  await fa.signInWithEmailAndPassword(auth, email.trim(), password);
}
export async function signInGoogle() {
  const { auth, fa } = await sdk();
  await fa.signInWithPopup(auth, new fa.GoogleAuthProvider());
}
export async function signInFacebook() {
  const { auth, fa } = await sdk();
  const provider = new fa.FacebookAuthProvider();
  provider.addScope('email');
  await fa.signInWithPopup(auth, provider);
}
export async function resetPassword(email) {
  const { auth, fa } = await sdk();
  await fa.sendPasswordResetEmail(auth, email.trim());
}
export async function idToken() {
  const { auth } = await sdk();
  if (!auth.currentUser) throw Object.assign(new Error('no-user'), { code: 'gx/no-user' });
  return auth.currentUser.getIdToken();
}
export async function signOutUser() {
  const { auth, fa } = await sdk();
  await fa.signOut(auth);
}
export async function deleteAccount() {
  const { auth, fa } = await sdk();
  if (!auth.currentUser) return;
  // Primero el registro en members (las reglas exigen la sesión de esa cuenta); si borrar la
  // cuenta falla, se vuelve a crear en el siguiente inicio de sesión.
  await forgetMember(auth.currentUser.uid).catch(() => {});
  try { sessionStorage.removeItem(`gx-member-${auth.currentUser.uid}`); } catch { /* nada */ }
  await fa.deleteUser(auth.currentUser);
}

// Registro de la cuenta en Firestore (members/{uid}) para que el panel de admin pueda
// contar y listar usuarios. Se escribe una vez por sesión del navegador.
async function recordMember(user) {
  const flag = `gx-member-${user.uid}`;
  try { if (sessionStorage.getItem(flag)) return; } catch { /* sin sessionStorage */ }
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  const ref = fs.doc(fs.getFirestore(app), 'members', user.uid);
  const pid = user.providerData?.[0]?.providerId;
  const provider = pid === 'google.com' ? 'google' : pid === 'facebook.com' ? 'facebook' : 'password';
  try {
    await fs.updateDoc(ref, { lastLogin: fs.serverTimestamp() });
  } catch {
    await fs.setDoc(ref, { email: (user.email || '').toLowerCase(), provider, createdAt: fs.serverTimestamp(), lastLogin: fs.serverTimestamp() });
  }
  try { sessionStorage.setItem(flag, '1'); } catch { /* nada */ }
}
async function forgetMember(uid) {
  const [app, fs] = await Promise.all([firebaseApp(), import('firebase/firestore/lite')]);
  await fs.deleteDoc(fs.doc(fs.getFirestore(app), 'members', uid));
}

// Código de error de Firebase → clave de texto en i18n (authErrors).
export function errorKey(error) {
  const code = error?.code || '';
  const map = {
    'auth/email-already-in-use': 'emailInUse',
    'auth/invalid-email': 'invalidEmail',
    'auth/weak-password': 'weakPassword',
    'auth/missing-password': 'weakPassword',
    'auth/invalid-credential': 'wrongCredentials',
    'auth/wrong-password': 'wrongCredentials',
    'auth/user-not-found': 'wrongCredentials',
    'auth/too-many-requests': 'tooMany',
    'auth/popup-closed-by-user': 'popupClosed',
    'auth/cancelled-popup-request': 'popupClosed',
    'auth/popup-blocked': 'popupBlocked',
    'auth/account-exists-with-different-credential': 'otherProvider',
    'auth/network-request-failed': 'network',
    'auth/requires-recent-login': 'recentLogin',
    'auth/operation-not-allowed': 'notEnabled',
    'auth/unauthorized-domain': 'notEnabled',
    'auth/configuration-not-found': 'notEnabled',
    'gx/not-configured': 'notEnabled',
  };
  return map[code] || 'generic';
}
