import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { PLANS, PAY_REF, VEROTEL, accessState, paymentsOn, signatureInput, startCheckout } from '../src/config/plans.js';
import { translatePath, utilityPageFor } from '../src/routes.js';

const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');

test('planes: 29 MXN semana, 49 MXN mes, 200 MXN seis meses', () => {
  assert.deepEqual(PLANS.map((p) => [p.id, p.shown, p.days]), [['semana', 29, 7], ['mes', 49, 30], ['seis', 200, 180]]);
  assert.equal(PAY_REF, 'GatitasXXX');
});

test('firma de Verotel igual al ejemplo de su documentación', () => {
  const params = { version: '4', shopID: '64233', type: 'purchase', priceAmount: '9.99', priceCurrency: 'USD',
    description: 'Super video download', custom1: 'xxyyzz', email: 'no@firma.mx', referenceID: '' };
  assert.equal(sha256(signatureInput('BddJxtUBkDgFB9kj7Zwguxde4gAqha', params)), 'ccaf2357fe330654322a1b0f3f92984b3fe2a1462d6fc5082650a00c5ada2f2a');
});

test('sin configurar Verotel los cobros están apagados', () => {
  assert.equal(paymentsOn({ ...VEROTEL, endpoint: '' }), false);
  assert.equal(paymentsOn({ ...VEROTEL, shopID: '123', endpoint: 'https://script.google.com/macros/s/AKfy_x-1/exec' }), true);
  assert.equal(paymentsOn({ ...VEROTEL, shopID: '123', endpoint: 'https://evil.test/exec' }), false);
});

test('startCheckout solo acepta URLs de Verotel', async () => {
  const cfg = { ...VEROTEL, shopID: '1', endpoint: 'https://script.google.com/macros/s/X/exec' };
  let asked = '';
  const ok = (url) => async (u) => { asked = u; return { json: async () => ({ url }) }; };
  assert.equal(await startCheckout(PLANS[1], 'tok', cfg, ok('https://secure.verotel.com/startorder?a=1')), 'https://secure.verotel.com/startorder?a=1');
  assert.match(asked, /action=checkout&plan=mes&token=tok/);
  await assert.rejects(startCheckout(PLANS[1], 'tok', cfg, ok('https://phishing.test/startorder?')));
});

test('acceso Premium según la fecha y el estado', () => {
  const now = Date.parse('2026-12-11T00:00:00Z');
  assert.equal(accessState(null, now).active, false);
  assert.equal(accessState({ activeUntil: new Date(now + 1000), status: 'active' }, now).active, true);
  assert.equal(accessState({ activeUntil: new Date(now + 1000), status: 'revoked' }, now).active, false);
  assert.equal(accessState({ activeUntil: new Date(now - 1000), status: 'active' }, now).active, false);
});

test('rutas de planes en los dos idiomas', () => {
  assert.equal(utilityPageFor('/planes/').key, 'planes');
  assert.equal(translatePath('/planes/', 'en'), '/en/plans/');
  assert.equal(translatePath('/en/plans/', 'es'), '/planes/');
});
