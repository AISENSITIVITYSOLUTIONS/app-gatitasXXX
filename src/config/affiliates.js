// Espacios de afiliado. Pega aquí lo que te den los paneles de cada programa y
// vuelve a compilar (npm run build) y desplegar. Un espacio vacío muestra «Muy pronto».
//
// Cada programa admite tres formas, de la más simple a la más completa (usa una):
//   link      Enlace de afiliado (https://...). Se muestra como botón.
//   widgetUrl Dirección (src) de un widget o banner en iframe que da el programa.
//   adCode    Código HTML completo (<script>, <ins>, <iframe>...) cuando el programa
//             solo da código. Se publica aislado en /zonas/<programa>.html y se
//             muestra dentro de un iframe con sandbox, sin acceso al resto del sitio.
// `link` puede convivir con widgetUrl o adCode: el botón aparece debajo del widget.
//
// Solo usa material de las herramientas oficiales de cada programa (enlaces, widgets,
// zonas). No copies videos, miniaturas ni enlaces de otros sitios.
export const AFFILIATES = [
  {
    id: 'stripcash',
    anchor: 'en-vivo',
    program: 'Stripcash',
    network: 'Stripchat',
    eyebrow: '01 — En vivo',
    title: ['Cámaras', 'en vivo.'],
    description: 'Modelos adultas transmitiendo ahora mismo. Mirar es gratis; el chat y los privados se gestionan en Stripchat.',
    cta: 'Ver cámaras en vivo',
    signup: 'https://stripcash.com/',
    link: '',
    widgetUrl: '',
    adCode: '',
    height: 640,
  },
  {
    id: 'tubeprofit',
    anchor: 'videos',
    program: 'TubeProfit',
    network: 'TubeProfit',
    eyebrow: '02 — Videos',
    title: ['Videos', 'para adultos.'],
    description: 'Una selección de videos de los socios de TubeProfit. Cada video se reproduce en el sitio de su productor.',
    cta: 'Ver videos',
    signup: 'https://www.tubeprofit.com/',
    link: '',
    widgetUrl: '',
    adCode: '',
    height: 300,
  },
  {
    id: 'crakrevenue',
    anchor: 'ofertas',
    program: 'CrakRevenue',
    network: 'CrakRevenue',
    eyebrow: '03 — Más para adultos',
    title: ['Citas, cámaras', 'y más.'],
    description: 'Ofertas de sitios para adultos elegidas automáticamente según tu país y dispositivo.',
    cta: 'Descubrir ofertas',
    signup: 'https://www.crakrevenue.com/',
    link: '',
    widgetUrl: '',
    adCode: '',
    height: 300,
  },
];

const isHttps = (value) => {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};

// Normaliza un espacio: descarta valores que no sean https y dice qué se mostrará.
export function slotMode(slot) {
  const link = isHttps(slot.link) ? slot.link : '';
  const frame = isHttps(slot.widgetUrl) ? slot.widgetUrl : (slot.adCode?.trim() ? `/zonas/${slot.id}.html` : '');
  return { link, frame, sandboxed: !isHttps(slot.widgetUrl) && !!frame, empty: !link && !frame };
}
