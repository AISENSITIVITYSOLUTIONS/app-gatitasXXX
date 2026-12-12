import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, PLANS, PAY_REF, PLANS_ENABLED, accessState, extendUntil, fmtCard, fmtClabe, newOrderCode, orderRef, payMethods, paymentsOn, validCard, validClabe, validOrderCode } from '../src/config/plans.js';
import { utilityPageFor } from '../src/routes.js';

// CLABE y tarjeta de ejemplo (dígitos verificadores válidos, no son cuentas reales).
const CLABE = '032180000118359719';
const CARD = '4111111111111111';

test('planes: 29 MXN semana, 49 MXN mes, 200 MXN seis meses', () => {
  assert.deepEqual(PLANS.map((p) => [p.id, p.amount, p.days]), [['semana', 29, 7], ['mes', 49, 30], ['seis', 200, 180]]);
  assert.equal(PAY_REF, 'GatitasXXX');
});

test('CLABE: dígito verificador', () => {
  assert.equal(validClabe(CLABE), true);
  assert.equal(validClabe('032 180 00011835971 9'), true);
  assert.equal(validClabe('032180000118359718'), false);
  assert.equal(validClabe('12345'), false);
  assert.equal(fmtClabe(CLABE), '032 180 00011835971 9');
});

test('tarjeta: Luhn y formato', () => {
  assert.equal(validCard(CARD), true);
  assert.equal(validCard('4111111111111112'), false);
  assert.equal(fmtCard(CARD), '4111 1111 1111 1111');
});

test('métodos según los datos de la cuenta', () => {
  assert.deepEqual(payMethods({ holder: '', clabe: CLABE, card: CARD }), []);
  assert.deepEqual(payMethods({ holder: 'Ana', clabe: CLABE, card: '' }), ['spei']);
  assert.deepEqual(payMethods({ holder: 'Ana', clabe: CLABE, card: CARD }), ['spei', 'oxxo']);
  assert.equal(paymentsOn({ holder: 'Ana', clabe: '', card: CARD }), true);
});

test('sin datos de cobro, planes ocultos y sin ruta', () => {
  if (paymentsOn(BANK)) return;
  assert.equal(PLANS_ENABLED, false);
  assert.equal(utilityPageFor('/planes/'), null);
});

test('código de orden y concepto', () => {
  for (let i = 0; i < 200; i++) assert.ok(validOrderCode(newOrderCode()));
  assert.equal(validOrderCode('ABCD1O'), false);
  assert.equal(orderRef('K7P3QM'), 'GatitasXXX K7P3QM');
  assert.match(orderRef(newOrderCode()), /^GatitasXXX [A-Z2-9]{6}$/);
});

test('aprobar suma días desde hoy o desde el vencimiento vigente', () => {
  const now = Date.parse('2026-12-12T00:00:00Z');
  assert.equal(extendUntil(null, 7, now).toISOString(), '2026-12-19T00:00:00.000Z');
  assert.equal(extendUntil(new Date('2026-12-20T00:00:00Z'), 30, now).toISOString(), '2027-01-19T00:00:00.000Z');
  assert.equal(extendUntil(new Date('2026-11-01T00:00:00Z'), 7, now).toISOString(), '2026-12-19T00:00:00.000Z');
});

test('acceso Premium según la fecha y el estado', () => {
  const now = Date.parse('2026-12-11T00:00:00Z');
  assert.equal(accessState(null, now).active, false);
  assert.equal(accessState({ activeUntil: new Date(now + 1000), status: 'active' }, now).active, true);
  assert.equal(accessState({ activeUntil: new Date(now + 1000), status: 'revoked' }, now).active, false);
  assert.equal(accessState({ activeUntil: new Date(now - 1000), status: 'active' }, now).active, false);
});
