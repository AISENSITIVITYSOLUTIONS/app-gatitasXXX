// Rutas del sitio en los dos idiomas. Español en la raíz y su gemelo en inglés bajo /en/.
// Las páginas legales se pueden leer sin pasar la puerta de edad
// (no contienen material para adultos) para que cualquiera revise las condiciones.
import { GUIDES, GUIDES_INDEX } from './content/guides.js';
import { PLANS_ENABLED } from './config/plans.js';

export const LANGS = ['es', 'en'];
export const HOME = { es: '/', en: '/en/' };

export const LEGAL_PAGES = [
  { key: 'terminos',
    es: { path: '/terminos/', label: 'Términos de uso', title: 'Términos de uso' },
    en: { path: '/en/terms/', label: 'Terms of use', title: 'Terms of use' } },
  { key: 'privacidad',
    es: { path: '/privacidad/', label: 'Privacidad y cookies', title: 'Aviso de privacidad y cookies' },
    en: { path: '/en/privacy/', label: 'Privacy & cookies', title: 'Privacy and cookie notice' } },
  { key: '2257',
    es: { path: '/2257/', label: 'Aviso 2257', title: 'Aviso 18 U.S.C. § 2257 y del contenido' },
    en: { path: '/en/2257/', label: '2257 statement', title: '18 U.S.C. § 2257 and content statement' } },
  { key: 'reportar',
    es: { path: '/reportar/', label: 'Reportar contenido · DMCA', title: 'Reportar contenido y DMCA' },
    en: { path: '/en/report/', label: 'Report content · DMCA', title: 'Report content and DMCA' } },
];

export function normalizePath(pathname = '/') {
  const clean = ('/' + String(pathname).replace(/^\/+|\/+$/g, '') + '/').replace(/^\/\/$/, '/');
  return clean;
}

export function langFromPath(pathname) {
  const path = normalizePath(pathname);
  return path === '/en/' || path.startsWith('/en/') ? 'en' : 'es';
}

// Página legal (en el idioma de la ruta) o null.
export function legalPageFor(pathname) {
  const path = normalizePath(pathname);
  for (const page of LEGAL_PAGES) {
    for (const lang of LANGS) {
      if (page[lang].path === path) return { key: page.key, lang, ...page[lang] };
    }
  }
  return null;
}

// Lista de páginas legales en un idioma: [{ key, path, label, title }].
export const legalPagesIn = (lang) => LEGAL_PAGES.map((p) => ({ key: p.key, ...p[lang] }));

// Guía (o índice de guías, key 'index') en el idioma de la ruta, o null.
export function guidePageFor(pathname) {
  const path = normalizePath(pathname);
  for (const lang of LANGS) if (GUIDES_INDEX[lang].path === path) return { key: 'index', lang, ...GUIDES_INDEX[lang] };
  for (const g of GUIDES) for (const lang of LANGS) if (g[lang].path === path) return { key: g.key, lang, ...g[lang] };
  return null;
}

export const guidesIn = (lang) => GUIDES.map((g) => ({ key: g.key, ...g[lang] }));

// Páginas de servicio: baja del boletín y panel de suscriptores. Sin puerta de edad,
// fuera del sitemap y con noindex.
export const UTILITY_PAGES = [
  { key: 'baja', es: { path: '/baja/', title: 'Darte de baja' }, en: { path: '/en/unsubscribe/', title: 'Unsubscribe' } },
  { key: 'panel', es: { path: '/panel/', title: 'Panel de admin' }, en: { path: '/en/panel/', title: 'Admin panel' } },
  // Venta de espacios a patrocinadores directos.
  { key: 'anunciate', es: { path: '/anunciate/', title: 'Anúnciate en GatitasXXX' }, en: { path: '/en/advertise/', title: 'Advertise on GatitasXXX' } },
  // Planes de pago (con puerta de edad; fuera del sitemap hasta que los cobros estén activos).
  ...(PLANS_ENABLED ? [{ key: 'planes', es: { path: '/planes/', title: 'Planes GatitasXXX Premium' }, en: { path: '/en/plans/', title: 'GatitasXXX Premium plans' } }] : []),
];
export const advertisePath = (lang) => (lang === 'en' ? '/en/advertise/' : '/anunciate/');
export const plansPath = (lang) => (lang === 'en' ? '/en/plans/' : '/planes/');
export function utilityPageFor(pathname) {
  const path = normalizePath(pathname);
  for (const p of UTILITY_PAGES) for (const lang of LANGS) if (p[lang].path === path) return { key: p.key, lang, ...p[lang] };
  return null;
}

// La misma página en el otro idioma (para el selector de idioma y hreflang).
export function translatePath(pathname, lang) {
  const legal = legalPageFor(pathname);
  if (legal) return LEGAL_PAGES.find((p) => p.key === legal.key)[lang].path;
  const guide = guidePageFor(pathname);
  if (guide) return guide.key === 'index' ? GUIDES_INDEX[lang].path : GUIDES.find((g) => g.key === guide.key)[lang].path;
  const util = utilityPageFor(pathname);
  if (util) return UTILITY_PAGES.find((p) => p.key === util.key)[lang].path;
  return HOME[lang];
}

// Todas las rutas que hay que generar al compilar.
export const GUIDE_PATHS = [...LANGS.map((l) => GUIDES_INDEX[l].path), ...GUIDES.flatMap((g) => LANGS.map((l) => g[l].path))];
export const ALL_PATHS = [...LANGS.map((l) => HOME[l]), ...LEGAL_PAGES.flatMap((p) => LANGS.map((l) => p[l].path)), ...GUIDE_PATHS];
// Lo que se prerenderiza: las rutas públicas (sitemap) más las de servicio.
export const UTILITY_PATHS = UTILITY_PAGES.flatMap((p) => LANGS.map((l) => p[l].path));
