// Espacios de afiliado. Pega aquí lo que te den los paneles de cada programa y
// vuelve a compilar (npm run build) y desplegar. Un espacio vacío muestra «Muy pronto».
// Los textos visibles van aquí en `es` (español) y `en` (inglés); chino e hindi, en src/locales/.
// Lo que no esté traducido ahí sale en inglés.
//
// Cada programa admite tres formas, de la más simple a la más completa (usa una):
//   link      Enlace de afiliado (https://...). Se muestra como botón.
//   widgetUrl Dirección (src) de un widget o banner en iframe que da el programa.
//   adCode    Código HTML completo (<script>, <ins>, <iframe>...) cuando el programa
//             solo da código. Se publica aislado en /zonas/<programa>.html y se
//             muestra dentro de un iframe con sandbox, sin acceso al resto del sitio.
// `link` puede convivir con widgetUrl o adCode: el botón aparece debajo del widget.
//
// Solo usa material de las herramientas oficiales de cada programa (enlaces, widgets,
// zonas). No copies videos, miniaturas ni enlaces de otros sitios.
import { LOCALES } from '../locales/index.js';

export const AFFILIATES = [
  {
    id: 'tubeprofit',
    anchor: 'videos',
    program: 'TubeProfit',
    network: 'TubeProfit',
    es: {
      eyebrow: '01 — Videos',
      nav: 'Videos',
      title: ['Lo más', 'nuevo.'],
      description: 'Videos nuevos de seis sitios. Pasa el cursor para ver el avance y toca para verlo completo.',
      cta: 'Ver videos',
    },
    en: {
      eyebrow: '01 — Videos',
      nav: 'Videos',
      title: ['Just', 'added.'],
      description: 'New videos from six sites. Hover to preview, tap to watch the full video.',
      cta: 'Watch videos',
    },
    // Muestra las etiquetas de VIDEO_SITES en esta sección.
    offers: 'videos',
    signup: 'https://www.tubeprofit.com/',
    link: '',
    widgetUrl: '',
    adCode: '',
    height: 300,
  },
  {
    id: 'stripcash',
    anchor: 'en-vivo',
    program: 'Stripcash',
    network: 'Stripchat',
    es: {
      eyebrow: '02 — En vivo',
      nav: 'En vivo',
      title: ['Cámaras', 'en vivo.'],
      description: 'Modelos adultas transmitiendo ahora mismo en los sitios de cámaras más grandes. Mirar es gratis.',
      cta: 'Ver cámaras en vivo',
    },
    en: {
      eyebrow: '02 — Live',
      nav: 'Live',
      title: ['Live', 'cams.'],
      description: 'Adult models streaming right now on the biggest cam sites. Watching is free.',
      cta: 'Watch live cams',
    },
    // Sección de modelos en vivo: el widget Universal con botones de categoría (LIVE_TAGS).
    offers: 'cams',
    signup: 'https://stripcash.com/',
    link: 'https://go.septaent.com?userId=63638e0c32037af8f4282e988b476d58fad09a8243daf3bcd24426452fdf2540',
    // Widget oficial «Universal» de Stripcash (Ad Creatives Builder): modelos en vivo.
    widgetUrl: 'https://creative.septaent.com/widgets/v4/Universal?userId=63638e0c32037af8f4282e988b476d58fad09a8243daf3bcd24426452fdf2540&tag=girls',
    adCode: '',
    height: 560,
  },
  {
    id: 'crakrevenue',
    anchor: 'ofertas',
    program: 'CrakRevenue',
    network: 'CrakRevenue',
    es: {
      eyebrow: '03 — Más para adultos',
      nav: 'Más para adultos',
      title: ['Citas, cámaras', 'y más.'],
      description: 'Los sitios para adultos que recomendamos: cámaras, citas, juegos y más. Toca una etiqueta para abrirlo.',
      cta: 'Descubrir ofertas',
    },
    en: {
      eyebrow: '03 — More for adults',
      nav: 'More for adults',
      title: ['Dating, cams', '& more.'],
      description: 'The adult sites we recommend: cams, dating, games and more. Tap a tile to open it.',
      cta: 'Discover offers',
    },
    // Muestra las 10 etiquetas de OFFERS en esta sección.
    offers: 'offers',
    signup: 'https://www.crakrevenue.com/',
    link: '',
    widgetUrl: '',
    adCode: '',
    height: 300,
  },
];

