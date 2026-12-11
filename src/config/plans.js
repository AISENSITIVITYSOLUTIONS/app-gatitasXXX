// Planes de pago de GatitasXXX, cobrados con Verotel (procesador para sitios de adultos que
// acepta comercios de México). Mercado Pago y PayPal prohíben el contenido para adultos y
// CCBill, Segpay y Epoch no aceptan comercios mexicanos: NO conectarlos aquí.
//
// Mientras VEROTEL.shopID o VEROTEL.endpoint estén vacíos, /planes/ muestra los precios con
// «Muy pronto» y la caja del boletín (no se cobra nada). Para activar: docs/cobros-verotel.md.

// Referencia que viaja en cada pago (custom3 de Verotel) para saber que viene de este sitio.
export const PAY_REF = 'GatitasXXX';

// 2026-12-11: sin procesador que acepte comercios de México (Verotel y CCBill rechazaron).
// Planes ocultos: sin enlaces, fuera del sitio y sin sección en los términos. Para reactivar: true.
export const PLANS_ENABLED = false;

// days = duración del acceso. shown = precio en pesos que ve el cliente.
// price = lo que cobra Verotel en VEROTEL.currency (no acepta MXN; el banco del cliente convierte).
export const PLANS = [
  { id: 'semana', days: 7, shown: 29, price: '1.60',
    es: { name: '1 semana', per: 'por 7 días' }, en: { name: '1 week', per: 'for 7 days' } },
  { id: 'mes', days: 30, shown: 49, price: '2.70', best: true,
    es: { name: '1 mes', per: 'por 30 días' }, en: { name: '1 month', per: 'for 30 days' } },
  { id: 'seis', days: 180, shown: 200, price: '11.00',
    es: { name: '6 meses', per: 'por 180 días · 33 MXN al mes' }, en: { name: '6 months', per: 'for 180 days · 33 MXN a month' } },
];

export const VEROTEL = {
  // Website ID numérico de Verotel Control Center › Websites. Vacío = cobros apagados.
  shopID: '138739',
  // URL de la app web de Apps Script (scripts/apps-script/Pagos.gs) que firma cada orden.
  endpoint: '',
  // USD, EUR, GBP, AUD, CAD, CHF, DKK, NOK o SEK.
  currency: 'USD',
};

export const paymentsOn = (cfg = VEROTEL) =>
  /^\d+$/.test(cfg.shopID) && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(cfg.endpoint);

// Texto que Verotel firma: signatureKey + parámetros con valor, ordenados, "nombre=valor" unidos con ":".
// (email y oneClickToken no se firman). Misma regla que valida los avisos (postbacks).
export function signatureInput(key, params) {
  const skip = new Set(['signature', 'email', 'oneClickToken']);
  return [key, ...Object.keys(params).filter((k) => !skip.has(k) && params[k] !== '' && params[k] != null).sort()
    .map((k) => `${k}=${params[k]}`)].join(':');
}

// Pide al Apps Script la URL firmada de Verotel para la cuenta con sesión.
export async function startCheckout(plan, idToken, cfg = VEROTEL, fetchFn = globalThis.fetch) {
  const q = new URLSearchParams({ action: 'checkout', plan: plan.id, token: idToken });
  const res = await fetchFn(`${cfg.endpoint}?${q}`);
  const data = await res.json();
  if (!data?.url || !/^https:\/\/secure\.verotel\.com\/startorder\?/.test(data.url)) throw new Error(data?.error || 'checkout');
  return data.url;
}

// Estado del acceso a partir del documento subscriptions/{uid}.
export function accessState(sub, now = Date.now()) {
  if (!sub || !sub.activeUntil) return { active: false };
  const until = sub.activeUntil instanceof Date ? sub.activeUntil : new Date(sub.activeUntil);
  return { active: sub.status !== 'revoked' && until.getTime() > now, until, plan: sub.plan, status: sub.status };
}
