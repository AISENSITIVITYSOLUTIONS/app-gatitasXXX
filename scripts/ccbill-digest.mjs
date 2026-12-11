// Genera el formDigest de cada plan para CCBill (MD5 de precio, días, moneda y la «salt»).
// Uso (la salt está en CCBill Admin › Account Info › Encryption/Salt; NO la subas a GitHub):
//   CCBILL_SALT=tu_salt node scripts/ccbill-digest.mjs
// Copia cada valor en `digest` del plan en src/config/plans.js.
import { createHash } from 'node:crypto';
import { CCBILL, PLANS, digestInput } from '../src/config/plans.js';

const salt = process.env.CCBILL_SALT;
if (!salt) { console.error('Falta CCBILL_SALT. Ej.: CCBILL_SALT=abc123 node scripts/ccbill-digest.mjs'); process.exit(1); }
for (const plan of PLANS) {
  const digest = createHash('md5').update(digestInput(plan, CCBILL, salt)).digest('hex');
  console.log(`${plan.id.padEnd(7)} digest: '${digest}'`);
}
