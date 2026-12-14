// Configuración web pública de Firebase (proyecto gatitasxxx-18-76d1d, cuenta murrieta.filipo).
// Estos valores NO son secretos: Firebase los publica en cualquier sitio web. La seguridad
// depende de los proveedores activados y de los dominios autorizados en la consola.
// Si `apiKey` o `appId` están vacíos, el registro se muestra como «muy pronto».
export const FIREBASE = {
  apiKey: 'AIzaSyDWZcN9csXHJiNM6lTEq13JZz6fy4MKmGI',
  authDomain: 'gatitasxxx-18-76d1d.firebaseapp.com',
  projectId: 'gatitasxxx-18-76d1d',
  storageBucket: 'gatitasxxx-18-76d1d.firebasestorage.app',
  messagingSenderId: '647554021639',
  appId: '1:647554021639:web:126b2033a8c845817eeda2',
};

// Google Analytics 4 (ID de medición G-XXXXXXX de Firebase › Configuración › Integraciones).
// Vacío = sin Analytics. Solo se carga si la persona acepta en el aviso de cookies.
export const ANALYTICS = {
  measurementId: 'G-LPQNWFN2T1',
};

export const AUTH = {
  // Botón «Continuar con Google» (actívalo también en Authentication › Sign-in method).
  google: true,
  // Botón «Continuar con Facebook»: actívalo solo cuando el proveedor Facebook esté
  // configurado en Authentication › Sign-in method (ID y secreto de la app de Meta).
  facebook: false,
  // Pedir cuenta de GatitasXXX para ver la sección «Videos».
  requireForVideos: true,
};

export const authConfigured = () => Boolean(FIREBASE.apiKey && FIREBASE.appId);
