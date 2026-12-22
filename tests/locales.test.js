import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AFFILIATES, LIVE_TAGS, OFFERS, VIDEO_SITES, offerView, slotText, tagText } from '../src/config/affiliates.js';
import { SITE } from '../src/config/site.js';
import { GUIDES, GUIDES_INDEX } from '../src/content/guides.js';
import { UI } from '../src/i18n.js';
import { unsubscribePath } from '../src/lib/subscribe.js';
import { LOCALES } from '../src/locales/index.js';
import { ALL_PATHS, LANGS, UTILITY_PATHS, advertisePath, guidePageFor, langFromPath, langsFor, legalPageFor, plansPath, translatePath } from '../src/routes.js';

const SCRIPT = { zh: /[\u4e00-\u9fff]/, hi: /[\u0900-\u097f]/, fr: /./ };
// Forma de un texto: mismas claves, listas del mismo largo y mismas funciones que en inglés.
const shape = (v) => Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v;

test('chino, hindi y francés: rutas y vuelta al español', () => {
  assert.deepEqual(LANGS, ['es', 'en', 'zh', 'hi', 'fr']);
  assert.equal(langFromPath('/zh/guides/'), 'zh');
  assert.equal(langFromPath('/hi'), 'hi');
  assert.equal(langFromPath('/fr/terms/'), 'fr');
  assert.equal(langFromPath('/historia/'), 'es');
  assert.equal(legalPageFor('/zh/terms/').key, 'terminos');
  assert.equal(guidePageFor('/hi/guides/live-cams/').key, 'camaras');
  for (const p of ALL_PATHS) for (const l of LANGS) assert.equal(translatePath(translatePath(p, l), langFromPath(p)), p);
  assert.equal(unsubscribePath('hi'), '/hi/unsubscribe/');
  assert.equal(unsubscribePath('xx'), '/baja/');
  assert.equal(advertisePath('zh'), '/zh/advertise/');
});

test('panel y planes solo en español e inglés', () => {
  assert.deepEqual(langsFor('/panel/'), ['es', 'en']);
  assert.equal(translatePath('/panel/', 'zh'), '/zh/');
  assert.equal(plansPath('hi'), '');
  assert.equal(UTILITY_PATHS.some((p) => /^\/(zh|hi|fr)\/(panel|plans)\//.test(p)), false);
});

test('chino, hindi y francés: todos los textos, con la misma forma que en inglés', () => {
  for (const [lang, l] of Object.entries(LOCALES)) {
    const missing = Object.keys(UI.en).filter((k) => !(k in l.ui));
    assert.deepEqual(missing.sort(), ['panel', 'plans'], lang);
    for (const k of Object.keys(l.ui)) assert.deepEqual(shape(l.ui[k]), shape(UI.en[k]), `${lang} ui.${k}`);
    assert.deepEqual(shape(l.ui.advertise.sections(3)), shape(UI.en.advertise.sections(3)));
    assert.equal(l.ui.intro.stats('1', '2').length, UI.en.intro.stats('1', '2').length);
    assert.notEqual(l.ui.age.text, UI.en.age.text);
    for (const s of AFFILIATES) assert.match(slotText(s, lang).description, SCRIPT[lang], s.id);
    for (const o of [...OFFERS, ...VIDEO_SITES]) assert.match(offerView(o, lang).line, SCRIPT[lang], o.id);
    for (const x of LIVE_TAGS) assert.ok(l.tags[x.tag] && tagText(x, lang) === l.tags[x.tag], x.tag);
    assert.ok(SITE.country[lang] && SITE.legalUpdated[lang]);
    assert.match(GUIDES_INDEX[lang].title, SCRIPT[lang]);
    for (const g of GUIDES.filter((x) => x[lang])) {
      assert.ok(g[lang].description.length <= 160, `${g.key} ${lang}`);
      assert.deepEqual(shape(g[lang].sections), shape(g.en.sections), `${g.key} ${lang}`);
    }
  }
});

test('lo que falte traducir sale en inglés', () => {
  assert.equal(slotText({ id: 'nuevo', es: 'a', en: 'b' }, 'zh'), 'b');
  assert.equal(offerView({ id: 'nuevo', name: 'N', es: { tag: 'a' }, en: { tag: 'b' } }, 'hi').tag, 'b');
});

test('chino, hindi y francés: sin palabras que sugieran menores en la oferta', () => {
  const banned = /少女|萝莉|蘿莉|学生妹|女学生|幼|嫩|किशोरी|बच्ची|स्कूल|écoli|lycée|collégien|adolescent|jeunette|fillette/i;
  for (const l of Object.values(LOCALES)) assert.equal(banned.test(JSON.stringify([l.slots, l.tags, l.offers, l.ui.taglines, l.ui.marqueeA])), false);
});

test('las reglas de Firestore aceptan todos los idiomas', () => {
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.equal(rules.split(`lang in [${LANGS.map((l) => `'${l}'`).join(', ')}]`).length - 1, 2);
  for (const l of LANGS) assert.ok(rules.includes(`step('l_${l}')`));
});
