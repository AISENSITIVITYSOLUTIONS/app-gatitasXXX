# Anuncios pagados (JuicyAds, TrafficStars, ExoClick, TrafficJunky)

**Regla:** no depositar ni lanzar nada hasta que Stripcash confirme **por escrito** que acepta tráfico pagado de redes de anuncios (pop/push/banner/native). Sin ese OK se arriesga la cuenta y las comisiones.

## 1. Qué ya hace el sitio

- Guarda `utm_*` y `cid` de la página de llegada durante la visita (sessionStorage, sin cookies). Código: `src/lib/attribution.js`, configuración: `src/config/ads.js`.
- GA4 (`G-LPQNWFN2T1`) atribuye la visita a la red aunque la persona acepte las cookies en otra página (`campaign_source`, `campaign_medium`, `campaign_name`).
- Evento GA4 `affiliate_click` (con `link_domain` y `traffic_source`) cada vez que alguien abre un enlace de afiliado. Márcalo como evento clave en GA4 › Admin › Eventos.
- No se carga ningún píxel ni script de las redes: puerta de edad y aviso de cookies quedan igual.

## 2. Enlaces de destino (pégalos como URL del anuncio)

| Red | URL de destino | Depósito mínimo |
|---|---|---|
| JuicyAds | `https://gatitasxxx-18.web.app/?utm_source=juicyads&utm_medium=paid&utm_campaign=prueba-mx&cid={dynamicS2S}` | 50 USD |
| TrafficStars | `https://gatitasxxx-18.web.app/?utm_source=trafficstars&utm_medium=paid&utm_campaign=prueba-mx&cid={click_id}` | 100 USD |
| ExoClick | `https://gatitasxxx-18.web.app/?utm_source=exoclick&utm_medium=paid&utm_campaign=prueba-mx&cid={conversions_tracking}` | 200 USD |
| TrafficJunky | `https://gatitasxxx-18.web.app/?utm_source=trafficjunky&utm_medium=paid&utm_campaign=prueba-mx&cid={ref_id}` | ~100 USD |

Las macros entre llaves las reemplaza la red. Si su panel muestra otro nombre de macro de clic, cámbialo en `src/config/ads.js` y aquí.

## 3. Medir ventas en la red (postback, opcional)

El postback es servidor a servidor: Stripcash avisa a la red cuando hay registro/venta. No toca el sitio.

1. En Stripcash › Tools/Postback, ver el nombre del parámetro de sub-ID que acepta el enlace (p. ej. `sourceId`, `subid`, `p1`).
2. Poner ese nombre en `SUBID_PARAMS` de `src/config/ads.js` (`'go.whitetrafsa.com': '<nombre>'`), compilar y publicar. Desde ahí el sitio añade el `cid` a los enlaces de Stripcash al hacer clic.
3. En la red, crear la meta de conversión y copiar su URL de postback; pegarla en Stripcash poniendo su macro de sub-ID donde va el clic:
   - ExoClick: Conversion tracking › New goal → `https://s.magsrv.com/tag.php?goal=<GOAL_ID>&tag=<subid de Stripcash>`.
   - TrafficStars: Tracking › S2S → URL con `key` de la cuenta y `clickid=<subid>`.
   - TrafficJunky: Invocation Code (Postback URL) → valores `a` y `member_id`, `aclid=<subid>`.
   - JuicyAds: `https://ck.juicyads.com/ilikeitjuicy.php?c=…&token=…&data=…&s2s=<subid>&amount=<pago>`.

Sin postback igual se mide en GA4: visitas por red y clics a afiliados por red.

## 4. Campaña de prueba (borrador, no lanzar)

- Nombre: `prueba-mx`
- Geo: México. Idioma del navegador: español.
- Dispositivo: móvil y escritorio (separar si la red lo permite, para comparar).
- Formato: popunder/pop (el más barato y sin creatividades). Si la red pide banner: usar `public/` o las imágenes de `gatitasXXX/redes/` sin desnudos explícitos.
- Puja: la mínima de la red para MX (pop ~0.10 USD CPM en ExoClick/TrafficStars).
- Tope diario: 10 USD. Duración: 3–5 días. Presupuesto total: el depósito mínimo.
- Excluir: tráfico incentivado y "adblock"; activar filtro antifraude si existe.
- Criterio: si tras el depósito no hay clics a afiliados en GA4 ni registros en Stripcash, pausar.