// Categorías de la sección «En vivo». `tag` es la categoría de Stripchat que usan el widget
// Universal (parámetro tag) y el enlace de afiliado /api/goToTheTag del Links Builder de Stripcash.
// Nunca agregues categorías de edad joven (Teen 18+, Young 22+).
export const LIVE_TAGS = [
  { tag: 'girls', es: 'Todas', en: 'All' },
  { tag: 'girls/latin', es: 'Latinas', en: 'Latinas' },
  { tag: 'girls/milfs', es: 'MILF', en: 'MILF' },
  { tag: 'girls/big-tits', es: 'Pechos grandes', en: 'Big tits' },
  { tag: 'girls/big-ass', es: 'Traseros', en: 'Big ass' },
  { tag: 'girls/curvy', es: 'Curvy', en: 'Curvy' },
  { tag: 'girls/mature', es: 'Maduras', en: 'Mature' },
  { tag: 'girls/asian', es: 'Asiáticas', en: 'Asian' },
  { tag: 'girls/ebony', es: 'Ébano', en: 'Ebony' },
];

// Direcciones del widget y del enlace de afiliado para una categoría.
export function liveUrls(slot, tag) {
  const out = { frame: '', link: '' };
  try {
    const w = new URL(slot.widgetUrl);
    w.searchParams.set('tag', tag);
    out.frame = w.toString();
    const userId = w.searchParams.get('userId');
    if (userId) out.link = `https://go.septaent.com/api/goToTheTag?tag=${encodeURIComponent(tag)}&userId=${userId}`;
  } catch { /* sin widget */ }
  return out;
}

// Textos del espacio en un idioma.
export const slotText = (slot, lang = 'es') => slot[lang] || LOCALES[lang]?.slots[slot.id] || (LOCALES[lang] && slot.en) || slot.es;
// Nombre de una categoría de LIVE_TAGS en un idioma.
export const tagText = (x, lang = 'es') => x[lang] || LOCALES[lang]?.tags[x.tag] || (LOCALES[lang] && x.en) || x.es;

