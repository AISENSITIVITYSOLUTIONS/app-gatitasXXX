import test from 'node:test';
import assert from 'node:assert/strict';
import { getSafeEmbedUrl, getSafeThumbnailUrl, isPublishedItem } from '../src/lib/video.js';
import { CATALOG } from '../src/data/catalog.js';

const providers = {
  technical: {
    allowedHosts: ['player.example.test'],
    embedPathPattern: '^/embed/[a-zA-Z0-9_-]+$',
    allowedQueryParams: ['autoplay', 'lang'],
  },
};

test('el catálogo publica sesenta videos de YouTube únicos con URLs válidas', () => {
  assert.equal(CATALOG.length, 60);
  assert.equal(new Set(CATALOG.map(item => item.id)).size, 60, 'ids duplicados');
  for (const item of CATALOG) {
    assert.equal(isPublishedItem(item), true, item.id);
    assert.ok(item.title && item.category && item.author, 'título, categoría y canal: ' + item.id);
  }
  assert.equal(getSafeEmbedUrl('https://www.youtube.com/embed/gB1zA8PoIX8', 'youtube'), null);
  assert.equal(getSafeEmbedUrl('https://www.youtube-nocookie.com/embed/gB1zA8PoIX8?autoplay=1', 'youtube'), null);
  assert.equal(getSafeEmbedUrl('https://player.example.test/embed/abc', 'technical'), null);
  assert.equal(isPublishedItem({ id: 'x', title: 'x', status: 'published', provider: 'unknown', embedUrl: 'https://example.test/embed/x' }), false);
});

test('valida el formato oficial con host exacto y reproducción manual', () => {
  const accepted = 'https://player.example.test/embed/abc_12?autoplay=0&lang=es';
  assert.equal(getSafeEmbedUrl(accepted, 'technical', providers), accepted);
  assert.equal(getSafeEmbedUrl('https://PLAYER.EXAMPLE.TEST/embed/abc', 'technical', providers), 'https://player.example.test/embed/abc');
});

test('rechaza esquemas, credenciales, puertos, subdominios, rutas y parámetros ajenos', () => {
  const rejected = [
    'javascript:alert(1)', 'data:text/html,test', '//player.example.test/embed/abc',
    'http://player.example.test/embed/abc',
    'https://player.example.test.evil.test/embed/abc',
    'https://evil.player.example.test/embed/abc',
    'https://player.example.test@evil.test/embed/abc',
    'https://someone:secret@player.example.test/embed/abc',
    'https://player.example.test:444/embed/abc',
    'https://player.example.test/watch/abc',
    'https://player.example.test/embed/abc/extra',
    'https://player.example.test/embed/abc%2Fextra',
    'https://player.example.test/embed/abc?unknown=1',
    'https://player.example.test/embed/abc?autoplay=1',
    'https://player.example.test/embed/abc?autoplay=true',
    'https://player.example.test/embed/abc?autoplay=',
    'https://player.example.test/embed/abc#autoplay=1',
    '<iframe src="https://player.example.test/embed/abc"></iframe>',
  ];
  for (const rawUrl of rejected) assert.equal(getSafeEmbedUrl(rawUrl, 'technical', providers), null, rawUrl);
  assert.equal(getSafeEmbedUrl('https://player.example.test/embed/abc', '__proto__', providers), null);
  assert.equal(getSafeEmbedUrl('https://player.example.test/embed/abc', 'technical', { technical: { allowedHosts: ['player.example.test'], embedPathPattern: '/embed/' } }), null);
});

test('rechaza miniaturas activas, credenciales y URLs relativas a otro host', () => {
  assert.equal(getSafeThumbnailUrl('/media/portada.jpg'), '/media/portada.jpg');
  assert.equal(getSafeThumbnailUrl('https://images.example.test/a.jpg'), 'https://images.example.test/a.jpg');
  for (const value of ['//evil.test/x', 'javascript:alert(1)', 'http://example.test/x', 'https://u:p@example.test/x', '/\\evil.test/x']) assert.equal(getSafeThumbnailUrl(value), null);
});
