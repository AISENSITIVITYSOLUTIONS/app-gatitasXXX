import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareUrl, checkReturnEdition, editionOf, latestEdition, loadSeen, pickSurprise,
  readDeepLink, saveSeen, sortByEdition,
} from '../src/lib/discovery.js';
import { EDITIONS } from '../src/data/editions.js';
import { CATALOG } from '../src/data/catalog.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const items = [{ id: 'aaaaaa1' }, { id: 'bbbbbb2', edition: 2 }, { id: 'cccccc3' }, { id: 'dddddd4', edition: 2 }];

test('ediciones: registro válido y videos asignados a ediciones existentes', () => {
  const numbers = EDITIONS.map((e) => e.number);
  assert.equal(new Set(numbers).size, numbers.length);
  for (const item of CATALOG) assert.ok(numbers.includes(editionOf(item)), item.id);
  assert.equal(latestEdition(EDITIONS).number, Math.max(...numbers));
});

test('ordena la edición más reciente primero conservando el orden interno', () => {
  assert.deepEqual(sortByEdition(items).map((i) => i.id), ['bbbbbb2', 'dddddd4', 'aaaaaa1', 'cccccc3']);
});

test('Sorpréndeme elige solo videos no vistos y avisa cuando se agotan', () => {
  const first = pickSurprise(items, ['aaaaaa1', 'bbbbbb2', 'cccccc3'], null, () => 0);
  assert.deepEqual([first.item.id, first.exhausted], ['dddddd4', false]);
  const all = pickSurprise(items, items.map((i) => i.id), 'aaaaaa1', () => 0);
  assert.equal(all.exhausted, true);
  assert.notEqual(all.item.id, 'aaaaaa1');
});

test('enlace directo: acepta solo identificadores del catálogo', () => {
  assert.equal(readDeepLink('?v=cccccc3', items), 'cccccc3');
  assert.equal(readDeepLink('?v=zzzzzz9', items), null);
  assert.equal(readDeepLink('?v=<script>', items), null);
  assert.equal(buildShareUrl('https://gatitos.test', 'aaaaaa1'), 'https://gatitos.test/?v=aaaaaa1');
});

test('memoria local: vistos y edición de la visita anterior', () => {
  const store = memory();
  saveSeen(['a', 'a', 'b'], store);
  assert.deepEqual(loadSeen(store), ['a', 'b']);
  assert.equal(checkReturnEdition(1, store), null);
  assert.equal(checkReturnEdition(2, store), 1);
  const broken = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } };
  assert.deepEqual(loadSeen(broken), []);
  assert.equal(checkReturnEdition(3, broken), null);
});
