import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VISIT_KEYS, dayKey, hitFields, pageOf, sourceOf } from '../src/lib/hits.js';
import { summarizeHits } from '../src/lib/admin.js';

test('origen de la visita: utm primero, luego el sitio que la mandó', () => {
  assert.equal(sourceOf('bluesky', 'https://www.google.com/', 'gatitasxxx-18.web.app'), 'bluesky');
  assert.equal(sourceOf('', 'https://www.google.com.mx/', 'gatitasxxx-18.web.app'), 'google');
  assert.equal(sourceOf('', 'https://t.co/abc', 'gatitasxxx-18.web.app'), 'x');
  assert.equal(sourceOf('', 'https://web.telegram.org/', 'gatitasxxx-18.web.app'), 'telegram');
  assert.equal(sourceOf('', 'https://old.reddit.com/r/x', 'gatitasxxx-18.web.app'), 'reddit');
  assert.equal(sourceOf('', '', 'gatitasxxx-18.web.app'), 'direct');
  assert.equal(sourceOf('', 'https://gatitasxxx-18.web.app/guias/', 'gatitasxxx-18.web.app'), 'direct');
  assert.equal(sourceOf('', 'https://algo.test/', 'gatitasxxx-18.web.app'), 'other');
  assert.equal(sourceOf('newsletter', '', 'x'), 'other');
});

test('sección de la página', () => {
  assert.equal(pageOf('/', true), 'gate');
  assert.equal(pageOf('/en/', false), 'home');
  assert.equal(pageOf('/guias/camaras-en-vivo/', false), 'guides');
  assert.equal(pageOf('/en/privacy/', false), 'legal');
  assert.equal(pageOf('/planes/', false), 'plans');
  assert.equal(pageOf('/zh/', true), 'gate');
  assert.equal(pageOf('/hi/guides/privacy/', false), 'guides');
  assert.equal(pageOf('/fr/guides/privacy/', false), 'guides');
  assert.equal(pageOf('/fr/terms/', false), 'legal');
  assert.equal(pageOf('/zh/terms/', false), 'legal');
});

test('campos que suma: siempre conocidos por las reglas y a lo más 6', () => {
  const first = hitFields({ path: '/en/', gated: true, newSession: true, source: 'x', mobile: true });
  assert.deepEqual(first, ['v', 'p_gate', 's', 'src_x', 'd_mobile', 'l_en']);
  assert.ok(hitFields({ path: '/hi/', newSession: true, source: 'x' }).includes('l_hi'));
  assert.ok(hitFields({ path: '/fr/', newSession: true, source: 'x' }).includes('l_fr'));
  assert.deepEqual(hitFields({ path: '/guias/', gated: false, newSession: false, source: 'direct', mobile: false }), ['v', 'p_guides']);
  for (const f of first) assert.ok(VISIT_KEYS.includes(f));
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  for (const k of VISIT_KEYS) assert.ok(rules.includes(`'${k}'`), `falta ${k} en firestore.rules`);
  assert.match(dayKey(new Date('2026-12-15T05:00:00Z')), /^2026-12-14$/);
});

test('resumen del panel: totales y repartos de 7 días', () => {
  const now = new Date('2026-12-15T18:00:00Z');
  const h = summarizeHits([
    { day: '2026-12-15', v: 5, s: 3, src_x: 2, src_direct: 1, p_home: 5 },
    { day: '2026-12-14', v: 4, s: 2, src_x: 1, src_google: 1, p_gate: 2, p_guides: 2 },
    { day: '2026-11-01', v: 99, s: 99 },
  ], 30, now);
  assert.equal(h.series.length, 30);
  assert.deepEqual(h.today, { views: 5, sessions: 3 });
  assert.deepEqual(h.yesterday, { views: 4, sessions: 2 });
  assert.deepEqual(h.week, { views: 9, sessions: 5 });
  assert.deepEqual(h.sources[0], ['x', 3]);
});
