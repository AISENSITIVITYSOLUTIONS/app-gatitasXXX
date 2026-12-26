import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { AFFILIATES, OFFERS, VIDEO_SITES, offerView, slotMode } from '../src/config/affiliates.js';
import { ALL_PATHS, langFromPath, legalPageFor, normalizePath, translatePath } from '../src/routes.js';
import { UI } from '../src/i18n.js';
import { readAgeConfirmation, saveAgeConfirmation } from '../src/lib/age.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const DAY = 864e5;

test('la edad no se da por confirmada sin registro, y caduca', () => {
  const s = memory();
  assert.equal(readAgeConfirmation(30, s), false);
  saveAgeConfirmation(s, 1_000 * DAY);
  assert.equal(readAgeConfirmation(30, s, 1_000 * DAY + 29 * DAY), true);
  assert.equal(readAgeConfirmation(30, s, 1_000 * DAY + 31 * DAY), false);
  s.setItem('gx-age-confirmed', 'basura');
  assert.equal(readAgeConfirmation(30, s), false);
  assert.equal(readAgeConfirmation(30, { getItem() { throw new Error('bloqueado'); } }), false);
});

test('espacios de afiliado: solo https, y el código va aislado en /zonas/', () => {
  assert.deepEqual(slotMode({ id: 'x', link: '', widgetUrl: '', adCode: '' }).empty, true);
  assert.equal(slotMode({ id: 'x', link: 'javascript:alert(1)' }).empty, true);
  assert.equal(slotMode({ id: 'x', link: 'http://inseguro.test' }).link, '');
  const w = slotMode({ id: 'x', widgetUrl: 'https://widget.test/a' });
  assert.equal(w.frame, 'https://widget.test/a');
  assert.equal(w.sandboxed, false);
  const c = slotMode({ id: 'tp', adCode: '<script src="https://ads.test/a.js"></script>' });
  assert.equal(c.frame, '/zonas/tp.html');
  assert.equal(c.sandboxed, true);
});

test('los tres programas están configurados con ancla única', () => {
  assert.deepEqual(AFFILIATES.map((a) => a.id).sort(), ['crakrevenue', 'stripcash', 'tubeprofit']);
  assert.equal(new Set(AFFILIATES.map((a) => a.anchor)).size, 3);
});

test('rutas legales', () => {
  assert.equal(normalizePath('/terminos'), '/terminos/');
  assert.equal(normalizePath('/'), '/');
  assert.equal(legalPageFor('/2257').key, '2257');
  assert.equal(legalPageFor('/en/terms').key, 'terminos');
  assert.equal(legalPageFor('/en/terms').lang, 'en');
  assert.equal(legalPageFor('/en/'), null);
  assert.equal(legalPageFor('/'), null);
  assert.equal(legalPageFor('/otra/'), null);
});

test('versión en inglés: rutas, traducción de rutas y textos completos', () => {
  assert.equal(langFromPath('/en/'), 'en');
  assert.equal(langFromPath('/en/privacy/'), 'en');
  assert.equal(langFromPath('/enlace/'), 'es');
  assert.equal(langFromPath('/'), 'es');
  assert.equal(translatePath('/terminos/', 'en'), '/en/terms/');
  assert.equal(translatePath('/en/report/', 'es'), '/reportar/');
  assert.equal(translatePath('/', 'en'), '/en/');
  assert.equal(ALL_PATHS.length, 58);
  assert.equal(new Set(ALL_PATHS).size, 58);
  // Toda clave de la interfaz existe en los dos idiomas.
  assert.deepEqual(Object.keys(UI.en).sort(), Object.keys(UI.es).sort());
  assert.deepEqual(Object.keys(UI.en.age).sort(), Object.keys(UI.es.age).sort());
  for (const slot of AFFILIATES) for (const k of ['eyebrow', 'nav', 'title', 'description', 'cta']) {
    assert.ok(slot.es[k] && slot.en[k], `${slot.id}.${k}`);
  }
});

