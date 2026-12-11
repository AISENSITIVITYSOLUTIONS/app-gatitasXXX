/**
 * Reporte diario de GatitasXXX (Google Apps Script, gratis, en la cuenta murrieta.filipo).
 * Cada mañana: lee Google Analytics 4, guarda los conteos en Firestore (stats/ga) para el
 * panel /panel/ y manda un correo con el resumen a los destinatarios de stats/config
 * (se editan en el panel, pestaña «Visitas»).
 *
 * Instalación (una vez): ver docs/reporte-diario.md. Después ejecuta `instalar`.
 */
const PROJECT = 'gatitasxxx-18-76d1d';
const MEASUREMENT_ID = 'G-LPQNWFN2T1';
const SITE = 'https://gatitasxxx-18.web.app';
const DEFAULT_RECIPIENTS = ['fdealbam@gmail.com', 'aeelenmirandagtz@gmail.com'];
// Cuentas del equipo: no cuentan como suscriptores.
const OWN_EMAILS = ['murrieta.filipo@gmail.com', 'fdealbam@gmail.com'];
const HOUR = 8; // hora del envío (zona horaria de appsscript.json)

/** Ejecuta esto una vez: crea el disparador diario y manda el primer reporte. */
function instalar() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('reporteDiario').timeBased().everyDays(1).atHour(HOUR).create();
  reporteDiario();
}

function reporteDiario() {
  const property = findProperty_();
  const ga = readAnalytics_(property);
  const subs = countSubscribers_();
  ga.subscribers = subs;
  ga.updatedAt = new Date().toISOString();
  ga.property = property;
  firestoreSet_('stats/ga', ga);
  const recipients = readRecipients_();
  if (recipients.length) {
    MailApp.sendEmail({
      to: recipients.join(','),
      subject: `GatitasXXX · ${ga.yesterday.users} visitantes ayer (${ga.yesterday.date})`,
      htmlBody: emailHtml_(ga),
      name: 'GatitasXXX',
    });
  }
}

// ---------- Google Analytics ----------
function findProperty_() {
  const cache = PropertiesService.getScriptProperties();
  const saved = cache.getProperty('property');
  if (saved) return saved;
  const summaries = AnalyticsAdmin.AccountSummaries.list({ pageSize: 200 }).accountSummaries || [];
  for (const acc of summaries) {
    for (const p of acc.propertySummaries || []) {
      const streams = AnalyticsAdmin.Properties.DataStreams.list(p.property).dataStreams || [];
      if (streams.some((s) => s.webStreamData && s.webStreamData.measurementId === MEASUREMENT_ID)) {
        cache.setProperty('property', p.property);
        return p.property;
      }
    }
  }
  throw new Error(`No encontré la propiedad de Analytics con ${MEASUREMENT_ID} en esta cuenta.`);
}

function run_(property, body) {
  const r = AnalyticsData.Properties.runReport(body, property);
  return (r.rows || []).map((row) => ({
    d: (row.dimensionValues || []).map((v) => v.value),
    m: (row.metricValues || []).map((v) => Number(v.value)),
  }));
}

