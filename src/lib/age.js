// Confirmación de mayoría de edad guardada en el navegador (sin cookies ni servidor).
const KEY = 'gx-age-confirmed';

// true si el navegador confirmó la mayoría de edad hace menos de `days` días.
export function readAgeConfirmation(days, storage = globalThis.localStorage, now = Date.now()) {
  try {
    const at = Number(storage?.getItem(KEY));
    return Number.isFinite(at) && at > 0 && at <= now && now - at < days * 864e5;
  } catch { return false; }
}

export function saveAgeConfirmation(storage = globalThis.localStorage, now = Date.now()) {
  try { storage?.setItem(KEY, String(now)); } catch { /* modo privado: se pedirá de nuevo */ }
}
