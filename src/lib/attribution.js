// Atribución de visitas de campañas: guarda utm_* y el identificador de clic (cid)
// de la página de llegada durante la visita (sessionStorage, sin cookies ni terceros).
import { SUBID_PARAMS } from '../config/ads.js';

const KEY = 'gx-attribution';
const FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'cid'];
const CLEAN = /^[\w.\-{}:]{1,200}$/;

// Lee la URL de llegada y guarda los datos de campaña (gana el primero de la visita).
export function captureAttribution(search = globalThis.location?.search, storage = globalThis.sessionStorage) {
  try {
    if (storage?.getItem(KEY)) return readAttribution(storage);
    const p = new URLSearchParams(search || '');
    const data = {};
    for (const f of FIELDS) {
      const v = (p.get(f) || '').trim();
      if (v && CLEAN.test(v) && !/^\{.*\}$/.test(v)) data[f] = v;
    }
    if (!data.utm_source) return null;
    storage?.setItem(KEY, JSON.stringify(data));
    return data;
  } catch { return null; }
}

export function readAttribution(storage = globalThis.sessionStorage) {
  try { const v = JSON.parse(storage?.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : null; } catch { return null; }
}

// Parámetros de campaña para la configuración de GA4 (campaign_source, etc.).
export function gaCampaignParams(data = readAttribution()) {
  if (!data?.utm_source) return {};
  const out = { campaign_source: data.utm_source, campaign_medium: data.utm_medium || 'paid' };
  if (data.utm_campaign) out.campaign_name = data.utm_campaign;
  if (data.utm_content) out.campaign_content = data.utm_content;
  if (data.utm_term) out.campaign_term = data.utm_term;
  return out;
}

// Añade el identificador de clic a un enlace de afiliado si el programa admite sub-ID.
export function withSubId(href, data = readAttribution(), params = SUBID_PARAMS) {
  try {
    if (!data?.cid) return href;
    const u = new URL(href);
    const name = params[u.hostname];
    if (!name || u.searchParams.has(name)) return href;
    u.searchParams.set(name, data.cid);
    return u.toString();
  } catch { return href; }
}
