/**
 * Webhook de CCBill para GatitasXXX (mismo proyecto de Apps Script que el reporte diario,
 * cuenta murrieta.filipo, sin plan Blaze). Se publica como «App web» y su URL, con
 * ?k=CLAVE al final, se pega en CCBill Admin › Account Info › Webhooks.
 *
 * Qué hace con cada aviso de CCBill:
 *  - NewSaleSuccess / RenewalSuccess: suma los días del plan a subscriptions/{uid}.activeUntil.
 *  - Cancellation: marca "cancelled" (conserva el acceso hasta la fecha ya pagada).
 *  - Expiration: marca "expired".
 *  - Refund / Return / Void / Chargeback: quita el acceso (status "revoked").
 * Cada aviso queda en payments/{id} (no se aplica dos veces la misma transacción).
 *
 * Instalación: docs/cobros-ccbill.md (ejecuta `crearClaveWebhook` una vez).
 */
const PAY_REF = 'GatitasXXX';
const PLAN_DAYS = { semana: 7, mes: 30, seis: 180 };
const PLAN_MXN = { semana: 29, mes: 49, seis: 200 };

/** Ejecuta una vez: crea la clave secreta del webhook y la muestra en el registro. */
function crearClaveWebhook() {
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('CCBILL_KEY');
  if (!key) { key = Utilities.getUuid().replace(/-/g, ''); props.setProperty('CCBILL_KEY', key); }
  Logger.log('Clave del webhook: ' + key + '\nAl final de la URL de la app web agrega: ?k=' + key);
}

function doGet() {
  return ContentService.createTextOutput('GatitasXXX pagos: OK');
}

function doPost(e) {
  const key = PropertiesService.getScriptProperties().getProperty('CCBILL_KEY');
  const q = (e && e.parameter) || {};
  if (!key || q.k !== key) return text_('forbidden');
  let body = q;
  try {
    if (e.postData && /json/i.test(e.postData.type || '')) body = Object.assign({}, q, JSON.parse(e.postData.contents));
  } catch (err) { return text_('bad json'); }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return text_(handleEvent_(String(q.eventType || body.eventType || ''), body));
  } finally {
    lock.releaseLock();
  }
}

function handleEvent_(type, b) {
  const subId = String(b.subscriptionId || '');
  const txId = String(b.transactionId || '');
  const eventId = `${type}-${txId || subId}-${b.timestamp || ''}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 300);
  // Idempotencia: si el aviso ya se guardó, no se vuelve a aplicar.
  if (!fsCreate_(`payments/${eventId}`, { type, subscriptionId: subId, transactionId: txId, amount: String(b.billedInitialPrice || b.billedAmount || ''), currency: String(b.billedCurrencyCode || ''), at: new Date() })) return 'duplicate';

  let link = subId ? fsGet_(`payments/sub-${subId}`) : null;
  if (type === 'NewSaleSuccess') {
    const uid = String(b['X-uid'] || b.X_uid || b.uid || '');
    const plan = String(b['X-plan'] || b.X_plan || '');
    const ref = String(b['X-ref'] || b.X_ref || '');
    if (!uid || !PLAN_DAYS[plan] || ref !== PAY_REF) return 'ignored';
    link = { uid, plan };
    if (subId) fsSet_(`payments/sub-${subId}`, link);
  }
  if (!link || !link.uid) return 'unknown subscription';

  const doc = fsGet_(`subscriptions/${link.uid}`) || {};
  const now = new Date();
  const base = doc.activeUntil && doc.activeUntil > now ? doc.activeUntil : now;
  const next = Object.assign({}, doc, { plan: link.plan, subscriptionId: subId, updatedAt: now, ref: PAY_REF });
  if (b.email) next.email = String(b.email).toLowerCase();

  if (type === 'NewSaleSuccess' || type === 'RenewalSuccess') {
    next.activeUntil = new Date(base.getTime() + PLAN_DAYS[link.plan] * 864e5);
    next.status = 'active';
    next.payments = (doc.payments || 0) + 1;
    const billed = Number(b.billedInitialPrice || b.billedAmount || 0);
    const mxn = String(b.billedCurrencyCode || '') === '484' && billed > 0 ? billed : PLAN_MXN[link.plan];
    next.paidMxn = (doc.paidMxn || 0) + mxn;
  } else if (type === 'Cancellation') {
    next.status = 'cancelled';
  } else if (type === 'Expiration') {
    next.status = 'expired';
  } else if (['Refund', 'Return', 'Void', 'Chargeback'].indexOf(type) >= 0) {
    next.status = 'revoked';
    next.activeUntil = now;
  } else {
    return 'ok';
  }
  fsSet_(`subscriptions/${link.uid}`, next);
  return 'ok';
}

function text_(s) { return ContentService.createTextOutput(s); }

// ---------- Firestore con campos tipados (el sitio los lee directamente) ----------
function toValue_(v) {
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (v === null || v === undefined) return { nullValue: null };
  return { stringValue: String(v) };
}
function fromValue_(v) {
  if ('timestampValue' in v) return new Date(v.timestampValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  return v.stringValue;
}
function fields_(obj) {
  const f = {};
  Object.keys(obj).forEach((k) => { f[k] = toValue_(obj[k]); });
  return { fields: f };
}
function fsGet_(path) {
  const res = UrlFetchApp.fetch(`${FS}/${path}`, { headers: headers_(), muteHttpExceptions: true });
  if (res.getResponseCode() === 404) return null;
  if (res.getResponseCode() >= 300) throw new Error(`Firestore ${res.getResponseCode()}: ${res.getContentText()}`);
  const out = {};
  const f = JSON.parse(res.getContentText()).fields || {};
  Object.keys(f).forEach((k) => { out[k] = fromValue_(f[k]); });
  return out;
}
function fsSet_(path, obj) {
  const res = UrlFetchApp.fetch(`${FS}/${path}`, {
    method: 'patch', contentType: 'application/json', headers: headers_(), muteHttpExceptions: true,
    payload: JSON.stringify(fields_(obj)),
  });
  if (res.getResponseCode() >= 300) throw new Error(`Firestore ${res.getResponseCode()}: ${res.getContentText()}`);
}
// Crea solo si no existe; devuelve false si ya existía.
function fsCreate_(path, obj) {
  const res = UrlFetchApp.fetch(`${FS}/${path}?currentDocument.exists=false`, {
    method: 'patch', contentType: 'application/json', headers: headers_(), muteHttpExceptions: true,
    payload: JSON.stringify(fields_(obj)),
  });
  const code = res.getResponseCode();
  if (code === 409 || code === 412 || (code === 400 && /exists|FAILED_PRECONDITION/i.test(res.getContentText()))) return false;
  if (code >= 300) throw new Error(`Firestore ${code}: ${res.getContentText()}`);
  return true;
}
