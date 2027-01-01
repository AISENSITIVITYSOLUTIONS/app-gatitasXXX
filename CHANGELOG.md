# Cambios

## 2026-12-31 — seis ofertas de CrakRevenue con comisión

- Jerkmate, BongaCams, Flirt4Free, citas, compañía con IA y juegos llevan enlace de afiliado, sin ventanas emergentes.
- Jerkmate usa su banner y su texto oficiales; BongaCams se muestra sin imagen propia, como piden sus reglas.

## 2026-12-31 — dominio nuevo de los enlaces de Stripcash

- Los enlaces y el widget de Stripchat usan septaent.com, como pide el aviso de Stripcash del 28-dic. El identificador de afiliado es el mismo.
- El conteo de clics reconoce el dominio nuevo y el anterior.

## 2026-12-27 — personas y probables robots por separado

- El panel y el correo diario muestran cuántas visitas fueron de personas (hubo algún gesto) y cuántas son probables robots.
- WhatsApp y Yandex ya no caen en «other».
- El aviso de privacidad explica la nueva señal en los cuatro idiomas.

## 2026-12-27 — guía del celular, canal de Telegram y dirección en la imagen

- Guía nueva en español e inglés: cámaras en vivo en el celular, sin instalar nada.
- Invitación al canal de Telegram en la portada y al final de cada guía.
- La imagen que sale al compartir lleva escrito gatitasxxx18.com.

## 2026-12-26 — sin el texto «Destacado»

- El video grande que abre la sección ya no lleva ese título, en ningún idioma.

## 2026-12-26 — cambios visibles al instante

- Las páginas ya no se guardan una hora en el navegador: se comprueba la versión en cada visita. Los archivos de `/assets/` siguen guardados, porque su nombre cambia con cada versión.

## 2026-12-26 — destacado en grande

- La sección de videos abre con el destacado del turno en 16:9, sin recortar, con sus cuadros en HD y un acercamiento lento, más duración, categorías y botón. Con un filtro puesto se oculta.
- El segundo destacado pasa a la primera miniatura grande de la cuadrícula.
- 16 videos de imagen floja cambiados por otros más nítidos.

## 2026-12-26 — primera vista nítida

- El primer video ya no reproduce el avance MP4 de TubeProfit, que solo existe en 240p y se veía borroso: pasa cuadros en HD del mismo video. Lo mismo al pasar el cursor por cualquier video.
- Los dos lugares grandes de cada turno son para los videos más nítidos de su bloque (`STARS`).
- Los videos con miniatura floja usan un cuadro más nítido del mismo video.
- El cuadro original en HD se carga al acercarse a la pantalla, también en el celular.

## 2026-12-26 — miniaturas y videos en HD

- Las miniaturas de TubeProfit pasan de 160x120 a 320x240 o al cuadro original (hasta 1920x1080), según el tamaño y la pantalla (`srcset`). En el celular solo la primera usa el original, para no gastar datos.
- 181 de los 432 videos venían de fuentes de 480p o menos: se cambiaron por otros en HD, medidos por el tamaño del cuadro original.

## 2026-12-26 — portadas propias en «Más para adultos»

- Cada una de las 10 etiquetas tiene su portada 3D (`public/portadas/<id>.webp`), de diseño propio y sin personas, logotipos ni material de terceros. Un banner oficial en `image` sigue teniendo prioridad.

## 2026-12-26 — 432 videos y categorías

- El catálogo de TubeProfit pasa de 144 a 432 videos nuevos (72 por sitio), del canal «Pornstar», de 5 a 40 minutos. Salen los 144 anteriores, muchos de webcam y aficionados. Con la rotación de 3 días, la primera vista tarda 27 días en repetirse.
- Botones de categoría en los cuatro idiomas: MILF, latinas, curvy, ébano, asiáticas, lesbianas, y tríos y grupos.
- `scripts/check-tubeprofit.mjs` avisa si TubeProfit borró alguno.

## 2026-12-26 — los videos rotan solos cada 3 días

