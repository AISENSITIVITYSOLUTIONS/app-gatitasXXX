// Compara los videos de src/config/videos.js con las listas oficiales de borrados de TubeProfit.
// Uso: node scripts/check-tubeprofit.mjs (detrás de un proxy: NODE_USE_ENV_PROXY=1 node ...).
// Termina con código 1 si hay alguno borrado y 2 si no pudo leer alguna lista.
import { Readable } from 'node:stream';
import { createInterface } from 'node:readline';
import { VIDEO_FEEDS } from '../src/config/videos.js';

const SITE_IDS = { proporn: 1, winporn: 2, vivatube: 3, yeptube: 4, hd21: 5, tubeon: 6 };

async function check(site) {
  const ours = new Set(VIDEO_FEEDS[site].items.map((v) => String(v[0])));
  const res = await fetch(`https://www.tubeprofit.com/export/${SITE_IDS[site]}/deleted.csv`);
  if (!res.ok) throw new Error(`${site}: HTTP ${res.status}`);
  const gone = new Set();
  let lines = 0;
  for await (const line of createInterface({ input: Readable.fromWeb(res.body) })) {
    lines++;
    const id = line.slice(0, line.indexOf('|'));
    if (ours.has(id)) gone.add(id);
  }
  if (lines < 2) throw new Error(`${site}: lista vacía`);
  return { site, total: ours.size, gone: [...gone] };
}

const results = await Promise.allSettled(Object.keys(VIDEO_FEEDS).map(check));
let removed = 0, failed = 0;
for (const r of results) {
  if (r.status === 'rejected') { failed++; console.error('No se pudo leer:', r.reason.message); continue; }
  removed += r.value.gone.length;
  console.log(`${r.value.site}: ${r.value.total} revisados, ${r.value.gone.length} por quitar${r.value.gone.length ? `: ${r.value.gone.join(', ')}` : ''}`);
}
process.exit(failed ? 2 : removed ? 1 : 0);
