// Rotación automática de los catálogos: cada ROTATION_DAYS días, a medianoche de la Ciudad de
// México, entra otro bloque de videos al principio. Depende solo de la fecha, así que no hay
// que republicar el sitio. Con `enabled` en false vuelve el orden escrito en los archivos.
export const ROTATION = { enabled: true, days: 3, start: Date.UTC(2026, 11, 26, 6) }; // 26-dic-2026, 00:00 en CDMX (UTC-6)

const DAY = 86400000;

// Número de turno: 0 los primeros 3 días, 1 los siguientes, etc.
export const rotationTurn = (now = Date.now()) => Math.floor((now - ROTATION.start) / (ROTATION.days * DAY));

// Azar con semilla (mulberry32): el mismo turno da el mismo orden a todas las visitas.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Parte la lista en bloques de `block`, pone primero el bloque que toca y baraja cada bloque.
// Dos turnos seguidos nunca abren con los mismos videos si hay más de un bloque.
export function rotate(list, block, turn = rotationTurn()) {
  if (!ROTATION.enabled || !list.length) return list;
  const blocks = [];
  for (let i = 0; i < list.length; i += block) blocks.push(list.slice(i, i + block));
  const first = ((turn % blocks.length) + blocks.length) % blocks.length;
  const random = seeded(turn);
  return [...blocks.slice(first), ...blocks.slice(0, first)].flatMap((items) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  });
}
