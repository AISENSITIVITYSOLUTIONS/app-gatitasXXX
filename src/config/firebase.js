// Configuración web pública de Firebase (proyecto gatitasxxx-18-76d1d, cuenta murrieta.filipo).
// Estos valores NO son secretos: Firebase los publica en cualquier sitio web. La seguridad
// depende de los proveedores activados y de los dominios autorizados en la consola.
// Si `apiKey` o `appId` están vacíos, el registro se muestra como «muy pronto».
export const FIREBASE = {
  apiKey: '',
  authDomain: 'gatitasxxx-18-76d1d.firebaseapp.com',
  projectId: 'gatitasxxx-18-76d1d',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

export const AUTH = {
  // Botón «Continuar con Google» (actívalo también en Authentication › Sign-in method).
  google: true,
  // Pedir cuenta de GatitasXXX para ver la sección «Videos».
  requireForVideos: true,
};

export const authConfigured = () => Boolean(FIREBASE.apiKey && FIREBASE.appId);