- El catálogo de TubeProfit y el de XVideos cambian de orden cada 3 días, a medianoche de la Ciudad de México, sin republicar (`src/lib/rotation.js`). En TubeProfit los 48 videos de la primera vista son otros en cada turno y se repiten a los 9 días; en XVideos, los 24 primeros se alternan cada 3 días. Se apaga con `ROTATION.enabled`.

## 2026-12-24 — «Delicious Sensations...» al compartir

- La portada, en los cuatro idiomas, se comparte con el título «Delicious Sensations...» (`SITE.tagline`) y una imagen nueva (`public/og.png`). El título del navegador y de Google es «Delicious Sensations... · GatitasXXX (18+)».

## 2026-12-23 — dominio propio gatitasxxx18.com

- `SITE.url`, el sitemap, los canónicos, los enlaces para compartir y el reporte diario usan https://gatitasxxx18.com.
- `firebase.json` publica dos sitios: el real en `gatitasxxx-18-76d1d` y la redirección 301 de gatitasxxx-18.web.app en `redirect/`.

## 2026-12-22 — correo de contacto nuevo

- `SITE.contactEmail` pasa a marcelinopiquette@gmail.com en todo el sitio: «Anúnciate», aviso fijo, páginas legales y baja del boletín. La cuenta admin del panel sigue siendo murrieta.filipo@gmail.com.

## 2026-12-22 — botones de registro

- «Iniciar sesión» y «Regístrate» ocupan menos de la mitad de espacio y llevan más color.
- Se encienden al pasar sobre un video con candado y al intentar verlo sin cuenta (`src/lib/invite.js`). Si la persona cierra la ventana de registro sin entrar, siguen encendidos y aparece un globo que invita a crear la cuenta.

## 2026-12-22 — «Anúnciate» en el menú y aviso al bajar

- Botón «Anúnciate» en el menú de arriba, también en el celular, en los cuatro idiomas.
- Aviso fijo con el correo de contacto y enlace a /anunciate/ que acompaña al bajar por la página (`src/components/AdvertiseNotice.jsx`). La × lo reduce a una pastilla durante la visita, sin quitarlo. No tapa el aviso de cookies ni el del boletín. No sale en /anunciate/, /panel/ ni /baja/, ni con Premium.

## 2026-12-22 — prueba con videos de XVideos

- 48 videos de XVideos debajo del catálogo de TubeProfit, solo con sesión iniciada, con su reproductor oficial (`src/config/xvideos.js`). Sin sesión no se carga nada de XVideos. No pagan comisión ni forman parte de Premium. Se apaga con `XVIDEOS_ENABLED`.
- `scripts/check-xvideos.mjs` compara la lista con los videos que XVideos ha borrado.
- Términos, privacidad, 2257, reportes y pie de página actualizados en los cuatro idiomas.

## 2026-12-22 — chino e hindi

- Versiones completas en chino simplificado (/zh/) e hindi (/hi/): aviso de edad, portada, cuentas, boletín, 7 guías, páginas legales y «Anúnciate aquí». Los textos viven en `src/locales/`; lo que falte sale en inglés y una guía sin traducir no aparece en ese idioma.
- Selector de idioma con los cuatro siempre a la vista, sin menú: en fila en la barra superior y en el aviso de edad; en el celular, en un renglón propio debajo de la barra. hreflang y sitemap con los cuatro idiomas (52 direcciones).
- Los planes Premium (se pagan en México) y el panel siguen solo en español e inglés.
- `firestore.rules` acepta `zh` y `hi` en el boletín y en el conteo de visitas: publicar reglas y hosting juntos.

## 2026-12-22 — patrocinadores directos

- Franja de patrocinadores en la portada (`src/config/sponsors.js`): hasta 3 anuncios marcados «Patrocinador», con fecha de fin automática y sin scripts de terceros. Vacía, solo muestra «Anúnciate aquí». Se oculta con Premium.
- Página /anunciate/ (/en/advertise/) con lo que se ofrece, lo que no se acepta y el correo de contacto. Enlace en el pie.
- Términos (ES/EN): se aclara qué son los espacios de patrocinadores.
- `docs/publicidad-en-el-sitio.md`: reglas de las redes de anuncios y por qué aún no conviene usarlas.

