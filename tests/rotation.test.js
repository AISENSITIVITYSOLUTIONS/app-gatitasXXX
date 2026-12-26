import test from 'node:test';
import assert from 'node:assert/strict';
import { ROTATION, rotate, rotationTurn } from '../src/lib/rotation.js';
import { catalog, VIDEO_FEEDS } from '../src/config/videos.js';
import { xvideosList } from '../src/config/xvideos.js';

const DAY = 86400000;
const key = (v) => `${v.site || 'xv'}-${v.id}`;

test('el turno cambia cada 3 días a medianoche de la Ciudad de México', () => {
  const at = (iso) => rotationTurn(Date.parse(iso));
  assert.equal(at('2026-12-26T00:00:00-06:00'), 0);
  assert.equal(at('2026-12-28T23:59:59-06:00'), 0);
  assert.equal(at('2026-12-29T00:00:00-06:00'), 1);
  assert.equal(rotationTurn(ROTATION.start + 30 * DAY), 10);
});

test('cada turno abre con 48 videos distintos y no se pierde ni repite ninguno', () => {
  const sites = Object.keys(VIDEO_FEEDS);
  const views = [0, 1, 2, 3].map((n) => catalog(sites, '', n).map(key));
  for (const v of views) { assert.equal(v.length, 144); assert.equal(new Set(v).size, 144); }
  const first = views.map((v) => new Set(v.slice(0, 48)));
  assert.equal(new Set([...first[0], ...first[1], ...first[2]]).size, 144);
  assert.deepEqual([...first[3]].sort(), [...first[0]].sort());
  assert.notDeepEqual(views[3], views[0]);
  assert.deepEqual(catalog(sites, '', 5), catalog(sites, '', 5));
});

test('XVideos alterna sus dos páginas de 24 y aguanta turnos negativos', () => {
  const page = (n) => rotate(xvideosList(), 24, n).slice(0, 24).map(key);
  assert.equal(new Set([...page(0), ...page(1)]).size, 48);
  assert.equal(page(-1).length, 24);
});
