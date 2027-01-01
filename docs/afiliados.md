# Cuentas de afiliado y qué pegar en el sitio

Todo se configura en `src/config/affiliates.js`. Cada programa tiene tres campos; basta con uno:

- `link`: tu enlace de afiliado (`https://...`). Aparece como botón.
- `widgetUrl`: la dirección `src` de un widget o banner en iframe.
- `adCode`: el código completo (`<script>...`) si el programa solo da código. Se publica aislado en `/zonas/<programa>.html` y se muestra en un iframe con sandbox.

Después de pegar: `npm run build` y `firebase deploy --only hosting`.

## 1. Stripcash (Stripchat) — sección «En vivo»

1. Regístrate en https://stripcash.com/ como *webmaster/affiliate*. Pide la URL del sitio (usa la de Firebase) y una forma de pago (Paxum, transferencia, cripto según disponibilidad).
2. En el panel: **Tools › Links** (o *Direct links*) genera un enlace a Stripchat con tu ID → pégalo en `link`.
3. En **Tools › Widgets / Embed** elige un widget de modelos en vivo y copia el `src` del iframe → `widgetUrl`. Si solo da `<script>`, pega el bloque completo en `adCode`.
4. Pago: revshare (≈20 %) o por registro, según la oferta que elijas.

## 2. TubeProfit — sección «Videos»

1. Regístrate en https://www.tubeprofit.com/ (programa oficial de Winporn, HD21 y Yeptube). Pago por CPM, mínimo ~US$100 por Paxum o transferencia.
2. Crea una zona/campaña para tu sitio y copia su código: si es un iframe, su `src` va en `widgetUrl`; si es `<script>`, todo el bloque en `adCode`.
3. Si te da un enlace de tráfico, pégalo en `link`.

Mientras no pegues enlaces, la sección «Videos» ya muestra Winporn, HD21 y YepTube (lista `VIDEO_SITES` en `src/config/affiliates.js`) con su página pública, que no paga. Cuando tengas cuenta en TubeProfit, pega el enlace de tráfico de cada sitio en su `link` para cobrar por esas visitas.

## 3. CrakRevenue — sección «Más para adultos»

1. Regístrate en https://www.crakrevenue.com/ (pago neto 30, mínimo US$100 por Paxum/cheque o US$500 por transferencia).
2. En **Smartlinks** genera un Smartlink (por ejemplo, de cámaras o citas) → `link`. El Smartlink elige la oferta según el país y dispositivo del visitante.
3. Apaga **Pop-Unders** antes de copiar cada enlace: si trae `po=`, abre ventanas emergentes.
4. Si quieres un banner o widget (Promo Tools), su `src` va en `widgetUrl` o su código en `adCode`.

## 4. Las 10 etiquetas de «Más para adultos» y los botones de la barra

En `src/config/affiliates.js`, la lista `OFFERS` tiene 10 etiquetas. Cada una tiene:

- `link`: el enlace de afiliado de esa oferta. Sin enlace, la etiqueta dice «Pronto» y no se puede abrir.
- `image` (opcional): dirección `https://` de un banner o logotipo **oficial** del programa (Promo Tools / Banners). Sin imagen se ve la portada propia de `public/portadas/<id>.webp` (800 × 400).

| Etiqueta | Dónde sacar el enlace |
| --- | --- |
| Stripchat | Stripcash › Tools › Links |
| Jerkmate | CrakRevenue › Offers › Jerkmate - Revshare Lifetime (6224); solo banners y textos oficiales |
| Chaturbate | https://chaturbate.com/affiliates/ › Linking Codes › portada (`tour=grq0`, revshare); no el de «mi sala» |
| BongaCams | CrakRevenue › Offers › Bongacams - Revshare Lifetime (7683); sin imágenes propias |
| CamSoda | CamSoda Affiliates |
| Flirt4Free | CrakRevenue › Offers › Flirt4Free - Revshare (4490) |
| Citas | CrakRevenue › Smartlinks › Dating (9986), método «Listing» |
| Compañía IA | CrakRevenue › Offers › Girlfriend GPT - PPS (10046) |
| Juegos | CrakRevenue › Offers › Pornstar Harem - Revshare Lifetime (8403) |
| Videos HD | TubeProfit › enlace de tráfico |

Botones de la barra: **Iniciar sesión** y **Regístrate** son cuentas propias de GatitasXXX (Firebase Authentication, ver `src/config/firebase.js`). La sección «Videos» pide cuenta.

Widgets de videos: en TubeProfit › Tools/Widgets genera un widget por sitio (Winporn, HD21, YepTube). Si te da un iframe, pega su `src` en `widgetUrl` de `VIDEO_SITES`; si te da `<script>`, pega todo en `adCode`.

Los textos van en español (`es`) y en inglés (`en`); si cambias uno, cambia el otro.

## Reglas

- Solo material de las herramientas oficiales de cada programa. Nada de videos, miniaturas o previews copiados de otros sitios sin permiso. Excepción: los videos de `src/config/xvideos.js`, insertados con el reproductor oficial y el [catálogo para webmasters](https://info.xvideos.net/db) de XVideos, sin descargar ni alojar nada.
- Nunca uses palabras que sugieran menores (teen, colegiala, «jovencita», etc.) en títulos o textos propios; muchos programas y procesadores de pago cierran cuentas por eso.
- Antes de publicar, rellena el responsable y el correo de contacto en `src/config/site.js`: las páginas legales los muestran.
- Algunos lugares (varios estados de EE. UU., Reino Unido, Francia) exigen verificación de edad real, no solo una casilla. Este sitio no aloja contenido, pero si llega mucho tráfico de esos lugares conviene revisar con un abogado o bloquearlos.
