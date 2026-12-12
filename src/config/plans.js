// Planes Premium de GatitasXXX, cobrados por transferencia SPEI o depósito en OXXO a la cuenta
// de Felipe, con activación manual desde /panel/ (pestaña Pagos). Ningún procesador de tarjetas
// acepta este sitio desde México (Mercado Pago, PayPal, CCBill, Verotel... ya rechazaron).
//
// Mientras BANK no tenga una CLABE válida ni un número de tarjeta, los planes quedan ocultos
// (sin /planes/, sin enlaces ni sección en los términos). Guía: docs/cobros-spei-oxxo.md.

// Palabra fija que va en el concepto de cada pago para reconocer que viene de este sitio.
export const PAY_REF = 'GatitasXXX';

// Cuenta que recibe los pagos. Se muestra tal cual en /planes/ a quien ya eligió un plan.
export const BANK = {
  holder: 'FELIPE DE JESUS DE ALBA MURRIETA',  // Nombre del titular como aparece en el banco.
  bank: 'BBVA',    // Banco de la CLABE (p. ej. BBVA).
  clabe: '012180029908948263',   // CLABE de 18 dígitos para SPEI.
  card: '4152314622060971',    // Tarjeta de débito de 16 dígitos para depósitos en OXXO (vacío = sin OXXO).
  cardBank: 'BBVA', // Banco de la tarjeta, si es otro.
};

// days = duración del acceso. amount = pesos que se depositan.
export const PLANS = [
  { id: 'semana', days: 7, amount: 29,
    es: { name: '1 semana', per: 'por 7 días' }, en: { name: '1 week', per: 'for 7 days' } },
  { id: 'mes', days: 30, amount: 49, best: true,
    es: { name: '1 mes', per: 'por 30 días' }, en: { name: '1 month', per: 'for 30 days' } },
  { id: 'seis', days: 180, amount: 200,
    es: { name: '6 meses', per: 'por 180 días · 33 MXN al mes' }, en: { name: '6 months', per: 'for 180 days · 33 MXN a month' } },
];
export const planById = (id) => PLANS.find((p) => p.id === id) || null;

const digits = (s) => String(s ?? '').replace(/\D/g, '');

// Dígito verificador de la CLABE (pesos 3,7,1 sobre los 17 primeros dígitos, módulo 10).
export function validClabe(clabe) {
  const d = digits(clabe);
  if (d.length !== 18) return false;
  const w = [3, 7, 1];
  const sum = [...d.slice(0, 17)].reduce((a, c, i) => a + ((Number(c) * w[i % 3]) % 10), 0);
  return (10 - (sum % 10)) % 10 === Number(d[17]);
}

// Algoritmo de Luhn para la tarjeta de débito.
export function validCard(card) {
  const d = digits(card);
  if (d.length !== 16) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let n = Number(d[15 - i]);
    if (i % 2) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return sum % 10 === 0;
}

// Métodos disponibles según los datos de BANK.
export const payMethods = (bank = BANK) => [
  ...(validClabe(bank.clabe) && bank.holder ? ['spei'] : []),
  ...(validCard(bank.card) && bank.holder ? ['oxxo'] : []),
];
export const paymentsOn = (bank = BANK) => payMethods(bank).length > 0;
export const PLANS_ENABLED = paymentsOn();

// Agrupa de 4 en 4 para leerlo fácil (la CLABE en 3-3-11-1 como la imprimen los bancos).
export const fmtCard = (s) => digits(s).replace(/(\d{4})(?=\d)/g, '$1 ');
export const fmtClabe = (s) => { const d = digits(s); return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 17)} ${d.slice(17)}`; };

// Código único de cada orden: 6 caracteres sin letras que se confunden (0/O, 1/I/L).
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function newOrderCode(rand = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n))) {
  return Array.from(rand(6), (b) => ALPHABET[b % ALPHABET.length]).join('');
}
export const validOrderCode = (code) => /^[A-HJKMNP-Z2-9]{6}$/.test(String(code ?? ''));
// Concepto que el cliente escribe en su transferencia (solo letras, números y espacio).
export const orderRef = (code) => `${PAY_REF} ${code}`;

// Nueva fecha de vencimiento al aprobar un pago: suma los días a partir de hoy o, si aún
// tiene Premium vigente, a partir de su vencimiento actual.
export function extendUntil(currentUntil, days, now = Date.now()) {
  const cur = currentUntil ? new Date(currentUntil).getTime() : 0;
  return new Date(Math.max(cur, now) + days * 86400000);
}

// Estado del acceso a partir del documento subscriptions/{uid}.
export function accessState(sub, now = Date.now()) {
  if (!sub || !sub.activeUntil) return { active: false };
  const until = sub.activeUntil instanceof Date ? sub.activeUntil : new Date(sub.activeUntil);
  return { active: sub.status !== 'revoked' && until.getTime() > now, until, plan: sub.plan, status: sub.status };
}
