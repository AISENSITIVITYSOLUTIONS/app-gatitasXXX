// Ajusta una imagen al formato del video (9:16, 16:9 o 1:1) antes de subirla.
// La imagen se centra completa y los lados se rellenan con una versión difuminada de sí misma.
// Evita rechazos por proporción (MiniMax acepta 0.4–2.5) y unifica inicio y final.

const ASPECT = { '9:16': 9 / 16, '16:9': 16 / 9, '1:1': 1 };
const LONG_SIDE = 1920;
const MIN_SHORT_SIDE = 720;

// Lee la imagen sin URLs blob: (el CSP del sitio no las permite en img-src)
const loadImage = async (file) => {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(file); } catch { /* sigue con data URL */ }
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.readAsDataURL(file);
  });
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo leer la imagen'));
    img.src = dataUrl;
  });
};

export async function fitFrame(file, aspect = '9:16') {
  const ratio = ASPECT[aspect] || ASPECT['9:16'];
  const img = await loadImage(file);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  // Lienzo del formato elegido: lado largo 1920 px, lado corto mínimo 720 px
  let cw = ratio >= 1 ? LONG_SIDE : Math.round(LONG_SIDE * ratio);
  let ch = ratio >= 1 ? Math.round(LONG_SIDE / ratio) : LONG_SIDE;
  if (Math.min(cw, ch) < MIN_SHORT_SIDE) {
    const k = MIN_SHORT_SIDE / Math.min(cw, ch);
    cw = Math.round(cw * k);
    ch = Math.round(ch * k);
  }

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  // Fondo: la misma imagen cubriendo el lienzo, difuminada y oscurecida
  ctx.fillStyle = '#0c0a0b';
  ctx.fillRect(0, 0, cw, ch);
  const cover = Math.max(cw / w, ch / h);
  if ('filter' in ctx) ctx.filter = 'blur(40px) brightness(0.55)';
  ctx.drawImage(img, (cw - w * cover) / 2, (ch - h * cover) / 2, w * cover, h * cover);
  if ('filter' in ctx) ctx.filter = 'none';
  else { ctx.fillStyle = 'rgba(12, 10, 11, 0.6)'; ctx.fillRect(0, 0, cw, ch); }

  // Frente: la imagen completa, centrada
  const contain = Math.min(cw / w, ch / h);
  ctx.drawImage(img, (cw - w * contain) / 2, (ch - h * contain) / 2, w * contain, h * contain);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
  if (!blob) throw new Error('No se pudo preparar la imagen');
  const base = (file.name || 'frame').replace(/\.[^.]+$/, '');
  return new File([blob], `${base}_${aspect.replace(':', 'x')}.jpg`, { type: 'image/jpeg' });
}
