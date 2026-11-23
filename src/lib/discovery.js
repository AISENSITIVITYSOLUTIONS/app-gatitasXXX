// Lógica de descubrimiento: ediciones, «Sorpréndeme», enlaces directos y memoria local.
// Funciones puras salvo las de almacenamiento, que nunca lanzan errores.

export const editionOf = (item) => (Number.isInteger(item?.edition) && item.edition > 0 ? item.edition : 1);

export const padEdition = (n) => String(n).padStart(2, '0');

export function latestEdition(editions) {
  return editions.reduce((best, e) => (!best || e.number > best.number ? e : best), null);
}

// Ordena con la edición más reciente primero y conserva el orden interno de cada edición.
export function sortByEdition(items) {
  return items.map((item, i) => [item, i])
    .sort(([a, ia], [b, ib]) => editionOf(b) - editionOf(a) || ia - ib)
    .map(([item]) => item);
}

// Elige al azar un video que el visitante no haya visto. `exhausted` indica que ya vio todos.
export function pickSurprise(items, seenIds, currentId = null, random = Math.random) {
  const seen = new Set(seenIds);
  const unseen = items.filter((item) => !seen.has(item.id) && item.id !== currentId);
  const pool = unseen.length ? unseen : items.filter((item) => item.id !== currentId);
  if (!pool.length) return { item: null, exhausted: true };
  return { item: pool[Math.floor(random() * pool.length) % pool.length], exhausted: unseen.length === 0 };
}

const ID_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;

export function readDeepLink(search, items) {
  const id = new URLSearchParams(search).get('v');
  if (!id || !ID_PATTERN.test(id)) return null;
  return items.some((item) => item.id === id) ? id : null;
}

export function buildShareUrl(origin, id) {
  return `${origin}/?v=${encodeURIComponent(id)}`;
}

export const SHARE_TEMPLATES = [
  { emoji: '🐱', label: 'Esto me recordó a ti', text: 'Esto me recordó a ti 🐱' },
  { emoji: '😂', label: 'Para que te rías', text: 'Para que te rías un ratito 😂' },
  { emoji: '👨‍👩‍👧‍👦', label: 'Para la familia', text: 'Para mi grupo de la familia 👨‍👩‍👧‍👦' },
  { emoji: '🪞', label: 'Igualito a tu gato', text: 'Mira, es igualito a tu gato 🪞' },
];

export function buildShareText(title, dedicatoria = null) {
  const intro = dedicatoria || 'Encontré esto en Gatit@s';
  return `${intro}: «${title}».`;
}

// Memoria local (por navegador). Si el almacenamiento está bloqueado, el sitio funciona igual.
const SEEN_KEY = 'gatitos-seen';
const EDITION_KEY = 'gatitos-last-edition';

export function loadSeen(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(SEEN_KEY) || '[]');
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch { return []; }
}

export function saveSeen(ids, storage = globalThis.localStorage) {
  try { storage.setItem(SEEN_KEY, JSON.stringify([...new Set(ids)].slice(-500))); } catch { /* opcional */ }
}

// Devuelve la edición vista en la visita anterior (o null) y registra la actual.
export function checkReturnEdition(current, storage = globalThis.localStorage) {
  let previous = null;
  try {
    const raw = Number.parseInt(storage.getItem(EDITION_KEY), 10);
    previous = Number.isInteger(raw) ? raw : null;
    storage.setItem(EDITION_KEY, String(current));
  } catch { /* opcional */ }
  return previous;
}

// Elige el «gatito del día» basado en la fecha actual.
// El mismo para todos ese día; cambia a medianoche.
export function getDailyPet(items) {
  if (!items || items.length === 0) return null;
  const today = new Date();
  const daysSinceEpoch = Math.floor(today.getTime() / (1000 * 60 * 60 * 24));
  return items[daysSinceEpoch % items.length];
}
