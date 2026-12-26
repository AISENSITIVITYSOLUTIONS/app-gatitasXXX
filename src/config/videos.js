// Videos de la red TubeProfit para el catálogo de la portada, sacados de la herramienta oficial
// TubeProfit › Export (cuenta fdealbam, aid 21934) el 12-dic-2026: 24 por sitio, de 3 minutos o
// más. Se descartan los videos cuyo título o canales sugieran menores, familia, falta de
// consentimiento, cámaras ocultas, animación, celebridades o contenido no heterosexual.
// Las miniaturas y los avances (MP4) se cargan desde los servidores de cada sitio; el video
// completo se ve en el sitio. TubeProfit paga por las visitas que llegan desde el dominio
// verificado (gatitasxxx18.com), sin enlaces especiales.
import { rotate, rotationTurn } from '../lib/rotation.js';

// Videos de cada sitio que entran por turno en la primera vista (6 sitios x 8 = 48).
export const PER_TURN = 8;

export const VIDEO_FEEDS = {
  winporn: { short: 'wnvid.com', pics: 'pics.winporn.com', items: [
    [2216492, '11:03', 5], [2548541, '15:24', 19], [2411217, '16:14', 20], [2175234, '7:59', 2],
    [2225201, '18:37', 19], [2286554, '6:53', 10], [2353535, '9:03', 14], [2549752, '6:51', 4],
    [2365512, '9:33', 12], [2279103, '8:54', 19], [2545393, '13:16', 12], [2450636, '12:11', 3],
    [2479783, '15:47', 11], [2335628, '14:18', 5], [2553079, '3:47', 17], [2494093, '4:15', 5],
    [2544084, '25:02', 4], [2370948, '28:43', 17], [2172940, '5:38', 4], [2564509, '4:55', 15],
    [2379651, '8:38', 4], [2299171, '5:31', 18], [2560706, '4:10', 16], [2525687, '8:00', 3],
  ] },
  hd21: { short: 'h21vid.com', pics: 'pics.hd21.com', items: [
    [1881158, '8:16', 4], [1738508, '16:19', 13], [2034937, '7:03', 20], [2025999, '5:29', 16],
    [1898229, '3:05', 20], [1980302, '25:48', 11], [1841250, '14:47', 20], [1935043, '3:48', 19],
    [1938560, '11:43', 20], [2034930, '10:12', 3], [1892386, '4:50', 19], [1823574, '9:55', 20],
    [2034927, '3:36', 14], [2020818, '10:00', 3], [1777116, '3:14', 11], [1572591, '10:05', 15],
    [1751971, '3:23', 12], [2034357, '12:07', 15], [2010279, '10:38', 16], [1925966, '9:27', 4],
    [1900304, '7:20', 20], [1787153, '4:22', 19], [1801124, '8:10', 12], [1976241, '11:48', 14],
  ] },
  yeptube: { short: 'jepvid.com', pics: 'pics.yeptube.com', items: [
    [1905106, '6:47', 10], [1818438, '19:04', 15], [1918665, '6:24', 15], [1844140, '7:46', 5],
    [1881633, '8:43', 20], [1719745, '7:35', 13], [1887023, '7:33', 19], [1915585, '3:20', 20],
    [1602498, '5:53', 3], [1705906, '10:55', 9], [1925141, '11:08', 11], [1592443, '13:38', 11],
    [1918313, '5:22', 13], [1867470, '7:38', 18], [1778064, '5:55', 12], [1929704, '9:21', 12],
    [1911029, '19:44', 19], [1622373, '6:07', 12], [1904921, '7:35', 11], [1927845, '7:00', 20],
    [1927141, '11:56', 15], [1600599, '15:52', 12], [1912920, '15:31', 16], [1682641, '9:18', 12],
  ] },
  proporn: { short: 'prpvid.com', pics: 'pics.proporn.com', items: [
    [2373868, '17:39', 15], [2517002, '4:31', 12], [2558783, '7:38', 11], [2558779, '4:58', 14],
    [2558780, '9:55', 13], [2544308, '6:59', 3], [2326227, '13:33', 9], [2425493, '19:11', 12],
    [2343615, '8:48', 11], [2540658, '16:13', 15], [2447309, '8:11', 16], [2501680, '10:17', 11],
    [2532576, '15:10', 9], [2549995, '14:52', 5], [2535786, '8:00', 16], [2335363, '7:07', 16],
    [2460151, '4:04', 16], [2341396, '8:57', 16], [2447265, '10:40', 2], [2511344, '10:29', 14],
    [2549954, '8:27', 11], [2225628, '9:51', 5], [2484423, '16:34', 16], [2405772, '18:37', 15],
  ] },
  vivatube: { short: 'vvtvid.com', pics: 'pics.vivatube.com', items: [
    [2240509, '16:53', 14], [2122381, '9:33', 20], [2130306, '17:55', 16], [2273735, '12:18', 6],
    [2269261, '9:11', 14], [2285840, '27:19', 4], [2316570, '29:55', 17], [1954699, '19:25', 14],
    [2010700, '16:52', 15], [2314331, '19:17', 12], [2109810, '6:46', 12], [2326060, '13:09', 19],
    [2317067, '6:29', 10], [2317475, '8:29', 4], [2326058, '6:53', 20], [2326061, '4:58', 14],
    [2140509, '18:36', 15], [2062846, '7:47', 12], [2075566, '17:31', 4], [2277845, '15:46', 20],
    [2122808, '9:11', 5], [2326053, '4:55', 17], [2307755, '4:06', 15], [2290871, '17:24', 19],
  ] },
  tubeon: { short: 'tbnvid.com', pics: 'pics.tubeon.com', items: [
    [2016112, '7:03', 12], [1794666, '8:35', 20], [1964795, '5:16', 16], [1799392, '9:35', 10],
    [1966511, '9:44', 2], [1662576, '10:42', 15], [1801406, '9:11', 19], [1693266, '6:43', 15],
    [1714916, '18:10', 13], [2013366, '8:33', 10], [2016107, '7:38', 14], [2016102, '4:58', 13],
    [1741970, '18:18', 3], [2016101, '8:14', 15], [1776567, '18:50', 11], [1969494, '18:11', 12],
    [1711724, '20:25', 17], [1783545, '9:10', 19], [1691435, '9:07', 13], [1998037, '19:23', 18],
    [2009360, '3:41', 10], [1993857, '8:01', 4], [1943408, '15:53', 12], [2012521, '3:55', 18],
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
// por turno), cada uno con el id del sitio. `only` limita a un sitio. El orden rota solo cada
// 3 días (src/lib/rotation.js).
export function catalog(siteIds, only = '', turn = rotationTurn()) {
  const lists = siteIds.filter((s) => !only || s === only).map((s) => rotate(videosFor(s), PER_TURN, turn).map((v) => ({ ...v, site: s })));
  const out = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}
