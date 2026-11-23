// Generación de páginas estáticas por edición (SEO y vistas previas al compartir).
// Funciones puras: las usa scripts/prerender.mjs después de `vite build`.
import { editionOf, padEdition } from './discovery.js';

export const editionPath = (n) => `/edicion/${padEdition(n)}/`;

export function parseEditionPath(pathname, editions) {
  const match = /^\/edicion\/(\d{1,3})\/?$/.exec(pathname || '');
  if (!match) return null;
  const n = Number.parseInt(match[1], 10);
  return editions.some((e) => e.number === n) ? n : null;
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function homeMeta(site, items) {
  return {
    path: '/',
    title: `${site.name} — videos de gatos para todo público`,
    description: `${items.length} YouTube Shorts de gatos elegidos uno a uno. Cada viernes, diez nuevos: siempre hay algo nuevo por descubrir.`,
    image: '/og/gatitos.jpg',
    heading: 'Siempre hay algo nuevo por descubrir',
  };
}

export function editionMeta(site, edition, items, image) {
  const own = items.filter((item) => editionOf(item) === edition.number);
  const sample = own.slice(0, 3).map((item) => item.title).join(', ');
  return {
    path: editionPath(edition.number),
    title: `${edition.title} · ${site.name} — ${own.length} videos de gatos`,
    description: `${edition.intro} Incluye: ${sample}.`.slice(0, 300),
    image,
    heading: edition.title,
    intro: edition.intro,
    date: edition.date,
    items: own,
  };
}

function jsonLd(site, meta) {
  const data = {
    '@context': 'https://schema.org',
    '@type': meta.items ? 'CollectionPage' : 'WebSite',
    name: meta.title,
    description: meta.description,
    url: site.url + meta.path,
    inLanguage: 'es',
    ...(meta.date ? { datePublished: meta.date } : {}),
    ...(meta.items ? {
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: meta.items.length,
        itemListElement: meta.items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.title, url: item.sourceUrl })),
      },
    } : {}),
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// Sustituye los metadatos del index.html compilado y añade los propios de la página.
export function injectHead(html, site, meta) {
  const url = site.url + meta.path;
  const image = site.url + meta.image;
  const t = escapeHtml(meta.title);
  const d = escapeHtml(meta.description);
  const tags = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_MX" />`,
    `<meta property="og:site_name" content="${escapeHtml(site.name)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<script type="application/ld+json">${jsonLd(site, meta)}</script>`,
  ].join('\n    ');
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${d}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${d}" />`)
    .replace('</head>', `    ${tags}\n  </head>`);
}

// Contenido legible sin JavaScript (buscadores). React lo reemplaza al cargar.
export function staticBody(site, meta, items, editions) {
  const list = (meta.items || items).map((item) =>
    `<li><a href="${escapeHtml(item.sourceUrl)}">${escapeHtml(item.title)}</a>${item.author ? ` — ${escapeHtml(item.author)}` : ''}${item.description ? `. ${escapeHtml(item.description)}` : ''}</li>`).join('');
  const nav = editions.map((e) => `<a href="${editionPath(e.number)}">${escapeHtml(e.title)}</a>`).join(' · ');
  return `<main class="prerender"><h1>${escapeHtml(meta.heading)}</h1>`
    + `<p>${escapeHtml(meta.intro || meta.description)}</p>`
    + `<ol>${list}</ol><nav aria-label="Ediciones">Ediciones: ${nav}</nav></main>`;
}

export function sitemap(site, editions) {
  const urls = [{ loc: site.url + '/', lastmod: editions.at(-1)?.date }]
    .concat(editions.map((e) => ({ loc: site.url + editionPath(e.number), lastmod: e.date })));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')
    + '\n</urlset>\n';
}

export const robots = (site) => `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`;
