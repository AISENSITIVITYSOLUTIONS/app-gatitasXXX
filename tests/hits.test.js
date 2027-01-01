import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLICK_KEYS, HUMAN_KEYS, VISIT_KEYS, dayKey, hitFields, pageOf, programOf, sourceOf } from '../src/lib/hits.js';
import { summarizeHits } from '../src/lib/admin.js';
import { OFFERS, offerView } from '../src/config/affiliates.js';

test('origen de la visita: utm primero, luego el sitio que la mandó', () => {
  assert.equal(sourceOf('bluesky', 'https://www.google.com/', 'gatitasxxx18.com'), 'bluesky');
  assert.equal(sourceOf('', 'https://www.google.com.mx/', 'gatitasxxx18.com'), 'google');
  assert.equal(sourceOf('', 'https://t.co/abc', 'gatitasxxx18.com'), 'x');
  assert.equal(sourceOf('', 'https://web.telegram.org/', 'gatitasxxx18.com'), 'telegram');
  assert.equal(sourceOf('', 'https://old.reddit.com/r/x', 'gatitasxxx18.com'), 'reddit');
  assert.equal(sourceOf('', '', 'gatitasxxx18.com'), 'direct');
  assert.equal(sourceOf('', 'https://gatitasxxx18.com/guias/', 'gatitasxxx18.com'), 'direct');
  assert.equal(sourceOf('', 'https://algo.test/', 'gatitasxxx18.com'), 'other');
  assert.equal(sourceOf('whatsapp', '', 'x'), 'whatsapp');
  assert.equal(sourceOf('', 'https://web.whatsapp.com/', 'x'), 'whatsapp');
  assert.equal(sourceOf('', 'https://yandex.com.tr/', 'x'), 'yandex');
  assert.equal(sourceOf('', 'https://ya.ru/', 'x'), 'yandex');
  assert.equal(sourceOf('', 'https://notyandex.com/', 'x'), 'other');
  assert.equal(sourceOf('newsletter', '', 'x'), 'other');
});

test('sección de la página', () => {
  assert.equal(pageOf('/', true), 'gate');
  assert.equal(pageOf('/en/', false), 'home');
  assert.equal(pageOf('/guias/camaras-en-vivo/', false), 'guides');
  assert.equal(pageOf('/en/privacy/', false), 'legal');
  assert.equal(pageOf('/planes/', false), 'plans');
  assert.equal(pageOf('/zh/', true), 'gate');
  assert.equal(pageOf('/hi/guides/privacy/', false), 'guides');
  assert.equal(pageOf('/zh/terms/', false), 'legal');
});

test('campos que suma: siempre conocidos por las reglas y a lo más 6', () => {
  const first = hitFields({ path: '/en/', gated: true, newSession: true, source: 'x', mobile: true });
  assert.deepEqual(first, ['v', 'p_gate', 's', 'src_x', 'd_mobile', 'l_en']);
  assert.ok(hitFields({ path: '/hi/', newSession: true, source: 'x' }).includes('l_hi'));
  assert.deepEqual(hitFields({ path: '/guias/', gated: false, newSession: false, source: 'direct', mobile: false }), ['v', 'p_guides']);
  for (const f of first) assert.ok(VISIT_KEYS.includes(f));
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  for (const k of [...VISIT_KEYS, ...HUMAN_KEYS, ...CLICK_KEYS]) assert.ok(rules.includes(`'${k}'`), `falta ${k} en firestore.rules`);
  assert.match(dayKey(new Date('2026-12-15T05:00:00Z')), /^2026-12-14$/);
});

test('resumen del panel: totales y repartos de 7 días', () => {
  const now = new Date('2026-12-15T18:00:00Z');
  const h = summarizeHits([
    { day: '2026-12-15', v: 5, s: 3, src_x: 2, src_direct: 1, p_home: 5 },
    { day: '2026-12-14', v: 4, s: 2, src_x: 1, src_google: 1, p_gate: 2, p_guides: 2 },
    { day: '2026-11-01', v: 99, s: 99 },
  ], 30, now);
  assert.equal(h.series.length, 30);
  assert.deepEqual(h.today, { views: 5, sessions: 3, humans: null });
  assert.deepEqual(h.yesterday, { views: 4, sessions: 2, humans: null });
  assert.deepEqual(h.week, { views: 9, sessions: 5, humans: null });
  assert.deepEqual(h.sources[0], ['x', 3]);
});