## 2026-12-11 — visitas diarias en el panel y por correo

- Pestaña «Visitas» en el panel: visitantes de ayer, 7 y 30 días, gráfica por día, de dónde llegan, páginas, países y dispositivos, y editor de destinatarios del correo diario.
- Script gratuito de Google Apps Script (`scripts/apps-script/`) que cada mañana lee GA4, guarda los conteos en Firestore `stats/ga` y manda el correo. Instalación en `docs/reporte-diario.md`.

## 2026-12-11 — Google Analytics con consentimiento

- GA4 (`G-LPQNWFN2T1`, ligado al proyecto Firebase) para contar visitas, origen y páginas. Solo se carga si la persona pulsa «Aceptar» en el aviso de cookies; sin señales de Google ni personalización de anuncios. No se mide /panel/ ni /baja/.
- Evento `generate_lead` al suscribirse al boletín. Enlace a Google Analytics en el panel de admin.
- Aviso de privacidad (ES/EN) con la sección de medición y botón para cambiar la decisión.

## 2026-12-11 — app de admin

- `/panel/` pasa a ser una app instalable (manifest, íconos y service worker solo en /panel/) con pestañas Resumen, Suscriptores, Usuarios, Guías y Afiliados.
- Las cuentas se registran en Firestore `members/{uid}` (correo, acceso, alta, último acceso) para contarlas en el panel; al eliminar la cuenta se borra su registro.

## 2026-12-10 — boletín por correo y panel de suscriptores

- Caja «Lo nuevo, en tu correo» en la portada y en cada guía (ES y EN): correo + casilla obligatoria de mayoría de edad y consentimiento. Se guarda en Firestore (`subscribers`), con la página de origen.
- Baja con un clic en `/baja/?t=…` (`/en/unsubscribe/`); el enlace aparece al suscribirse y va en el CSV para incluirlo en cada correo.
- Panel privado en `/panel/` (solo murrieta.filipo@gmail.com con Google): totales, altas por día, por página y por idioma, bajas, lista y descarga CSV.
- `firestore.rules`: nadie puede leer la lista salvo el admin; validación estricta de cada alta. Aviso de privacidad actualizado.

## 2026-12-09 — sección de videos

- «Videos» muestra los sitios de la red TubeProfit (Winporn, HD21, YepTube) en lugar de «Muy pronto». Las etiquetas sin enlace de afiliado abren la página pública del sitio.

## 2026-12-09 — acceso, inglés y ofertas

- Botones «Iniciar sesión» (menú con los sitios socios) y «Regístrate» (registro gratuito de un socio con enlace de afiliado) en la barra superior. El sitio sigue sin cuentas propias.
- Versión completa en inglés bajo `/en/` (portada, puerta de edad y las cuatro páginas legales), con selector ES | EN y etiquetas hreflang.
- La sección «Más para adultos» muestra 10 etiquetas de ofertas configurables en `OFFERS` (`src/config/affiliates.js`).

## 2026-12-07 — sitio para adultos con afiliados

- GatitasXXX deja de ser la copia de Gatit@s: se retiran el catálogo de gatos, el generador de video, el inicio de sesión y las Functions.
- Puerta de edad 18+ obligatoria antes de cualquier contenido; etiqueta RTA en meta y cabecera.
- Páginas de términos, privacidad, aviso 2257 y reportes/DMCA.
- Espacios configurables para Stripcash, TubeProfit y CrakRevenue (`src/config/affiliates.js`), con zonas aisladas para códigos `<script>`.
- Prerender con React en el servidor; nueva paleta rosa.
- Proyecto Firebase nuevo `gatitasxxx-18` en una cuenta de Google aparte.


## 2026-11-23 — gatitasXXX

