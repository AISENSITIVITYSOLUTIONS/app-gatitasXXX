// Una sola app de Firebase para cuentas (auth.js) y suscripciones (subscribe.js).
import { FIREBASE } from '../config/firebase.js';

let appPromise = null;
export function firebaseApp() {
  if (!appPromise) {
    appPromise = import('firebase/app')
      .then((m) => (m.getApps().length ? m.getApp() : m.initializeApp(FIREBASE)))
      .catch((error) => { appPromise = null; throw error; });
  }
  return appPromise;
}
