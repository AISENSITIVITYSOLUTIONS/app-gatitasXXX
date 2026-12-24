import { LOCALES } from '../locales/index.js';

// Datos generales del sitio.
export const SITE = {
  name: 'GatitasXXX',
  // Frase que sale como título al compartir la portada (WhatsApp, Telegram, X…) y al inicio
  // del título del navegador y de Google. public/og.png lleva la misma frase.
  tagline: 'Delicious Sensations...',
  // Dirección pública: canónicos, sitemap y vistas previas. Dominio propio desde el
  // 2026-12-23; gatitasxxx-18.web.app solo redirige aquí (ver docs/publicacion.md).
  url: 'https://gatitasxxx18.com',
  // Responsable del sitio y contacto para anunciantes, avisos legales, DMCA, reportes y bajas.
  operator: 'Felipe de Jesús de Alba Murrieta',
  contactEmail: 'marcelinopiquette@gmail.com',
  country: { es: 'México', en: 'Mexico', zh: LOCALES.zh.site.country, hi: LOCALES.hi.site.country },
  // Fecha de la última revisión de las páginas legales.
  legalUpdated: { es: '22 de diciembre de 2026', en: 'December 22, 2026', zh: LOCALES.zh.site.legalUpdated, hi: LOCALES.hi.site.legalUpdated },
  // Días que se recuerda la confirmación de edad en este navegador.
  ageGateDays: 30,
};

// Etiqueta RTA (Restricted To Adults): permite que los controles parentales bloqueen el sitio.
export const RTA_LABEL = 'RTA-5042-1996-1400-1577-RTA';

// Redes del sitio. Deja vacío lo que aún no exista: el enlace no se muestra.
// Telegram: pega aquí la dirección del canal público (https://t.me/NombreDelCanal) cuando lo crees.
export const SOCIAL = {
  x: 'https://x.com/GatitasXXX18',
  telegram: 'https://t.me/GatitasXXX18',
};
