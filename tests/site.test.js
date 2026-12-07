import test from 'node:test';
import assert from 'node:assert/strict';
import { AFFILIATES, slotMode } from '../src/config/affiliates.js';
import { legalPageFor, normalizePath } from '../src/routes.js';
import { readAgeConfirmation, saveAgeConfirmation } from '../src/lib/age.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const DAY = 864e5;

test('la edad no se da por confirmada sin registro, y caduca', () => {
  const s = memory();
  assert.equal(readAgeConfirmation(30, s), false);
  saveAgeConfirmation(s, 1_000 * DAY);
  assert.equal(readAgeConfirmation(30, s, 1_000 * DAY + 29 * DAY), true);
  assert.equal(readAgeConfirmation(30, s, 1_000 * DAY + 31 * DAY), false);
  s.setItem('gx-age-confirmed', 'basura');
  assert.equal(readAgeConfirmation(30, s), false);
  assert.equal(readAgeConfirmation(30, { getItem() { throw new Error('bloqueado'); } }), false);
});

test('espacios de afiliado: solo https, y el código va aislado en /zonas/', () => {
  assert.deepEqual(slotMode({ id: 'x', link: '', widgetUrl: '', adCode: '' }).empty, true);
  assert.equal(slotMode({ id: 'x', link: 'javascript:alert(1)' }).empty, true);
  assert.equal(slotMode({ id: 'x', link: 'http://inseguro.test' }).link, '');
  const w = slotMode({ id: 'x', widgetUrl: 'https://widget.test/a' });
  assert.equal(w.frame, 'https://widget.test/a');
  assert.equal(w.sandboxed, false);
  const c = slotMode({ id: 'tp', adCode: '<script src="https://ads.test/a.js"></script>' });
  assert.equal(c.frame, '/zonas/tp.html');
  assert.equal(c.sandboxed, true);
});

test('los tres programas están configurados con ancla única', () => {
  assert.deepEqual(AFFILIATES.map((a) => a.id).sort(), ['crakrevenue', 'stripcash', 'tubeprofit']);
  assert.equal(new Set(AFFILIATES.map((a) => a.anchor)).size, 3);
});

test('rutas legales', () => {
  assert.equal(normalizePath('/terminos'), '/terminos/');
  assert.equal(normalizePath('/'), '/');
  assert.equal(legalPageFor('/2257').key, '2257');
  assert.equal(legalPageFor('/'), null);
  assert.equal(legalPageFor('/otra/'), null);
});
