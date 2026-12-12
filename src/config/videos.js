// Videos de la red TubeProfit para la sección «Videos», sacados de la herramienta oficial
// TubeProfit › Export (cuenta fdealbam, aid 21934) el 9-dic-2026: los más nuevos, solo
// canales heterosexuales y sin ninguna etiqueta, título o canal que sugiera menores,
// falta de consentimiento o cámaras ocultas. Las miniaturas y los avances (MP4) se
// cargan desde los servidores de cada sitio; el video completo se ve en el sitio.
// Para renovar la lista: mismo filtro en Export, y copia [VID, duración, miniatura].
export const VIDEO_FEEDS = {
  winporn: { short: 'wnvid.com', pics: 'pics.winporn.com', items: [
    [2563631, '10:12', 5], [2563633, '14:14', 19], [2366715, '9:43', 17], [2428232, '8:42', 13],
    [2492212, '1:11', 18], [2367690, '17:15', 15], [2379198, '9:36', 15], [2558682, '19:50', 16],
    [2215683, '8:26', 4], [2250229, '9:17', 14], [2529861, '9:06', 13], [2488777, '1:16', 18],
  ] },
  hd21: { short: 'h21vid.com', pics: 'pics.hd21.com', items: [
    [2034096, '22:29', 10], [2034079, '11:08', 15], [2034087, '14:08', 14], [2029841, '16:27', 5],
    [1857071, '12:26', 5], [1803403, '16:52', 5], [2034074, '5:56', 3], [1866684, '17:55', 9],
    [1895044, '11:17', 16], [1886947, '16:31', 11], [1798717, '16:50', 5], [1922356, '15:40', 3],
  ] },
  yeptube: { short: 'jepvid.com', pics: 'pics.yeptube.com', items: [
    [1934350, '21:36', 12], [1934236, '12:46', 11], [1746044, '10:48', 12], [1773963, '17:57', 17],
    [1886396, '3:25', 5], [1653496, '21:25', 14], [1842806, '9:55', 15], [1838075, '2:11', 16],
    [1817081, '16:23', 4], [1813672, '9:56', 6], [1906176, '17:00', 2], [1932357, '13:34', 14],
  ] },
};

// Código corto de TubeProfit: el ID del video en base 62 (a-z, A-Z, 0-9).
const B62 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export function shortCode(id) {
  let n = Number(id), s = '';
  do { s = B62[n % 62] + s; n = Math.floor(n / 62); } while (n > 0);
  return s;
}

// Lista lista para mostrar: [{ id, length, url, thumb, trailer }].
export function videosFor(siteId) {
  const feed = VIDEO_FEEDS[siteId];
  if (!feed) return [];
  return feed.items.map(([id, length, tmb]) => ({
    id, length,
    url: `https://${feed.short}/v/${shortCode(id)}`,
    thumb: `https://${feed.pics}/media/videos/tmb/${id}/${tmb}.jpg`,
    trailer: `https://${feed.pics}/media/videos/tmb/${id}/${id}.mp4`,
  }));
}

// Catálogo de la portada: los videos de todos los sitios intercalados (uno de cada sitio
// por turno), cada uno con el id del sitio. `only` limita a un sitio.
export function catalog(siteIds, only = '') {
  const lists = siteIds.filter((s) => !only || s === only).map((s) => videosFor(s).map((v) => ({ ...v, site: s })));
  const out = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}