function readAnalytics_(property) {
  const metrics = [{ name: 'activeUsers' }, { name: 'newUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }];
  const daily = run_(property, {
    dateRanges: [{ startDate: '30daysAgo', endDate: 'yesterday' }],
    dimensions: [{ name: 'date' }], metrics, orderBys: [{ dimension: { dimensionName: 'date' } }],
  }).map((r) => ({ date: `${r.d[0].slice(0, 4)}-${r.d[0].slice(4, 6)}-${r.d[0].slice(6, 8)}`, users: r.m[0], newUsers: r.m[1], sessions: r.m[2], views: r.m[3] }));
  // Rellena los días sin visitas para que la gráfica no tenga huecos.
  const days = [];
  const tz = Session.getScriptTimeZone();
  for (let i = 30; i >= 1; i--) {
    const key = Utilities.formatDate(new Date(Date.now() - i * 864e5), tz, 'yyyy-MM-dd');
    days.push(daily.find((x) => x.date === key) || { date: key, users: 0, newUsers: 0, sessions: 0, views: 0 });
  }
  const top = (dimension, metric, limit) => run_(property, {
    dateRanges: [{ startDate: '7daysAgo', endDate: 'yesterday' }],
    dimensions: [{ name: dimension }], metrics: [{ name: metric }],
    orderBys: [{ metric: { metricName: metric }, desc: true }], limit,
  }).map((r) => [r.d[0], r.m[0]]);
  const sum = (list, k) => list.reduce((a, x) => a + x[k], 0);
  const last7 = days.slice(-7);
  return {
    days,
    yesterday: days[days.length - 1],
    week: { users: sum(last7, 'users'), sessions: sum(last7, 'sessions'), views: sum(last7, 'views') },
    month: { users: sum(days, 'users'), sessions: sum(days, 'sessions'), views: sum(days, 'views') },
    sources: top('sessionSourceMedium', 'sessions', 10),
    pages: top('pagePath', 'screenPageViews', 10),
    countries: top('country', 'activeUsers', 8),
    devices: top('deviceCategory', 'activeUsers', 4),
  };
}

// ---------- Firestore (REST con la cuenta dueña del proyecto) ----------
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
function headers_() {
  return { Authorization: `Bearer ${ScriptApp.getOAuthToken()}`, 'x-goog-user-project': PROJECT };
}
function firestoreSet_(path, obj) {
  // Se guarda como un solo campo de texto JSON: simple de leer en el panel.
  const res = UrlFetchApp.fetch(`${FS}/${path}`, {
    method: 'patch', contentType: 'application/json', headers: headers_(), muteHttpExceptions: true,
    payload: JSON.stringify({ fields: { json: { stringValue: JSON.stringify(obj) } } }),
  });
  if (res.getResponseCode() >= 300) throw new Error(`Firestore ${res.getResponseCode()}: ${res.getContentText()}`);
}
function readRecipients_() {
  const res = UrlFetchApp.fetch(`${FS}/stats/config`, { headers: headers_(), muteHttpExceptions: true });
  if (res.getResponseCode() === 404) return DEFAULT_RECIPIENTS;
  if (res.getResponseCode() >= 300) throw new Error(`Firestore ${res.getResponseCode()}: ${res.getContentText()}`);
  const values = (((JSON.parse(res.getContentText()).fields || {}).recipients || {}).arrayValue || {}).values || [];
  const list = values.map((v) => v.stringValue).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e || ''));
  return list.length ? list : DEFAULT_RECIPIENTS;
}
function countSubscribers_() {
  // Lee correo y fecha de cada suscripción y cuenta sin las cuentas del equipo.
  const res = UrlFetchApp.fetch(`${FS}:runQuery`, {
    method: 'post', contentType: 'application/json', headers: headers_(), muteHttpExceptions: true,
    payload: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'subscribers' }], select: { fields: [{ fieldPath: 'email' }, { fieldPath: 'createdAt' }] } } }),
  });
  if (res.getResponseCode() >= 300) return { total: null, last24h: null };
  const since = Date.now() - 864e5;
  const rows = JSON.parse(res.getContentText()).filter((r) => r.document).map((r) => r.document.fields || {})
    .filter((f) => !OWN_EMAILS.includes(String((f.email || {}).stringValue || '').toLowerCase()));
  return {
    total: rows.length,
    last24h: rows.filter((f) => f.createdAt && Date.parse(f.createdAt.timestampValue) >= since).length,
  };
}

// ---------- Correo ----------
function emailHtml_(ga) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const table = (title, rows, head) => `<h3 style="margin:22px 0 6px;font:600 15px sans-serif">${title}</h3>
    <table style="border-collapse:collapse;width:100%;font:13px sans-serif">${head ? `<tr>${head.map((h) => `<th style="text-align:left;padding:5px 8px;border-bottom:2px solid #ef5f82">${h}</th>`).join('')}</tr>` : ''}
    ${rows.map((r) => `<tr>${r.map((c) => `<td style="padding:5px 8px;border-bottom:1px solid #eee">${esc(c)}</td>`).join('')}</tr>`).join('') || '<tr><td style="padding:5px 8px;color:#888">Sin datos</td></tr>'}</table>`;
  const y = ga.yesterday;
  const kpi = (n, l) => `<td style="padding:10px;border:1px solid #eee;border-radius:8px;text-align:center"><div style="font:700 24px sans-serif">${n}</div><div style="font:12px sans-serif;color:#666">${l}</div></td>`;
  return `<div style="max-width:640px;margin:auto;color:#222">
    <h2 style="font:700 20px sans-serif;margin:0 0 4px">GatitasXXX · reporte del ${y.date}</h2>
    <p style="font:13px sans-serif;color:#666;margin:0 0 14px">Solo cuenta a quienes aceptan cookies de analítica.</p>
    <table style="width:100%;border-spacing:6px"><tr>${kpi(y.users, 'Visitantes ayer')}${kpi(y.views, 'Páginas vistas ayer')}${kpi(ga.week.users, 'Visitantes 7 días')}${kpi(ga.subscribers.total ?? '—', 'Suscriptores')}</tr></table>
    <p style="font:13px sans-serif">Nuevos suscriptores en 24 h: <b>${ga.subscribers.last24h ?? '—'}</b> · Visitantes 30 días: <b>${ga.month.users}</b></p>
    ${table('Últimos 7 días', ga.days.slice(-7).reverse().map((d) => [d.date, d.users, d.sessions, d.views]), ['Día', 'Visitantes', 'Sesiones', 'Páginas'])}
    ${table('De dónde llegan (7 días)', ga.sources, ['Origen / medio', 'Sesiones'])}
    ${table('Páginas más vistas (7 días)', ga.pages, ['Página', 'Vistas'])}
    ${table('Países (7 días)', ga.countries, ['País', 'Visitantes'])}
    <p style="font:13px sans-serif;margin-top:22px"><a href="${SITE}/panel/#visitas">Abrir el panel</a> · <a href="https://analytics.google.com/analytics/web/">Google Analytics</a></p>
  </div>`;
}
