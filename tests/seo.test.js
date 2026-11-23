import test from 'node:test';
import assert from 'node:assert/strict';
import { editionMeta, editionPath, escapeHtml, injectHead, parseEditionPath, robots, sitemap, staticBody } from '../src/lib/seo.js';

const site = { name: 'Gatit@s', url: 'https://gatitos.test' };
const editions = [{ number: 1, date: '2026-10-16', title: 'Edición 01', intro: 'Primera.' }, { number: 2, date: '2026-10-23', title: 'Edición 02', intro: 'Segunda.' }];
const items = [
  { id: 'aaaaaaaaaaa', title: 'Gato <uno>', author: 'Canal "A"', sourceUrl: 'https://www.youtube.com/shorts/aaaaaaaaaaa' },
  { id: 'bbbbbbbbbbb', title: 'Gato dos', edition: 2, sourceUrl: 'https://www.youtube.com/shorts/bbbbbbbbbbb' },
];
const template = '<html><head><title>x</title><meta name="description" content="x" /><meta property="og:title" content="x" /><meta property="og:description" content="x" /></head><body><div id="root"></div></body></html>';

test('rutas de edición', () => {
  assert.equal(editionPath(2), '/edicion/02/');
  assert.equal(parseEditionPath('/edicion/02/', editions), 2);
  assert.equal(parseEditionPath('/edicion/2', editions), 2);
  assert.equal(parseEditionPath('/edicion/09/', editions), null);
  assert.equal(parseEditionPath('/otra/', editions), null);
});

test('metadatos de edición: solo sus videos, canónica e imagen absolutas, texto escapado', () => {
  const meta = editionMeta(site, editions[1], items, '/og/edicion-02.jpg');
  assert.deepEqual(meta.items.map((i) => i.id), ['bbbbbbbbbbb']);
  const html = injectHead(template, site, meta);
  assert.match(html, /<title>Edición 02 · Gatit@s — 1 videos de gatos<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/gatitos.test\/edicion\/02\/" \/>/);
  assert.match(html, /og:image" content="https:\/\/gatitos.test\/og\/edicion-02.jpg"/);
  assert.match(html, /application\/ld\+json/);
  const body = staticBody(site, editionMeta(site, editions[0], items, '/og/x.jpg'), items, editions);
  assert.ok(body.includes('Gato &lt;uno&gt;') && body.includes('Canal &quot;A&quot;'));
  assert.ok(!body.includes('<uno>'));
  assert.equal(escapeHtml(`<a href='x'>&`), '&lt;a href=&#39;x&#39;&gt;&amp;');
});

test('sitemap y robots', () => {
  const xml = sitemap(site, editions);
  assert.ok(xml.includes('<loc>https://gatitos.test/edicion/01/</loc><lastmod>2026-10-16</lastmod>'));
  assert.ok(xml.includes('<loc>https://gatitos.test/</loc><lastmod>2026-10-23</lastmod>'));
  assert.ok(robots(site).includes('Sitemap: https://gatitos.test/sitemap.xml'));
});
