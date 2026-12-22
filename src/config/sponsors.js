// Patrocinadores directos: anunciantes que pagan a GatitasXXX por aparecer en la portada,
// sin red de anuncios de por medio. Guía: docs/publicidad-en-el-sitio.md.
//
// Para publicar uno, agrega un objeto a SPONSORS y despliega:
//   { id: 'marca', name: 'Marca', url: 'https://marca.com/?utm_source=gatitasxxx',
//     image: '/patrocinadores/marca.webp',   // opcional, 600 × 300, guardada en public/patrocinadores/
//     until: '2027-01-31',                   // último día pagado (hora de México)
//     es: { line: 'Texto corto' }, en: { line: 'Short text' } }
// Al pasar `until` el anuncio desaparece solo. Solo imágenes propias (/patrocinadores/...):
// nunca pegues scripts, píxeles ni imágenes servidas por el anunciante.
export const SPONSORS = [];

// Lugares a la venta en la portada.
export const SPONSOR_SPOTS = 3;

const isHttps = (value) => {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};
const today = (now) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

// Patrocinadores vigentes y válidos, en el orden de la lista.
export function activeSponsors(list = SPONSORS, now = new Date()) {
  const day = today(now);
  return list
    .filter((s) => s.name && isHttps(s.url) && /^\d{4}-\d{2}-\d{2}$/.test(s.until || '') && s.until >= day)
    .slice(0, SPONSOR_SPOTS)
    .map((s) => ({ ...s, image: /^\/patrocinadores\/[\w.-]+$/.test(s.image || '') ? s.image : '' }));
}
