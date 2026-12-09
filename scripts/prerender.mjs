// Se ejecuta después de `vite build` y `vite build --ssr`: genera el HTML de cada ruta
// (la portada sale con la puerta de edad), las zonas aisladas de código de afiliado,
// sitemap.xml y robots.txt dentro de dist/.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, '.ssr');
const { render, AFFILIATES, VIDEO_SITES, ALL_PATHS, LANGS, langFromPath, legalPageFor, translatePath, UI, SITE, RTA_LABEL } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(path) {
  const lang = langFromPath(path);
  const ui = UI[lang];
  const legal = legalPageFor(path);
  const title = legal ? `${legal.title} · ${SITE.name}` : ui.meta.homeTitle(SITE.name);
  const description = legal ? ui.meta.legalDesc(legal.title, SITE.name) : ui.meta.homeDesc;
  const url = SITE.url + path;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE.url}${translatePath(path, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE.url}${translatePath(path, 'es')}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${ui.locale}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
  ].join('\n    ');
  const html = template
    .replace('<html lang="es">', `<html lang="${ui.htmlLang}">`)
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace(/<title>[^<]*<\/title>/, head)
    .replace('<div id="root"></div>', `<div id="root">${render(path)}</div>`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, lang === 'en'
      ? '<noscript><p style="padding:24px;color:#f4ede3;font-family:sans-serif">For adults 18 and over only. Turn on JavaScript to confirm your age and enter.</p></noscript>'
      : (m) => m);
  const file = join(dist, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log('página:', path);
}

for (const p of ALL_PATHS) page(p);

// Zonas aisladas: el código pegado en adCode se sirve en su propia página, con su propia CSP
// (firebase.json) y dentro de un iframe con sandbox sin allow-same-origin.
for (const slot of [...AFFILIATES, ...VIDEO_SITES]) {
  if (!slot.adCode?.trim()) continue;
  const file = join(dist, 'zonas', `${slot.id}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="rating" content="${RTA_LABEL}"><style>html,body{margin:0;background:#0c0a0b;color:#f4ede3;font-family:system-ui,sans-serif;display:flex;justify-content:center}</style></head><body>\n${slot.adCode}\n</body></html>`);
  console.log('zona:', `/zonas/${slot.id}.html`);
}

writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ALL_PATHS.map((p) => `  <url><loc>${SITE.url}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /zonas/\nSitemap: ${SITE.url}/sitemap.xml\n`);
rmSync(ssrDir, { recursive: true, force: true });
console.log('sitemap.xml y robots.txt listos');