// ---------------------------------------------------------------------------
// Las 10 etiquetas de la sección «Más para adultos».
//   link      Tu enlace de afiliado para esa oferta (https://...). Sin enlace ni
//             loginUrl, la etiqueta se ve pero dice «Pronto» y no se puede abrir.
//   image     Opcional: dirección https de un banner o logotipo OFICIAL sacado de las
//             herramientas promocionales del programa (Promo Tools / Banners). Sin
//             imagen se muestra la portada propia de `public/portadas/<id>.webp`.
//   ownCover  `false` si la oferta prohíbe imágenes propias y no da banner: se ve solo el ícono.
//   loginUrl  Página pública del sitio. Mientras no haya `link`, la etiqueta y el menú
//             «Iniciar sesión» abren esta página (no paga comisión). Con `link`, se usa
//             siempre el enlace de afiliado.
//   program   Programa de afiliados donde se consigue el enlace (ver docs/afiliados.md).
// Nunca uses imágenes copiadas de otros sitios ni palabras que sugieran menores.
// Enlaces de CrakRevenue: cuenta 430240, sin el parámetro `po` (abre ventanas emergentes).
export const OFFERS = [
  { id: 'stripchat', name: 'Stripchat', program: 'Stripcash', kind: 'cams', loginUrl: 'https://stripchat.com/',
    es: { tag: 'Cámaras en vivo', line: 'Miles de shows ahora' }, en: { tag: 'Live cams', line: 'Thousands of shows now' },
    link: 'https://go.septaent.com?userId=63638e0c32037af8f4282e988b476d58fad09a8243daf3bcd24426452fdf2540', image: '' },
  { id: 'jerkmate', name: 'Jerkmate', program: 'CrakRevenue', kind: 'cams', loginUrl: 'https://jerkmate.com/',
    es: { tag: 'Cámaras', line: 'Sitio de cámaras premium' }, en: { tag: 'Cams', line: 'Premium cam site' },
    // Regla de la oferta: nada de imágenes ni textos propios sin aprobación. Banner oficial (Ad Tools) y
    // texto tomado de la descripción oficial («Premium cam site»).
    link: 'https://t.ajrkmx7.com/430240/6224/0?aff_sub5=SF_006OG000004lmDN', image: 'https://www.imglnky.com/6224/DESIGN-19806_Neon_300100_6.gif' },
  { id: 'chaturbate', name: 'Chaturbate', program: 'Chaturbate Affiliates', kind: 'cams', loginUrl: 'https://chaturbate.com/',
    es: { tag: 'Cámaras gratis', line: 'Salas abiertas sin pagar' }, en: { tag: 'Free cams', line: 'Open rooms, no payment' },
    // tour=grq0 es la portada (revshare). El enlace de «mi sala» (tour=LQps&room=...) lleva a una sala vacía.
    link: 'https://chaturbate.com/in/?tour=grq0&campaign=OpGlq&track=default', image: '' },
  { id: 'bongacams', name: 'BongaCams', program: 'CrakRevenue (BongaCams)', kind: 'cams', loginUrl: 'https://bongacams.com/',
    es: { tag: 'Cámaras', line: 'Modelos de todo el mundo' }, en: { tag: 'Cams', line: 'Models from everywhere' },
    // «No Third-Party Creatives» y la oferta no trae banners: se muestra el ícono, sin portada propia.
    link: 'https://t.camsk5.com/430240/7683/0?aff_sub5=SF_006OG000004lmDN', image: '', ownCover: false },
  { id: 'camsoda', name: 'CamSoda', program: 'CamSoda Affiliates', kind: 'cams', loginUrl: 'https://www.camsoda.com/',
    es: { tag: 'Shows en vivo', line: 'Shows y juegos en directo' }, en: { tag: 'Live shows', line: 'Shows and live games' },
    link: '', image: '' },
  { id: 'flirt4free', name: 'Flirt4Free', program: 'CrakRevenue (Flirt4Free)', kind: 'cams', loginUrl: 'https://www.flirt4free.com/',
    es: { tag: 'Shows privados', line: 'Cámaras en HD' }, en: { tag: 'Private shows', line: 'HD cams' },
    link: 'https://t.camsk5.com/430240/6177?aff_sub5=SF_006OG000004lmDN', image: '' },
  { id: 'citas', name: 'Citas', program: 'CrakRevenue (Dating Smartlink)', kind: 'dating',
    es: { name: 'Citas', tag: 'Citas adultas', line: 'Conoce gente cerca de ti' }, en: { name: 'Dating', tag: 'Adult dating', line: 'Meet people near you' },
    link: 'https://t.datsk9.com/430240/9986/0?target=listing&aff_sub5=SF_006OG000004lmDN', image: '' },
  { id: 'ia', name: 'Compañía IA', program: 'CrakRevenue (AI)', kind: 'ai',
    es: { name: 'Compañía IA', tag: 'Chat con IA', line: 'Personajes virtuales +18' }, en: { name: 'AI companion', tag: 'AI chat', line: '18+ virtual characters' },
    // Oferta: Girlfriend GPT (acepta 245 países).
    link: 'https://t.vlmai-5.com/430240/7477?aff_sub5=SF_006OG000004lmDN', image: '' },
  { id: 'juegos', name: 'Juegos', program: 'CrakRevenue (Games)', kind: 'games',
    es: { name: 'Juegos', tag: 'Juegos para adultos', line: 'Gratis en el navegador' }, en: { name: 'Games', tag: 'Adult games', line: 'Free in your browser' },
    // Oferta: Pornstar Harem, con actrices reales. No usar juegos hentai.
    link: 'https://t.mbagm.link/430240/8403/0?aff_sub5=SF_006OG000004lmDN', image: '' },
  { id: 'videos-hd', name: 'Videos HD', program: 'TubeProfit', kind: 'videos',
    es: { name: 'Videos HD', tag: 'Videos', line: 'Videos completos en HD' }, en: { name: 'HD videos', tag: 'Videos', line: 'Full-length HD videos' },
    link: '', image: '' },
];