test('ofertas: exactamente 10, ids únicos, textos en los dos idiomas, solo https', () => {
  assert.equal(OFFERS.length, 10);
  assert.equal(new Set(OFFERS.map((o) => o.id)).size, 10);
  for (const o of OFFERS) for (const lang of ['es', 'en']) {
    const v = offerView(o, lang);
    assert.ok(v.name && v.tag && v.line, `${o.id} ${lang}`);
  }
  const v = offerView({ ...OFFERS[0], loginUrl: '', link: 'javascript:alert(1)', image: 'http://x.test/a.png' });
  assert.equal(v.href, '');
  assert.equal(v.image, '/portadas/stripchat.webp');
  for (const o of OFFERS) assert.ok(existsSync(new URL(`../public/portadas/${o.id}.webp`, import.meta.url)), `portada de ${o.id}`);
  assert.equal(offerView({ ...OFFERS[0], image: 'https://aff.test/b.png' }).image, 'https://aff.test/b.png');
  assert.equal(offerView(VIDEO_SITES[0]).image, '');
  assert.equal(offerView({ ...OFFERS[0], link: 'https://aff.test/x' }).href, 'https://aff.test/x');
});

test('ninguna palabra que sugiera menores en textos propios', () => {
  const banned = /\b(teen|teens|colegiala|jovencita|schoolgirl|barely|lolita|underage|young girl|niña|menorcita)\b/i;
  const texts = JSON.stringify([AFFILIATES, OFFERS, UI.es.taglines, UI.en.taglines, UI.es.marqueeA, UI.en.marqueeA]);
  assert.equal(banned.test(texts), false);
});

test('cuentas: los errores de Firebase tienen texto en los dos idiomas', async () => {
  const { errorKey } = await import('../src/lib/auth.js');
  const codes = ['auth/email-already-in-use', 'auth/invalid-credential', 'auth/weak-password', 'auth/popup-blocked', 'auth/requires-recent-login', 'gx/not-configured', 'otro'];
  for (const lang of ['es', 'en']) for (const c of codes) assert.ok(UI[lang].auth.errors[errorKey({ code: c })], `${lang} ${c}`);
  const { authConfigured } = await import('../src/config/firebase.js');
  assert.equal(typeof authConfigured(), 'boolean');
});

