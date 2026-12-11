// Cuentas de GatitasXXX con Firebase Authentication (correo y contraseña, o Google).
// El SDK se carga bajo demanda en el navegador para que la portada siga siendo ligera.
import { useEffect, useState } from 'react';
import { authConfigured } from '../config/firebase.js';
import { firebaseApp } from './firebaseApp.js';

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
export async function resetPassword(email) {
  const { auth, fa } = await sdk();
  await fa.sendPasswordResetEmail(auth, email.trim());
}
export async function signOutUser() {
  const { auth, fa } = await sdk();
  await fa.signOut(auth);
}
export async function deleteAccount() {
  const { auth, fa } = await sdk();
  if (auth.currentUser) await fa.deleteUser(auth.currentUser);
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
    'auth/network-request-failed': 'network',
    'auth/requires-recent-login': 'recentLogin',
    'auth/operation-not-allowed': 'notEnabled',
    'auth/unauthorized-domain': 'notEnabled',
    'auth/configuration-not-found': 'notEnabled',
    'gx/not-configured': 'notEnabled',
  };
  return map[code] || 'generic';
}
