import test from 'node:test';
import assert from 'node:assert/strict';
import { ROTATION, rotate, rotationTurn } from '../src/lib/rotation.js';
import { catalog, STARS, STAR_SPOTS, VIDEO_CATS, VIDEO_FEEDS } from '../src/config/videos.js';
import { UI } from '../src/i18n.js';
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
  const views = [...Array(10).keys()].map((n) => catalog(sites, '', n).map(key));
  for (const v of views) { assert.equal(v.length, 432); assert.equal(new Set(v).size, 432); }
  const first = views.map((v) => new Set(v.slice(0, 48)));
  assert.equal(new Set(first.slice(0, 9).flatMap((s) => [...s])).size, 432);
  assert.deepEqual([...first[9]].sort(), [...first[0]].sort());
  assert.notDeepEqual(views[9], views[0]);
  assert.deepEqual(catalog(sites, '', 5), catalog(sites, '', 5));
});

test('XVideos alterna sus dos páginas de 24 y aguanta turnos negativos', () => {
  const page = (n) => rotate(xvideosList(), 24, n).slice(0, 24).map(key);
  assert.equal(new Set([...page(0), ...page(1)]).size, 48);
  assert.equal(page(-1).length, 24);
});

test('cada video tiene categorías válidas y cada categoría tiene videos y nombre', () => {
  const all = catalog(Object.keys(VIDEO_FEEDS));
  for (const v of all) assert.match(v.cats, /^[mlceasg]+$/, key(v));
  for (const [k, id] of Object.entries(VIDEO_CATS)) {
    assert.ok(all.filter((v) => v.cats.includes(k)).length >= 24, id);
    for (const [lang, ui] of Object.entries(UI)) assert.ok(ui.wall.cats[id], `${lang} ${id}`);
  }
});

test('cada turno abre con sus dos destacados en los lugares grandes, con cuadros en HD', () => {
  const sites = Object.keys(VIDEO_FEEDS);
  STARS.forEach((stars, turn) => {
    const view = catalog(sites, '', turn);
    stars.forEach(([id, frames], n) => {
      const v = view[STAR_SPOTS[n]];
      assert.equal(key(v), id);
      assert.equal(new Set(frames).size, 5);
      assert.equal(v.frames[0], v.thumbBig);
    });
  });
  for (const v of catalog(sites)) assert.ok(v.frames.length === 5 && v.frames.every((f) => f.includes('/preview/')), key(v));
});
