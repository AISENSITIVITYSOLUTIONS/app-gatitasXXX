// Planes de pago de GatitasXXX, cobrados con CCBill (procesador para sitios de adultos).
// Mercado Pago y PayPal prohíben el contenido para adultos: NO conectarlos aquí.
//
// Mientras CCBILL.flexId esté vacío, la página /planes/ muestra los precios con
// «Muy pronto» y una lista de espera (no se cobra nada).
// Para activar: docs/cobros-ccbill.md (pegar flexId, subcuenta y los formDigest que
// genera `node scripts/ccbill-digest.mjs`).

// Referencia que viaja en cada pago (campo X-ref de CCBill) para saber que viene de este sitio.
export const PAY_REF = 'GatitasXXX';

// Monedas ISO 4217 (numéricas) que usa CCBill.
export const CURRENCIES = { 484: 'MXN', 840: 'USD', 978: 'EUR' };

// days = duración del acceso. price = lo que se cobra (en CCBILL.currencyCode).
// shown = precio que ve el cliente en pesos.
export const PLANS = [
  { id: 'semana', days: 7, price: '29.00', shown: 29, digest: '',
    es: { name: '1 semana', per: 'por 7 días' }, en: { name: '1 week', per: 'for 7 days' } },
  { id: 'mes', days: 30, price: '49.00', shown: 49, digest: '', best: true,
    es: { name: '1 mes', per: 'por 30 días' }, en: { name: '1 month', per: 'for 30 days' } },
  { id: 'seis', days: 180, price: '200.00', shown: 200, digest: '',
    es: { name: '6 meses', per: 'por 180 días · 33 MXN al mes' }, en: { name: '6 months', per: 'for 180 days · 33 MXN a month' } },
];

export const CCBILL = {
  // FlexForm ID (UUID) de CCBill Admin › FlexForms. Vacío = cobros apagados.
  flexId: '',
  // Subcuenta de 4 dígitos (ej. '0000').
  clientSubacc: '',
  // 484 = pesos (MXN). Si CCBill no te habilita pesos, usa 840 (USD) y cambia `price` en PLANS.
  currencyCode: '484',
  // false = pase de N días sin renovación automática (funciona con los límites normales de CCBill).
  // true = suscripción que se renueva sola (pide a CCBill habilitar periodos de 7 y 180 días).
  recurring: false,
  numRebills: '99',
};

const FLEX_BASE = 'https://api.ccbill.com/wap-frontflex/flexforms/';

export const paymentsOn = (cfg = CCBILL, plans = PLANS) =>
  /^[0-9a-f-]{36}$/i.test(cfg.flexId) && /^\d{4}$/.test(cfg.clientSubacc) && plans.every((p) => /^[0-9a-f]{32}$/i.test(p.digest));

// Cadena que CCBill pide hashear con MD5 junto con la «salt» de la cuenta (docs: formDigest value).
export function digestInput(plan, cfg = CCBILL, salt = '') {
  return cfg.recurring
    ? `${plan.price}${plan.days}${plan.price}${plan.days}${cfg.numRebills}${cfg.currencyCode}${salt}`
    : `${plan.price}${plan.days}${cfg.currencyCode}${salt}`;
}

// Enlace al formulario de pago de CCBill para una cuenta de GatitasXXX, o '' si está apagado.
export function checkoutUrl(plan, user, cfg = CCBILL, plans = PLANS) {
  if (!user?.uid || !paymentsOn(cfg, plans)) return '';
  const q = new URLSearchParams({
    clientSubacc: cfg.clientSubacc,
    initialPrice: plan.price,
    initialPeriod: String(plan.days),
    ...(cfg.recurring ? { recurringPrice: plan.price, recurringPeriod: String(plan.days), numRebills: cfg.numRebills } : {}),
    currencyCode: cfg.currencyCode,
    formDigest: plan.digest,
    'X-uid': user.uid,
    'X-plan': plan.id,
    'X-ref': PAY_REF,
    ...(user.email ? { email: user.email } : {}),
  });
  return `${FLEX_BASE}${cfg.flexId}?${q}`;
}

// Estado del acceso a partir del documento subscriptions/{uid}.
export function accessState(sub, now = Date.now()) {
  if (!sub || !sub.activeUntil) return { active: false };
  const until = sub.activeUntil instanceof Date ? sub.activeUntil : new Date(sub.activeUntil);
  return { active: sub.status !== 'revoked' && until.getTime() > now, until, plan: sub.plan, status: sub.status };
}
