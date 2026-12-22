// Rutas del sitio. Español en la raíz; inglés bajo /en/, chino bajo /zh/, hindi bajo /hi/ y francés bajo /fr/.
// Las páginas legales se pueden leer sin pasar la puerta de edad
// (no contienen material para adultos) para que cualquiera revise las condiciones.
import { GUIDES, GUIDES_INDEX } from './content/guides.js';
import { PLANS_ENABLED } from './config/plans.js';
import { LOCALES } from './locales/index.js';

export const LANGS = ['es', 'en', 'zh', 'hi', 'fr'];
export const HOME = { es: '/', en: '/en/', zh: '/zh/', hi: '/hi/', fr: '/fr/' };
// Los idiomas de src/locales/ usan la misma dirección que el inglés: /en/terms/ → /zh/terms/.
const localPath = (en, lang) => en.path.replace(/^\/en\//, `/${lang}/`);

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

for (const [lang, l] of Object.entries(LOCALES)) for (const p of LEGAL_PAGES) p[lang] = { path: localPath(p.en, lang), ...l.legal[p.key] };

export function normalizePath(pathname = '/') {
  const clean = ('/' + String(pathname).replace(/^\/+|\/+$/g, '') + '/').replace(/^\/\/$/, '/');
  return clean;
}

export function langFromPath(pathname) {
  const path = normalizePath(pathname);
  return LANGS.find((l) => l !== 'es' && path.startsWith(HOME[l])) || 'es';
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
  for (const g of GUIDES) for (const lang of LANGS) if (g[lang]?.path === path) return { key: g.key, lang, ...g[lang] };
  return null;
}

export const guidesIn = (lang) => GUIDES.filter((g) => g[lang]).map((g) => ({ key: g.key, ...g[lang] }));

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
// El panel (solo admin) y los planes (se pagan en México) quedan en español e inglés.
for (const [lang, l] of Object.entries(LOCALES)) for (const p of UTILITY_PAGES) if (l.utility[p.key]) p[lang] = { path: localPath(p.en, lang), ...l.utility[p.key] };

const utilityPath = (key, lang) => { const p = UTILITY_PAGES.find((x) => x.key === key); return p?.[lang]?.path || ''; };
export const advertisePath = (lang) => utilityPath('anunciate', lang);
// Vacío en los idiomas donde no se venden planes.
export const plansPath = (lang) => utilityPath('planes', lang);
export function utilityPageFor(pathname) {
  const path = normalizePath(pathname);
  for (const p of UTILITY_PAGES) for (const lang of LANGS) if (p[lang]?.path === path) return { key: p.key, lang, ...p[lang] };
  return null;
}

// Idiomas en los que existe una página.
export function langsFor(pathname) {
  const guide = guidePageFor(pathname);
  const util = utilityPageFor(pathname);
  const page = guide && guide.key !== 'index' ? GUIDES.find((g) => g.key === guide.key) : util ? UTILITY_PAGES.find((p) => p.key === util.key) : null;
  return page ? LANGS.filter((l) => page[l]) : LANGS;
}

// La misma página en otro idioma (para el selector de idioma y hreflang). Si no está traducida,
// lleva al índice de guías o a la portada de ese idioma.
export function translatePath(pathname, lang) {
  const legal = legalPageFor(pathname);
  if (legal) return LEGAL_PAGES.find((p) => p.key === legal.key)[lang].path;
  const guide = guidePageFor(pathname);
  if (guide) return guide.key === 'index' ? GUIDES_INDEX[lang].path : (GUIDES.find((g) => g.key === guide.key)[lang] || GUIDES_INDEX[lang]).path;
  const util = utilityPageFor(pathname);
  if (util) return UTILITY_PAGES.find((p) => p.key === util.key)[lang]?.path || HOME[lang];
  return HOME[lang];
}

// Todas las rutas que hay que generar al compilar.
export const GUIDE_PATHS = [...LANGS.map((l) => GUIDES_INDEX[l].path), ...GUIDES.flatMap((g) => LANGS.filter((l) => g[l]).map((l) => g[l].path))];
export const ALL_PATHS = [...LANGS.map((l) => HOME[l]), ...LEGAL_PAGES.flatMap((p) => LANGS.map((l) => p[l].path)), ...GUIDE_PATHS];
// Lo que se prerenderiza: las rutas públicas (sitemap) más las de servicio.
export const UTILITY_PATHS = UTILITY_PAGES.flatMap((p) => LANGS.filter((l) => p[l]).map((l) => p[l].path));