// Sitios de videos de la red TubeProfit (sección «Videos»). Mismos campos que OFFERS, más:
//   widgetUrl  Dirección (src) del widget de videos de ese sitio que da TubeProfit.
//   adCode     O el código completo del widget (<script>...), que se aísla en /zonas/<id>.html.
// Los videos solo se ven con sesión iniciada (ver config/firebase.js). Sin widget, el
// reproductor dice «Muy pronto» y ofrece abrir el sitio con `link` o `loginUrl`.
export const VIDEO_SITES = [
  { id: 'winporn', name: 'Winporn', program: 'TubeProfit', kind: 'videos', loginUrl: 'https://www.winporn.com/',
    es: { tag: 'Videos gratis', line: 'Miles de videos para adultos' }, en: { tag: 'Free videos', line: 'Thousands of adult videos' },
    link: '', image: '', widgetUrl: '', adCode: '' },
  { id: 'hd21', name: 'HD21', program: 'TubeProfit', kind: 'videos', loginUrl: 'https://www.hd21.com/',
    es: { tag: 'Videos en HD', line: 'Alta definición, sin pagar' }, en: { tag: 'HD videos', line: 'High definition, free' },
    link: '', image: '', widgetUrl: '', adCode: '' },
  { id: 'yeptube', name: 'YepTube', program: 'TubeProfit', kind: 'videos', loginUrl: 'https://www.yeptube.com/',
    es: { tag: 'Videos amateur', line: 'Videos subidos por adultos' }, en: { tag: 'Amateur videos', line: 'Videos uploaded by adults' },
    link: '', image: '', widgetUrl: '', adCode: '' },
  { id: 'proporn', name: 'ProPorn', program: 'TubeProfit', kind: 'videos', loginUrl: 'https://www.proporn.com/',
    es: { tag: 'Videos de estudio', line: 'Producciones profesionales en HD' }, en: { tag: 'Studio videos', line: 'Professional HD productions' },
    link: '', image: '', widgetUrl: '', adCode: '' },
  { id: 'vivatube', name: 'VivaTube', program: 'TubeProfit', kind: 'videos', loginUrl: 'https://www.vivatube.com/',
    es: { tag: 'De todo', line: 'Videos variados cada día' }, en: { tag: 'A bit of everything', line: 'Fresh videos every day' },
    link: '', image: '', widgetUrl: '', adCode: '' },
  { id: 'tubeon', name: 'TubeOn', program: 'TubeProfit', kind: 'videos', loginUrl: 'https://www.tubeon.com/',
    es: { tag: 'Lo más nuevo', line: 'Videos recién subidos' }, en: { tag: 'Newest', line: 'Just-uploaded videos' },
    link: '', image: '', widgetUrl: '', adCode: '' },
];

// Portadas 3D de diseño propio (sin personas, logotipos ni material de terceros), 800 × 400.
const COVERS = new Set(OFFERS.map((o) => o.id));

const isHttps = (value) => {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};

// Normaliza un espacio: descarta valores que no sean https y dice qué se mostrará.
export function slotMode(slot) {
  const link = isHttps(slot.link) ? slot.link : '';
  const frame = isHttps(slot.widgetUrl) ? slot.widgetUrl : (slot.adCode?.trim() ? `/zonas/${slot.id}.html` : '');
  return { link, frame, sandboxed: !isHttps(slot.widgetUrl) && !!frame, empty: !link && !frame };
}

// Etiqueta lista para mostrar: textos del idioma, enlace válido e imagen válida.
export function offerView(offer, lang = 'es') {
  const t = { ...offer.es, ...(LOCALES[lang] ? { ...offer.en, ...LOCALES[lang].offers[offer.id] } : {}), ...(offer[lang] || {}) };
  return {
    id: offer.id, kind: offer.kind,
    name: t.name || offer.name, tag: t.tag, line: t.line,
    href: isHttps(offer.link) ? offer.link : (isHttps(offer.loginUrl) ? offer.loginUrl : ''),
    affiliate: isHttps(offer.link),
    official: isHttps(offer.image),
    image: isHttps(offer.image) ? offer.image : (COVERS.has(offer.id) && offer.ownCover !== false ? `/portadas/${offer.id}.webp` : ''),
  };
}