test('personas: solo desde el primer día completo; antes queda sin dato', () => {
  const h = summarizeHits([
    { day: '2026-12-29', v: 9, s: 8, h: 3, h_src_google: 2, h_src_yandex: 1, src_direct: 5 },
    { day: '2026-12-27', v: 4, s: 4, h: 1, h_src_direct: 1 },
  ], 30, new Date('2026-12-29T18:00:00Z'));
  assert.equal(h.today.humans, 3);
  assert.equal(h.yesterday.humans, 0);
  assert.equal(h.week.humans, 3);
  assert.equal(h.series.at(-3).humans, null);
  assert.deepEqual(h.humanSources, [['google', 2], ['yandex', 1]]);
  assert.deepEqual(h.sources, [['direct', 5]]);
  assert.equal(summarizeHits([], 30, new Date('2026-12-20T18:00:00Z')).week.humans, null);
});

test('clics: a qué programa lleva cada enlace', () => {
  assert.equal(programOf('https://go.whitetrafsa.com/api/goToTheTag?tag=girls&userId=x'), 'stripchat');
  assert.equal(programOf('https://go.septaent.com/api/goToTheTag?tag=girls&userId=x'), 'stripchat');
  assert.equal(programOf('https://www.hd21.com/video/1'), 'tubeprofit');
  assert.equal(programOf('https://jerkmate.com/'), 'unpaid');
  assert.equal(programOf('https://patrocinador.test/'), 'other');
  assert.equal(programOf('nada'), 'other');
  const offers = [{ program: 'CrakRevenue (AI)', link: 'https://t.test/abc?aff=1' }, { program: 'Chaturbate Affiliates', link: 'https://chaturbate.com/in/?c=1', loginUrl: 'https://chaturbate.com/' }];
  assert.equal(programOf('https://t.test/abc?aff=1&sub=2', offers), 'crakrevenue');
  assert.equal(programOf('https://chaturbate.com/in/?c=1', offers), 'chaturbate');
  assert.equal(programOf('https://chaturbate.com/', offers), 'unpaid');
  const h = summarizeHits([{ day: '2026-12-29', c: 2, c_to_stripchat: 2, c_src_telegram: 2 }], 30, new Date('2026-12-29T18:00:00Z'));
  assert.deepEqual([h.clicks, h.clickSources, h.sources], [[['stripchat', 2]], [['telegram', 2]], []]);
});

test('la etiqueta de Chaturbate lleva el código de afiliado y se cuenta como chaturbate', () => {
  const offer = OFFERS.find((o) => o.id === 'chaturbate');
  const url = new URL(offer.link);
  assert.equal(url.hostname, 'chaturbate.com');
  assert.equal(url.searchParams.get('campaign'), 'OpGlq');
  assert.equal(url.searchParams.has('room'), false);
  assert.equal(programOf(offer.link, OFFERS), 'chaturbate');
});

test('las ofertas de CrakRevenue llevan su enlace, sin ventanas emergentes, y se cuentan en su programa', () => {
  for (const id of ['jerkmate', 'bongacams', 'flirt4free', 'citas', 'ia', 'juegos']) {
    const o = OFFERS.find((x) => x.id === id);
    const u = new URL(o.link);
    assert.equal(u.pathname.split('/')[1], '430240', id);
    assert.equal(u.searchParams.has('po'), false, id);
    assert.equal(programOf(o.link), 'crakrevenue', id);
  }
  const view = (id) => offerView(OFFERS.find((x) => x.id === id));
  assert.equal(view('bongacams').image, '');
  assert.equal(view('jerkmate').official, true);
});
