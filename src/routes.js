// Rutas del sitio. Las páginas legales se pueden leer sin pasar la puerta de edad
// (no contienen material para adultos) para que cualquiera revise las condiciones.
export const LEGAL_PAGES = [
  { path: '/terminos/', key: 'terminos', label: 'Términos de uso', title: 'Términos de uso' },
  { path: '/privacidad/', key: 'privacidad', label: 'Privacidad y cookies', title: 'Aviso de privacidad y cookies' },
  { path: '/2257/', key: '2257', label: 'Aviso 2257', title: 'Aviso 18 U.S.C. § 2257 y del contenido' },
  { path: '/reportar/', key: 'reportar', label: 'Reportar contenido · DMCA', title: 'Reportar contenido y DMCA' },
];

export function normalizePath(pathname = '/') {
  const clean = ('/' + String(pathname).replace(/^\/+|\/+$/g, '') + '/').replace(/^\/\/$/, '/');
  return clean;
}

export function legalPageFor(pathname) {
  const path = normalizePath(pathname);
  return LEGAL_PAGES.find((page) => page.path === path) || null;
}
