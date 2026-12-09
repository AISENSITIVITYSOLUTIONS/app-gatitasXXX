// Datos generales del sitio. Lo que va entre corchetes falta confirmarlo con Felipe.
export const SITE = {
  name: 'GatitasXXX',
  // Dirección pública: canónicos, sitemap y vistas previas. Cámbiala si el ID del
  // proyecto Firebase es otro (ver docs/publicacion.md) o al conectar un dominio.
  url: 'https://gatitasxxx-18.web.app',
  // Responsable del sitio y contacto para avisos legales, DMCA y reportes.
  operator: '[Nombre o razón social del responsable]',
  contactEmail: '[correo de contacto, p. ej. contacto@dominio]',
  country: { es: 'México', en: 'Mexico' },
  // Fecha de la última revisión de las páginas legales.
  legalUpdated: { es: '9 de diciembre de 2026', en: 'December 9, 2026' },
  // Días que se recuerda la confirmación de edad en este navegador.
  ageGateDays: 30,
};

// Etiqueta RTA (Restricted To Adults): permite que los controles parentales bloqueen el sitio.
export const RTA_LABEL = 'RTA-5042-1996-1400-1577-RTA';