test('sección de videos: sitios de TubeProfit con enlace https y textos en los dos idiomas', () => {
  assert.ok(VIDEO_SITES.length >= 3);
  for (const o of VIDEO_SITES) for (const lang of ['es', 'en']) {
    const v = offerView(o, lang);
    assert.match(v.href, /^https:\/\//);
    assert.ok(v.tag && v.line);
  }
  assert.equal(offerView({ ...VIDEO_SITES[0], link: 'https://aff.test/v' }).href, 'https://aff.test/v');
  assert.equal(offerView({ ...VIDEO_SITES[0], link: 'https://aff.test/v' }).affiliate, true);
  assert.equal(offerView(VIDEO_SITES[0]).affiliate, false);
});

test('videos de TubeProfit: código corto en base 62 y enlaces https de cada sitio', async () => {
  const { shortCode, videosFor, VIDEO_FEEDS } = await import('../src/config/videos.js');
  assert.equal(shortCode(44798), 'lOI');
  assert.equal(shortCode(2563619), 'kU4R');
  assert.equal(shortCode(1), 'b');
  for (const site of VIDEO_SITES) {
    assert.ok(VIDEO_FEEDS[site.id], site.id);
    for (const v of videosFor(site.id)) {
      assert.match(v.url, /^https:\/\/[a-z0-9]+vid\.com\/v\/[A-Za-z0-9]+$/);
      assert.match(v.thumb, /^https:\/\/pics\./);
    }
  }
});

test('guías: rutas en los dos idiomas, traducción y sin palabras que sugieran menores', async () => {
  const { GUIDES, GUIDES_INDEX } = await import('../src/content/guides.js');
  const { guidePageFor } = await import('../src/routes.js');
  assert.equal(guidePageFor('/guias').key, 'index');
  assert.equal(guidePageFor('/en/guides/privacy').key, 'privacidad');
  assert.equal(guidePageFor('/'), null);
  assert.equal(translatePath('/guias/camaras-en-vivo/', 'en'), '/en/guides/live-cams/');
  assert.equal(translatePath('/en/guides/', 'es'), '/guias/');
  for (const g of GUIDES) for (const lang of ['es', 'en']) {
    assert.ok(g[lang].title && g[lang].description && g[lang].sections.length, `${g.key} ${lang}`);
    assert.ok(g[lang].description.length <= 160, `${g.key} ${lang} descripción larga`);
  }
  const banned = /\b(teen|teens|colegiala|jovencita|schoolgirl|barely|lolita|underage|young girl|niña|menorcita)\b/i;
  assert.equal(banned.test(JSON.stringify([GUIDES, GUIDES_INDEX])), false);
});

test('boletín: correos, tokens, métricas y CSV', async () => {
  const { validEmail, cleanEmail, newToken, validToken, summarize, toCsv, unsubscribeUrl, isAdmin } = await import('../src/lib/subscribe.js');
  assert.equal(validEmail(' Ana@Correo.MX '), true);
  assert.equal(cleanEmail(' Ana@Correo.MX '), 'ana@correo.mx');
  assert.equal(validEmail('sin-arroba.com'), false);
  assert.equal(validEmail('a@b'), false);
  const tok = newToken();
  assert.equal(validToken(tok), true);
  assert.notEqual(newToken(), tok);
  assert.equal(validToken('abc'), false);
  assert.match(unsubscribeUrl(tok, 'en'), /\/en\/unsubscribe\/\?t=[a-f0-9]{32}$/);
  assert.equal(isAdmin({ email: 'Murrieta.Filipo@gmail.com' }), true);
  assert.equal(isAdmin({ email: 'otra@gmail.com' }), false);
  assert.equal(isAdmin(null), false);
  const now = new Date(2026, 11, 10, 20, 0);
  const at = (d, h = 12) => new Date(2026, 11, d, h);
  const subs = [
    { id: 'a'.repeat(32), email: 'x@y.mx', lang: 'es', source: '/', createdAt: at(10) },
    { id: 'b'.repeat(32), email: 'x@y.mx', lang: 'es', source: '/guias/', createdAt: at(9) },
    { id: 'c'.repeat(32), email: 'z@y.com', lang: 'en', source: '/en/', createdAt: at(1) },
    { id: 'd'.repeat(32), email: 'w@y.com', lang: 'en', source: '/en/', createdAt: new Date(2026, 9, 1) },
  ];
  const m = summarize(subs, [{ lang: 'es', createdAt: at(10, 9) }], now);
  assert.equal(m.total, 4);
  assert.equal(m.unique, 3);
  assert.equal(m.today, 1);
  assert.equal(m.last7, 2);
  assert.equal(m.last30, 3);
  assert.equal(m.bajas30, 1);
  assert.equal(m.byDay.length, 30);
  assert.equal(m.byDay.at(-1).subs, 1);
  assert.deepEqual(m.bySource[0], ['/en/', 2]);
  const csv = toCsv(subs).split('\n');
  assert.equal(csv[0], 'email,idioma,pagina,fecha,enlace_baja');
  assert.equal(csv.length, 5);
  assert.ok(csv[1].includes('/en/unsubscribe/?t='));
});

test('páginas de servicio: baja y panel fuera del sitemap', async () => {
  const { utilityPageFor, UTILITY_PATHS, translatePath } = await import('../src/routes.js');
  assert.equal(utilityPageFor('/baja').key, 'baja');
  assert.equal(utilityPageFor('/en/unsubscribe/').lang, 'en');
  assert.equal(utilityPageFor('/panel/').key, 'panel');
  assert.equal(translatePath('/baja/', 'en'), '/en/unsubscribe/');
  for (const p of UTILITY_PATHS) assert.equal(ALL_PATHS.includes(p), false);
  assert.deepEqual(Object.keys(UI.en.sub).sort(), Object.keys(UI.es.sub).sort());
  assert.deepEqual(Object.keys(UI.en.panel).sort(), Object.keys(UI.es.panel).sort());
  assert.deepEqual(Object.keys(UI.en.unsub).sort(), Object.keys(UI.es.unsub).sort());
});

test('panel de admin: estado de afiliados, guías y usuarios', async () => {
  const { affiliateStatus, guideList, memberStats } = await import('../src/lib/admin.js');
  const a = affiliateStatus();
  assert.equal(a.total, AFFILIATES.length + OFFERS.length + VIDEO_SITES.length);
  assert.ok(a.active >= 0 && a.active <= a.total);
  assert.ok(guideList().items.length >= 3);
  const now = new Date(2026, 11, 11, 12);
  const s = memberStats([
    { provider: 'google', createdAt: new Date(2026, 11, 10), lastLogin: new Date(2026, 11, 11) },
    { provider: 'password', createdAt: new Date(2026, 10, 1), lastLogin: new Date(2026, 10, 2) },
  ], now);
  assert.deepEqual(s, { total: 2, new7: 1, new30: 1, active7: 1, google: 1, facebook: 0 });
  assert.deepEqual(Object.keys(UI.en.panel.tabs).sort(), Object.keys(UI.es.panel.tabs).sort());
});

test('analytics: ID válido y consentimiento guardado', async () => {
  const { analyticsConfigured, readConsent, saveConsent } = await import('../src/lib/analytics.js');
  assert.equal(analyticsConfigured(), true);
  const s = memory();
  assert.equal(readConsent(s), null);
  saveConsent('granted', s);
  assert.equal(readConsent(s), 'granted');
  s.setItem('gx-analytics-consent', 'otro');
  assert.equal(readConsent(s), null);
  assert.deepEqual(Object.keys(UI.en.cookies).sort(), Object.keys(UI.es.cookies).sort());
});

test('reporte diario: destinatarios limpios y sin repetir', async () => {
  const { cleanRecipients } = await import('../src/lib/admin.js');
  assert.deepEqual(cleanRecipients([' FDealbam@gmail.com ', 'fdealbam@gmail.com', 'malo', '', 'otra@correo.mx']), ['fdealbam@gmail.com', 'otra@correo.mx']);
  assert.equal(cleanRecipients(Array.from({ length: 15 }, (_, i) => `a${i}@b.mx`)).length, 10);
  assert.ok(UI.es.panel.tabs.visitas && UI.en.panel.tabs.visitas);
});

test('cuentas del equipo fuera de los conteos y de Analytics', async () => {
  const { isOwn, markInternal, isInternal } = await import('../src/lib/analytics.js');
  assert.equal(isOwn(' Murrieta.Filipo@gmail.com'), true);
  assert.equal(isOwn('fdealbam@gmail.com'), true);
  assert.equal(isOwn('otra@gmail.com'), false);
  const s = memory();
  assert.equal(isInternal(s), false);
  markInternal(s);
  assert.equal(isInternal(s), true);
});

test('compartir: enlaces con UTM y solo redes https conocidas', async () => {
  const { taggedUrl, shareLinks, socialLink } = await import('../src/lib/share.js');
  assert.equal(taggedUrl('/guias/', 'x'), 'https://gatitasxxx18.com/guias/?utm_source=x&utm_medium=share');
  const links = shareLinks('/', 'Hola');
  assert.deepEqual(links.map((l) => l.id), ['x', 'telegram', 'whatsapp']);
  for (const l of links) assert.ok(l.href.startsWith('https://'));
  assert.equal(socialLink('https://x.com/GatitasXXX18', 'x.com'), 'https://x.com/GatitasXXX18');
  assert.equal(socialLink('', 't.me'), '');
  assert.equal(socialLink('javascript:alert(1)', 't.me'), '');
  assert.equal(socialLink('https://t.me/', 't.me'), '');
});

import { adLandingUrl, AD_NETWORKS } from '../src/config/ads.js';
import { captureAttribution, gaCampaignParams, withSubId } from '../src/lib/attribution.js';

test('enlaces de campaña por red con utm_medium=paid y macro sin codificar', () => {
  for (const n of AD_NETWORKS) {
    const url = adLandingUrl(n.id);
    assert.match(url, new RegExp(`utm_source=${n.id}&utm_medium=paid&utm_campaign=prueba-mx&cid=\\{`));
    assert.ok(url.endsWith(n.clickMacro));
  }
});

test('la atribución se guarda en la visita, ignora macros sin reemplazar y pasa el cid como sub-ID', () => {
  const s = memory();
  assert.equal(captureAttribution('?foo=1', s), null);
  const d = captureAttribution('?utm_source=exoclick&utm_medium=paid&utm_campaign=prueba-mx&cid=abc123', s);
  assert.deepEqual(d, { utm_source: 'exoclick', utm_medium: 'paid', utm_campaign: 'prueba-mx', cid: 'abc123' });
  assert.deepEqual(captureAttribution('?utm_source=otra', s), d, 'gana la primera llegada');
  assert.deepEqual(gaCampaignParams(d), { campaign_source: 'exoclick', campaign_medium: 'paid', campaign_name: 'prueba-mx' });
  assert.equal(captureAttribution('?utm_source=x&cid={click_id}', memory()).cid, undefined);
  const p = { 'go.example.com': 'sourceId' };
  assert.equal(withSubId('https://go.example.com/?userId=1', d, p), 'https://go.example.com/?userId=1&sourceId=abc123');
  assert.equal(withSubId('https://otro.com/', d, p), 'https://otro.com/');
  assert.equal(withSubId('https://go.example.com/', {}, p), 'https://go.example.com/');
});

test('patrocinadores: solo vigentes, https e imágenes propias; página en los dos idiomas', async () => {
  const { activeSponsors, SPONSOR_SPOTS } = await import('../src/config/sponsors.js');
  const { utilityPageFor, advertisePath } = await import('../src/routes.js');
  const now = new Date('2027-01-31T20:00:00-06:00');
  const ok = { id: 'a', name: 'A', url: 'https://a.test/', until: '2027-01-31', image: '/patrocinadores/a.webp' };
  assert.deepEqual(activeSponsors([ok], now), [ok], 'el último día pagado sigue visible en hora de México');
  assert.equal(activeSponsors([ok], new Date('2027-02-01T00:30:00-06:00')).length, 0);
  assert.equal(activeSponsors([{ ...ok, url: 'http://a.test/' }, { ...ok, url: 'javascript:alert(1)' }, { ...ok, until: '' }], now).length, 0);
  assert.equal(activeSponsors([{ ...ok, image: 'https://cdn.test/a.png' }], now)[0].image, '');
  assert.equal(activeSponsors(Array(5).fill(ok), now).length, SPONSOR_SPOTS);
  assert.equal(utilityPageFor('/anunciate').key, 'anunciate');
  assert.equal(translatePath('/anunciate/', 'en'), advertisePath('en'));
  assert.deepEqual(Object.keys(UI.en.advertise).sort(), Object.keys(UI.es.advertise).sort());
});

test('textos del aviso «Anúnciate» en todos los idiomas', async () => {
  const { LANGS: langs } = await import('../src/routes.js');
  for (const lang of langs) {
    const n = UI[lang].adNotice;
    assert.deepEqual(Object.keys(n).sort(), Object.keys(UI.es.adNotice).sort());
    assert.ok(Object.values(n).every(Boolean), lang);
    assert.match(n.title, /GatitasXXX/);
  }
});
