// Se ejecuta después de `vite build`: genera una página estática por edición,
// metadatos para la portada, sitemap.xml y robots.txt dentro de dist/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/config/site.js';
import { CATALOG } from '../src/data/catalog.js';
import { EDITIONS } from '../src/data/editions.js';
import { isPublishedItem } from '../src/lib/video.js';
import { sortByEdition, padEdition } from '../src/lib/discovery.js';
import { editionMeta, homeMeta, injectHead, robots, sitemap, staticBody } from '../src/lib/seo.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const items = sortByEdition(CATALOG.filter(isPublishedItem));
const editions = [...EDITIONS].sort((a, b) => a.number - b.number);

function write(meta) {
  const html = injectHead(template, SITE, meta)
    .replace('<div id="root"></div>', `<div id="root">${staticBody(SITE, meta, items, editions)}</div>`);
  const file = join(dist, meta.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log('página:', meta.path);
}

write(homeMeta(SITE, items));
for (const edition of editions) {
  const image = `/og/edicion-${padEdition(edition.number)}.jpg`;
  const hasImage = existsSync(join(root, 'public', image));
  if (!hasImage) console.warn(`aviso: falta public${image}; se usa la imagen general.`);
  write(editionMeta(SITE, edition, items, hasImage ? image : '/og/gatitos.jpg'));
}
writeFileSync(join(dist, 'sitemap.xml'), sitemap(SITE, editions));
writeFileSync(join(dist, 'robots.txt'), robots(SITE));
console.log('sitemap.xml y robots.txt listos');
