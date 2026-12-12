import { SITE } from '../config/site.js';

// Enlace con etiquetas UTM para saber en GA4 de dónde llegó cada visita compartida.
export function taggedUrl(path, source, medium = 'share') {
  const u = new URL(path, SITE.url);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', medium);
  return u.toString();
}

// Direcciones oficiales para compartir de cada red (no requieren SDK ni cookies).
export function shareLinks(path, text) {
  const enc = encodeURIComponent;
  return [
    { id: 'x', label: 'X', href: `https://x.com/intent/post?text=${enc(text)}&url=${enc(taggedUrl(path, 'x'))}` },
    { id: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${enc(taggedUrl(path, 'telegram'))}&text=${enc(text)}` },
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${text} ${taggedUrl(path, 'whatsapp')}`)}` },
  ];
}

// Solo enlaces https a las redes conocidas.
export const socialLink = (url, host) => (typeof url === 'string' && url.startsWith(`https://${host}/`) && url.length > host.length + 9 ? url : '');
