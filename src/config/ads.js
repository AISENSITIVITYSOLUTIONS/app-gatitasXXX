// Campañas pagadas en redes de anuncios para adultos (JuicyAds, TrafficStars, ExoClick,
// TrafficJunky). Cada red manda a la portada con utm_* y su identificador de clic (cid).
// El sitio guarda esos datos solo durante la visita (sessionStorage, sin cookies) para:
//   1) que Google Analytics atribuya la visita a la red aunque la persona acepte las
//      cookies en otra página, y
//   2) pasar el identificador de clic a los enlaces de afiliado cuando el programa
//      admita un sub-ID (para que su postback avise a la red de cada venta).
// No se carga ningún píxel ni script de las redes: la puerta de edad y el aviso de
// cookies no cambian.

export const LANDING = 'https://gatitasxxx-18.web.app/';

// Macro de cada red para su identificador de clic (lo sustituye la red al servir el anuncio).
export const AD_NETWORKS = [
  { id: 'juicyads', name: 'JuicyAds', clickMacro: '{dynamicS2S}', minDeposit: 50 },
  { id: 'trafficstars', name: 'TrafficStars', clickMacro: '{click_id}', minDeposit: 100 },
  { id: 'exoclick', name: 'ExoClick', clickMacro: '{conversions_tracking}', minDeposit: 200 },
  { id: 'trafficjunky', name: 'TrafficJunky', clickMacro: '{ref_id}', minDeposit: 100 },
];

// Enlace de destino para pegar en la red (utm_medium=paid). `campaign` en minúsculas y sin espacios.
export function adLandingUrl(networkId, campaign = 'prueba-mx', base = LANDING) {
  const net = AD_NETWORKS.find((n) => n.id === networkId);
  if (!net) throw new Error(`Red desconocida: ${networkId}`);
  const u = new URL(base);
  u.searchParams.set('utm_source', net.id);
  u.searchParams.set('utm_medium', 'paid');
  u.searchParams.set('utm_campaign', campaign);
  // La macro va sin codificar para que la red la reconozca y la reemplace.
  return `${u.toString()}&cid=${net.clickMacro}`;
}

// Programas que aceptan un sub-ID en su enlace: host → nombre del parámetro.
// Vacío = no se añade nada. Llénalo con el nombre exacto que indique el panel del
// programa (p. ej. Stripcash › Tools › Postback) antes de activar postbacks.
export const SUBID_PARAMS = {
  // 'go.whitetrafsa.com': 'sourceId',
};
