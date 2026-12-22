// Compara los videos de src/config/xvideos.js con la lista oficial de borrados de XVideos.
// Uso: node scripts/check-xvideos.mjs [--full]. Sin --full revisa los últimos 7 días.
// Detrás de un proxy: NODE_USE_ENV_PROXY=1 node scripts/check-xvideos.mjs
// Termina con código 1 si hay alguno borrado y 2 si no pudo leer la lista.
import { Readable } from 'node:stream';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { XVIDEOS } from '../src/config/xvideos.js';

const range = process.argv.includes('--full') ? 'full' : 'week';
const url = `https://public-assets.xvideos-cdn.com/webmaster-tools/xvideos.com-deleted-${range}.csv.gz`;
const ours = new Map(XVIDEOS.map((v) => [v[0], v[3]]));
const gone = new Set();
let lines = 0;
try {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const gunzip = createGunzip();
  const input = Readable.fromWeb(res.body);
  input.on('error', (e) => gunzip.destroy(e));
  for await (const line of createInterface({ input: input.pipe(gunzip) })) {
    lines++;
    const id = line.match(/\/video\.([a-z0-9]+)\//)?.[1];
    if (id && ours.has(id)) gone.add(id);
  }
  if (!lines) throw new Error('lista vacía');
} catch (error) {
  console.error('No se pudo leer la lista de borrados:', error.message);
  process.exit(2);
}
for (const id of gone) console.log(`BORRADO ${id}: ${ours.get(id)}`);
console.log(`${ours.size} videos revisados contra ${lines} borrados: ${gone.size} por quitar.`);
process.exit(gone.size ? 1 : 0);
