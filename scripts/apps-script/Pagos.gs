/**
 * Cobros Premium de GatitasXXX con Verotel FlexPay (mismo proyecto de Apps Script que el
 * reporte diario, cuenta murrieta.filipo, gratis y sin plan Blaze). Se publica como «App web».
 *
 *  1. ?action=checkout&plan=mes&token=ID_TOKEN  (lo llama /planes/ con la sesión de Firebase)
 *     → verifica la sesión y devuelve { url } firmada para secure.verotel.com/startorder.
 *  2. Postbacks de Verotel (GET, firmados con la Signature Key):
 *     - venta aprobada: suma los días del plan a subscriptions/{uid}.activeUntil;
 *     - event=credit (reembolso) o event=chargeback: quita el acceso (status "revoked").
 *     Cada aviso queda en payments/{id} y no se aplica dos veces. Responde "OK" (Verotel lo exige).
 *
 * Secretos en Configuración del proyecto › Propiedades de la secuencia de comandos:
 *   VEROTEL_SIGNATURE_KEY (y VEROTEL_SHOP_ID si cambia el sitio). Instalación: docs/cobros-verotel.md.
 */
const PAY_REF = 'GatitasXXX';
const FIREBASE_API_KEY = 'AIzaSyDWZcN9csXHJiNM6lTEq13JZz6fy4MKmGI'; // pública (la misma del sitio)
const CURRENCY = 'USD';
const SHOP_ID = '138739'; // Website ID de Verotel (público). La Signature Key sí va en las propiedades.
const PLANS = {
  semana: { days: 7, price: '1.60', mxn: 29, name: '1 semana' },
  mes: { days: 30, price: '2.70', mxn: 49, name: '1 mes' },
  seis: { days: 180, price: '11.00', mxn: 200, name: '6 meses' },
};

/** Ejecuta una vez desde el editor para comprobar que las propiedades están puestas. */
function revisarPagos() {
  const p = PropertiesService.getScriptProperties();
  Logger.log('VEROTEL_SHOP_ID: ' + (p.getProperty('VEROTEL_SHOP_ID') || SHOP_ID));
  Logger.log('VEROTEL_SIGNATURE_KEY: ' + (p.getProperty('VEROTEL_SIGNATURE_KEY') ? 'ok' : 'FALTA'));
  Logger.log('Postback URL para Verotel: ' + ScriptApp.getService().getUrl());
}

function doGet(e) {
  const q = (e && e.parameter) || {};
  try {
    if (q.action === 'checkout') return json_(checkout_(q));
    if (q.shopID && q.signature) return text_(postback_(q));
    return text_('GatitasXXX pagos: OK');
  } catch (err) {
    console.error(err);
    return q.action === 'checkout' ? json_({ error: 'server' }) : text_('ERROR');
  }
}

// ---------- 1. Orden firmada ----------
function checkout_(q) {
  const props = PropertiesService.getScriptProperties();
  const shopID = props.getProperty('VEROTEL_SHOP_ID') || SHOP_ID;
  const key = props.getProperty('VEROTEL_SIGNATURE_KEY');
  const plan = PLANS[q.plan];
  if (!shopID || !key) return { error: 'not-configured' };
  if (!plan) return { error: 'plan' };
  const user = verifyIdToken_(q.token);
  if (!user) return { error: 'auth' };
  const site = 'https://gatitasxxx-18.web.app/planes/';
  const params = {
    version: '4', shopID: shopID, type: 'purchase',
    priceAmount: plan.price, priceCurrency: CURRENCY,
    description: `GatitasXXX Premium - ${plan.name}`,
    referenceID: `${user.uid}-${q.plan}-${Date.now()}`.slice(0, 100),
    custom1: user.uid, custom2: q.plan, custom3: PAY_REF,
    successURL: site + '?pago=ok', declineURL: site + '?pago=no',
  };
  params.signature = sign_(key, params);
  if (user.email) params.email = user.email;
  const qs = Object.keys(params).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
  return { url: `https://secure.verotel.com/startorder?${qs}` };
}

function verifyIdToken_(token) {
  if (!token || String(token).length > 4096) return null;
  const res = UrlFetchApp.fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify({ idToken: token }),
  });
  if (res.getResponseCode() !== 200) return null;
  const u = (JSON.parse(res.getContentText()).users || [])[0];
  return u && u.localId ? { uid: u.localId, email: u.email || '' } : null;
}

// ---------- Firma de Verotel (SHA-256 de key:nombre=valor ordenados) ----------
function signatureInput_(key, params) {
  const skip = { signature: 1, email: 1, oneClickToken: 1 };
  const names = Object.keys(params).filter((k) => !skip[k] && params[k] !== '' && params[k] != null).sort();
  return [key].concat(names.map((k) => `${k}=${params[k]}`)).join(':');
}
function sign_(key, params) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, signatureInput_(key, params), Utilities.Charset.UTF_8);
  return bytes.map((b) => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
}

// ---------- 2. Postbacks ----------
function postback_(q) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('VEROTEL_SIGNATURE_KEY');
  if (!key || String(q.shopID) !== String(props.getProperty('VEROTEL_SHOP_ID') || SHOP_ID)) return 'ERROR';
  if (String(q.signature).toLowerCase() !== sign_(key, q)) return 'ERROR';
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return handleEvent_(q);
  } finally {
    lock.releaseLock();
  }
}

function handleEvent_(q) {
  const event = String(q.event || 'sale');
  const eventId = `${event}-${q.saleID || ''}-${q.transactionID || ''}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 300);
  const uid = String(q.custom1 || '');
  const planId = String(q.custom2 || '');
  const plan = PLANS[planId];
  if (!uid || !plan || q.custom3 !== PAY_REF) return 'OK'; // no es de este sitio: se confirma y se ignora
  if (!fsCreate_(`payments/${eventId}`, {
    event: event, uid: uid, plan: planId, saleID: String(q.saleID || ''), transactionID: String(q.transactionID || ''),
    amount: String(q.priceAmount || ''), currency: String(q.priceCurrency || ''), ref: PAY_REF, at: new Date(),
  })) return 'OK'; // repetido

  const doc = fsGet_(`subscriptions/${uid}`) || {};
  const now = new Date();
  const next = Object.assign({}, doc, { plan: planId, updatedAt: now, ref: PAY_REF });
  if (event === 'sale') {
    const base = doc.activeUntil && doc.activeUntil > now && doc.status !== 'revoked' ? doc.activeUntil : now;
    next.activeUntil = new Date(base.getTime() + plan.days * 864e5);
    next.status = 'active';
    next.payments = (doc.payments || 0) + 1;
    next.paidMxn = (doc.paidMxn || 0) + plan.mxn;
    if (!next.email) next.email = lookupEmail_(uid);
  } else if (event === 'credit' || event === 'chargeback') {
    next.status = 'revoked';
    next.activeUntil = now;
  } else {
    return 'OK';
  }
  fsSet_(`subscriptions/${uid}`, next);
  return 'OK';
}

function lookupEmail_(uid) {
  const m = fsGet_(`members/${uid}`);
  return (m && m.email) || '';
}

function text_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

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
