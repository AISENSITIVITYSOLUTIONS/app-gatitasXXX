import test from 'node:test';
import assert from 'node:assert/strict';
import { XVIDEOS, xvideosList } from '../src/config/xvideos.js';
import { UI } from '../src/i18n.js';
import { legalPageFor } from '../src/routes.js';

test('videos de XVideos: reproductor oficial, ids únicos y títulos limpios', () => {
  const list = xvideosList();
  assert.equal(new Set(XVIDEOS.map((v) => v[0])).size, XVIDEOS.length);
  const banned = /\b(teens?|young|girls?|school\w*|student|college|barely|petite|tiny|step\w*|daughter|sister|brother|daddy|mom|family|forced?|rape|drunk|sleep\w*|hidden|spy|leaked|18|19)\b|&#/i;
  for (const v of list) {
    assert.match(v.embed, /^https:\/\/www\.xvideos\.com\/embedframe\/[a-z0-9]+$/);
    assert.match(v.thumb, /^https:\/\/[a-z0-9.-]+-cdn\.com\/\S+\.jpg$/);
    assert.match(v.length, /^\d+:\d\d$/);
    assert.ok(v.channel && !banned.test(v.title), v.title);
  }
});

test('la sección tiene textos y enlace de reporte en todos los idiomas', () => {
  for (const [lang, ui] of Object.entries(UI)) {
    assert.deepEqual(Object.keys(ui.xv), Object.keys(UI.es.xv), lang);
    const page = legalPageFor(ui.xv.reportPath);
    assert.equal(page?.key, 'reportar'); assert.equal(page.lang, lang);
  }
});
