// Se ejecuta después de `vite build` y `vite build --ssr`: genera el HTML de cada ruta
// (la portada sale con la puerta de edad), las zonas aisladas de código de afiliado,
// sitemap.xml y robots.txt dentro de dist/.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, '.ssr');
const { render, AFFILIATES, VIDEO_SITES, ALL_PATHS, UTILITY_PATHS, langFromPath, legalPageFor, guidePageFor, utilityPageFor, translatePath, langsFor, UI, SITE, RTA_LABEL, GUIDES_UPDATED } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
const { SHARES } = await import(pathToFileURL(join(root, 'scripts', 'shares.mjs')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(path) {
  const lang = langFromPath(path);
  const ui = UI[lang];
  const legal = legalPageFor(path);
  const guide = guidePageFor(path);
  const util = utilityPageFor(path);
  const named = legal || guide || util;
  // `seo` es un título corto para buscadores (Bing avisa si pasa de ~70 caracteres); el h1 conserva el largo.
  const title = named ? `${named.seo || named.title} · ${SITE.name}` : `${SITE.tagline} · ${SITE.name} (18+)`;
  // Al compartir la portada, el título es solo la frase del sitio.
  const shareTitle = named ? title : SITE.tagline;
  const description = legal ? ui.meta.legalDesc(legal.title, SITE.name) : guide ? guide.description : ui.meta.homeDesc;
  const url = SITE.url + path;
  // Sube `v` al cambiar og.png: las redes guardan la imagen anterior.
  const image = `${SITE.url}/og.png?v=2`;
  // Datos estructurados (schema.org) para que Google entienda qué es cada página.
  const ld = guide && guide.key !== 'index'
    ? { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description, inLanguage: ui.htmlLang, url, image,
        datePublished: GUIDES_UPDATED, dateModified: GUIDES_UPDATED, isFamilyFriendly: false,
        author: { '@type': 'Organization', name: SITE.name, url: SITE.url + '/' }, publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url + '/' } }
    : { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url + translatePath('/', lang), inLanguage: ui.htmlLang, description, isFamilyFriendly: false };
  // Preguntas frecuentes visibles en la guía → FAQPage, para que salgan en los resultados de búsqueda.
  const faq = guide?.faq ? { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: ui.htmlLang,
    mainEntity: guide.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null;
  const head = [
    `<title>${esc(title)}</title>`,
    ...(util ? ['<meta name="robots" content="noindex, nofollow" />'] : []),
    ...(util?.key === 'panel' ? ['<link rel="manifest" href="/panel/manifest.webmanifest" />', '<link rel="apple-touch-icon" href="/panel/apple-touch-icon.png" />',
      '<meta name="apple-mobile-web-app-capable" content="yes" />', '<meta name="mobile-web-app-capable" content="yes" />', '<meta name="apple-mobile-web-app-title" content="GX Admin" />'] : []),
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...langsFor(path).map((l) => `<link rel="alternate" hreflang="${UI[l].htmlLang}" href="${SITE.url}${translatePath(path, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE.url}${translatePath(path, 'es')}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${ui.locale}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:title" content="${esc(shareTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(shareTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...[ld, faq].filter(Boolean).map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  const html = template
    .replace('<html lang="es">', `<html lang="${ui.htmlLang}">`)
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace(/<title>[^<]*<\/title>/, head)
    .replace('<div id="root"></div>', `<div id="root">${render(path)}</div>`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, () => `<noscript><p style="padding:24px;color:#f4ede3;font-family:sans-serif">${esc(ui.noscript)}</p></noscript>`);
  const file = join(dist, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log('página:', path);
}

for (const p of [...ALL_PATHS, ...UTILITY_PATHS]) page(p);

// Zonas aisladas: el código pegado en adCode se sirve en su propia página, con su propia CSP
// (firebase.json) y dentro de un iframe con sandbox sin allow-same-origin.
for (const slot of [...AFFILIATES, ...VIDEO_SITES]) {
  if (!slot.adCode?.trim()) continue;
  const file = join(dist, 'zonas', `${slot.id}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="rating" content="${RTA_LABEL}"><style>html,body{margin:0;background:#0c0a0b;color:#f4ede3;font-family:system-ui,sans-serif;display:flex;justify-content:center}</style></head><body>\n${slot.adCode}\n</body></html>`);
  console.log('zona:', `/zonas/${slot.id}.html`);
}

// Páginas para compartir (/s/<slug>/): solo etiquetas para la vista previa y salto inmediato al destino.
for (const s of SHARES) {
  const to = SITE.url + s.to;
  const img = `${SITE.url}/s/${s.slug}.jpg`;
  const desc = UI.es.meta.homeDesc;
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(s.title)} · ${esc(SITE.name)} (18+)</title><meta name="robots" content="noindex, follow"><meta name="rating" content="${RTA_LABEL}">
<link rel="canonical" href="${SITE.url}/s/${s.slug}/"><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(s.title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE.url}/s/${s.slug}/">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(s.title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<script>location.replace(${JSON.stringify(s.to)} + location.search + location.hash)</script>
<style>body{margin:0;background:#0c0a0b;color:#f4ede3;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}a{color:#f06292}</style>
</head><body><p><a href="${esc(s.to)}">Entrar a ${esc(SITE.name)} (solo mayores de 18)</a></p></body></html>\n`;
  const file = join(dist, 's', s.slug, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log('compartir:', `/s/${s.slug}/`);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${ALL_PATHS.map((p) => `  <url><loc>${SITE.url}${p}</loc>${langsFor(p).map((l) => `<xhtml:link rel="alternate" hreflang="${UI[l].htmlLang}" href="${SITE.url}${translatePath(p, l)}"/>`).join('')}<lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /zonas/\nDisallow: /panel/\nDisallow: /en/panel/\nSitemap: ${SITE.url}/sitemap.xml\n`);
rmSync(ssrDir, { recursive: true, force: true });
console.log('sitemap.xml y robots.txt listos');