- Copia de app-gatitos (master 087f508) como proyecto independiente `gatitasxxx`.
- Nueva capa de efectos en `src/effects/`: ruleta 3D, partículas, aura de cursor, marquesinas, contadores, revelado al desplazar, inclinación 3D y botones magnéticos.
- El sitio ya no se rompe si falta la configuración de Firebase: oculta «Entrar» y sigue funcionando.

## 2026-10-07

- Se conserva el repositorio privado y la rama master existentes.
- Se desactiva la carga del MP4 para publicar la página sin video local.
- Se eliminan autoplay, fuentes remotas y referencias institucionales del README.
- El catálogo real queda vacío; los espacios pendientes se generan por separado.
- Se distinguen «Ver presentación» y «Ver video».
- El aviso antecede al montaje del catálogo; la salida muestra una pantalla neutral.
- Se añade reapertura del aviso, diálogo nativo, pausa al cerrar y devolución del foco.
- Los enlaces externos requieren proveedor, host exacto, ruta oficial y parámetros permitidos.
- Se fija la configuración React/Vite y se incorporan pruebas de validación.
- Hosting se asocia al proyecto independiente comprobado; se corrige la caché del MP4.
- Se documentan contenido, publicación, dominio y limitaciones de verificación.

## 2026-10-15 — Rediseño prémium y primeros videos

- Nuevo sistema visual «sala privada»: Fraunces + Manrope alojadas localmente, paleta tinta y oro, profundidad 3D en hero y tarjetas.
- Tres YouTube Shorts publicados en los primeros recuadros (formato 9:16), reproducidos dentro de la tarjeta desde youtube-nocookie solo tras un clic.
- Proveedor `youtube` aprobado con host exacto, ruta anclada y sandbox.
- CSP de Hosting: `frame-src` a youtube-nocookie e `img-src` a i.ytimg.com; Referrer-Policy `strict-origin-when-cross-origin` (requerido por YouTube).
- Se elimina `premium.css`; los estilos quedan unificados en `styles.css`.
- v2: fichas compactas (cinco por fila en escritorio), dos Shorts nuevos (RA4ngw9lYTk, aUgemX_W2GE) y cinco espacios de muestra con el video común en bucle silencioso.

## 2026-10-15 — Catálogo de 50 piezas y sitio para todo público

- Se retira el aviso de edad (+18): el contenido es apto para todas las edades. Se eliminan `AgeGate.jsx`, sus estilos y la configuración asociada.
- El catálogo pasa de 10 a 50 YouTube Shorts verticales; cada identificador se verificó contra su miniatura vertical (oar2) y se revisó visualmente.
- Se excluyen piezas generadas con IA, animaciones, rescates con lesiones visibles y miniaturas engañosas.
- Nueva categoría «Amistad» (perros y gatos). La sección muestra el conteo real de piezas.
- Las pruebas exigen 50 entradas con identificadores únicos, título y categoría.

## 2026-10-15 — Recuadros compactos

- Las tarjetas se reducen a la mitad: 10 por fila en PC, 8 en laptop, 6 en tableta horizontal, 5 en tableta vertical y 3 en celular.
- Al reproducir, la tarjeta se amplía a 3 columnas y se centra en pantalla; el resto se reacomoda sin huecos.
- En tamaño compacto se ocultan categoría, autor y descripción; quedan número, título y «Ver en YouTube».

## 2026-10-15 — Descubrimiento: ediciones, Sorpréndeme y compartir

- Ediciones semanales (`src/data/editions.js`): la más reciente va primero, con etiqueta «Nuevo», y alimenta la portada. Aviso para quien regresa tras una edición nueva.
- Botón «Sorpréndeme» (portada y barra superior): reproduce un video aún no visto por ese navegador.
- Compartir por video: menú nativo en celular; en PC copia el enlace y ofrece WhatsApp y X. Cada video tiene enlace directo `/?v=ID`, que lo resalta al abrir.
- Créditos: los 50 videos muestran su canal (oEmbed oficial de YouTube); los 50 admiten inserción.
- Guía de operación en `docs/ediciones.md`. Pruebas nuevas en `tests/discovery.test.js`.

