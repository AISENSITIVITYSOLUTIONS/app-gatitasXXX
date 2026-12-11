import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { CCBILL, PLANS, PAY_REF, accessState, checkoutUrl, digestInput, paymentsOn } from '../src/config/plans.js';
import { translatePath, utilityPageFor } from '../src/routes.js';

const md5 = (s) => createHash('md5').update(s).digest('hex');

test('planes: 29 MXN semana, 49 MXN mes, 200 MXN seis meses', () => {
  assert.deepEqual(PLANS.map((p) => [p.id, p.shown, p.days]), [['semana', 29, 7], ['mes', 49, 30], ['seis', 200, 180]]);
  assert.equal(PAY_REF, 'GatitasXXX');
});

test('formDigest con el orden que pide CCBill (ejemplo de su documentación)', () => {
  const salt = '7d901dad245fd0ff6bc20d06';
  const plan = { price: '10.00', days: 30 };
  assert.equal(digestInput(plan, { currencyCode: '840', recurring: false }, salt), '10.00308407d901dad245fd0ff6bc20d06');
  assert.equal(digestInput(plan, { currencyCode: '840', recurring: true, numRebills: '99' }, salt), '10.003010.0030998407d901dad245fd0ff6bc20d06');
});

test('sin configurar CCBill no hay enlace de pago', () => {
  assert.equal(paymentsOn(), false);
  assert.equal(checkoutUrl(PLANS[0], { uid: 'u1' }), '');
});

test('enlace de pago lleva uid, plan, referencia GatitasXXX y digest', () => {
  const cfg = { ...CCBILL, flexId: '01234567-89ab-cdef-0123-456789abcdef', clientSubacc: '0000' };
  const plans = PLANS.map((p) => ({ ...p, digest: md5(digestInput(p, cfg, 'salt')) }));
  assert.equal(checkoutUrl(plans[1], null, cfg, plans), '');
  const url = new URL(checkoutUrl(plans[1], { uid: 'abc', email: 'a@b.mx' }, cfg, plans));
  assert.equal(url.origin + url.pathname, 'https://api.ccbill.com/wap-frontflex/flexforms/01234567-89ab-cdef-0123-456789abcdef');
  const q = Object.fromEntries(url.searchParams);
  assert.equal(q['X-uid'], 'abc');
  assert.equal(q['X-plan'], 'mes');
  assert.equal(q['X-ref'], 'GatitasXXX');
  assert.equal(q.initialPrice, '49.00');
  assert.equal(q.initialPeriod, '30');
  assert.equal(q.currencyCode, '484');
  assert.equal(q.formDigest, md5('49.0030484salt'));
  assert.equal(q.recurringPrice, undefined);
});

test('acceso Premium según la fecha y el estado', () => {
  const now = Date.parse('2026-12-11T00:00:00Z');
  assert.equal(accessState(null, now).active, false);
  assert.equal(accessState({ activeUntil: new Date(now + 1000), status: 'active' }, now).active, true);
  assert.equal(accessState({ activeUntil: new Date(now + 1000), status: 'cancelled' }, now).active, true);
  assert.equal(accessState({ activeUntil: new Date(now + 1000), status: 'revoked' }, now).active, false);
  assert.equal(accessState({ activeUntil: new Date(now - 1000), status: 'active' }, now).active, false);
});

test('rutas de planes en los dos idiomas', () => {
  assert.equal(utilityPageFor('/planes/').key, 'planes');
  assert.equal(translatePath('/planes/', 'en'), '/en/plans/');
  assert.equal(translatePath('/en/plans/', 'es'), '/planes/');
});