## 2026-10-15 — Página propia por edición

- `npm run build` ejecuta `scripts/prerender.mjs`: genera `/edicion/0N/` por edición y metadatos de la portada (título, descripción, canónica, Open Graph, Twitter y JSON-LD), con la lista de videos legible sin JavaScript.
- `sitemap.xml` y `robots.txt` generados en cada compilación.
- Imágenes para compartir 1200×630 en `public/og/` (`scripts/og_image.py`).
- En `/edicion/0N/` la app muestra esa edición primero, con su presentación; el pie enlaza a todas las ediciones.
- `SITE.url` configurable para el futuro subdominio `gatitos.nni.ai`.

## 2026-10-16 — Dominio gatitos.nni.ai

- `SITE.url` pasa a `https://gatitos.nni.ai`: enlaces canónicos, sitemap, robots y vistas previas usan el subdominio propio.

## 2026-10-16 — Secuencia cinematográfica en la portada

- La parte derecha del hero pasa de tres tarjetas inclinadas a un «Recorrido visual»: 12 portadas verticales con título y canal que se deslizan despacio en bucle continuo.
- Se pausa al pasar el cursor o con el foco del teclado; un clic reproduce el video en la selección.
- Con «reducir movimiento» activado queda como carrusel desplazable sin animación.
- Usa la miniatura vertical (oar2) en lugar de la horizontal recortada.

## 2026-10-16 — Recorrido visual siempre en movimiento

- El recorrido de portadas se desliza solo también con «reducir movimiento» activado (antes quedaba quieto con barra de desplazamiento). Sin barra visible; se pausa al pasar el cursor o al tocarlo.

## 2026-10-24 — Sin sección «El espacio»

- Se elimina la sección «02 — El espacio» y su enlace en el menú: repetía lo que ya dicen la portada y las tarjetas. La página pasa de la selección directamente al pie.

## 2026-10-25 — Voz cercana y filtros por necesidad

- Cambio en el tono del hero (Opción A): «Para cuando necesitas un gatito» en lugar de «El arte de mirar despacio». El título es ahora «Elegidos uno a uno» y la descripción menciona reírse, enternecerse y compartir.
- El botón principal cambia de «Sorpréndeme» a «Dame un gatito».
- Se agregan cinco botones de filtro antes de la grid: «Todos» (✨), «Reírme» (😂), «Ternura» (🥹), «Calma» (😌) y «Amigos» (🐶🐱). Filtran por categoría (Humor, Ternura, Cotidiano, Amistad).
- La selección en localStorage se persiste (`gatitos-category`), recordando la preferencia del usuario en futuras visitas.
- Los conteos de la portada y la selección ahora reflejan los videos filtrados, no todos.
- Estilos nuevos: `.category-filter`, `.filter-btn` con estado `.is-active`; responsive en móvil.

## 2026-10-25 — Dedicatorias al compartir + Gatito del día

- Se agregan cuatro dedicatorias predefinidas al compartir: «Esto me recordó a ti 🐱», «Para que te rías un ratito 😂», «Para mi grupo de la familia 👨‍👩‍👧‍👦» y «Mira, es igualito a tu gato 🪞». Al compartir, el usuario elige una y el mensaje se personaliza según la dedicatoria elegida.
- Se introduce el «Gatito del día»: un video destacado que es el mismo para todos ese día (cambia a medianoche). Aparece arriba del recorrido visual con miniatura y título.
- Nuevo componente `.daily-pet` con botón para reproducir el gatito del día.
- La función `buildShareText()` ahora acepta una dedicatoria como parámetro.
- Se exportan `SHARE_TEMPLATES` y `getDailyPet()` desde `discovery.js`.
- El componente Toast ahora soporta acciones con `onClick` además de enlaces (`href`).
- Estilos nuevos: `.daily-pet`, `.daily-button`, `.daily-cover`, `.daily-meta` y `.toast-action-btn`.
