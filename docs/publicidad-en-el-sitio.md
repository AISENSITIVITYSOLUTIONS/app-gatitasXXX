# Publicidad de otros en GatitasXXX

Cómo cobrar por mostrar anuncios de terceros. Revisado el 22 de diciembre de 2026 en las páginas oficiales.

## Hoy: patrocinadores directos

El anunciante trata contigo, sin red de por medio. No hay mínimo de visitas ni hace falta dominio propio.

1. Llega un correo desde https://gatitasxxx-18.web.app/anunciate/ (o tú ofreces el espacio).
2. Abre el sitio del anunciante y revisa que cumpla las reglas de esa página. Mándale el conteo real de visitas.
3. Acuerden precio y fechas. Cobra **antes** de publicar.
4. Guarda la imagen (600 × 300) en `public/patrocinadores/` y agrega el anuncio a `SPONSORS` en `src/config/sponsors.js`.
5. `npm run build` y despliega. Al pasar la fecha `until`, el anuncio deja de verse solo.

Nunca pegues scripts, píxeles ni imágenes alojadas por el anunciante.

## Redes de anuncios: todavía no

| Red | Mínimo de visitas publicado | Pago mínimo por Paxum | Qué lo impide hoy |
|---|---|---|---|
| [ExoClick](https://www.exoclick.com/guidelines/publishers) | No | 20 USD/EUR | No acepta dominios de alojamiento gratuito o compartido |
| [JuicyAds](https://www.juicyads.com/aup/) | No | Desde 25 USD en general | No acepta anuncios en subdominios; rechaza sitios que son sobre todo enlaces de afiliado; prohíbe iframes sin permiso; multa de 250 USD por infracción |
| [HilltopAds](https://hilltopads.com/legal) | No, pero rechaza sitios sin tráfico | 20 USD | No acepta alojamiento web gratuito (salvo blogs) |
| [Adsterra](https://adsterra.com/publishers-terms-managed/) | No, pero puede rechazar audiencias muy pequeñas | 5 USD | Sus términos listan la pornografía como contenido no aceptado |
| [TrafficStars](https://trafficstars.com/policies/terms-and-conditions.html) | No | 100 USD (según una reseña) | Sin prohibición de subdominios en sus términos; no se pudo leer su guía para sitios. Aprobación a su criterio |
| [PopAds](https://www.popads.net/terms-of-service.html) | No | 5 USD, sin Paxum confirmado | Solo ventanas emergentes; chocan con TubeProfit y molestan al visitante |
| TrafficJunky | Ninguno (reseña de 2020) | 50 USD (reseña de 2020) | Sin requisitos oficiales localizados |

**Cuándo volver a verlo:** con dominio propio y unas 300 visitas diarias (referencia nuestra, no un requisito de las redes). Empezar por ExoClick o JuicyAds con un solo banner.

**Cuánto daría:** con 4 visitas al día son unas 120 impresiones de un banner al mes. Aun a 1 USD por cada mil (supuesto optimista), serían 0.12 USD al mes.

## Reglas de los programas actuales

- **[Stripcash](https://stripcash.com/terms):** sus términos no prohíben anuncios de otros en el sitio. Sí prohíben mandarle tráfico por ventanas emergentes o redes de terceros sin permiso escrito, y promover sitios con contenido robado o ilegal.
- **[TubeProfit](https://www.tubeprofit.com/?action=terms):** permite participar en otros programas. No acepta tráfico de iframes, bots ni «clickunder».

## Si algún día se usa una red

El código de una red **no** debe ir en `adCode` sin preguntar antes: ese espacio lo muestra dentro de un iframe (`/zonas/`), y JuicyAds, Adsterra y HilltopAds lo restringen. Pide permiso escrito o coloca el código como lo indique la red, y actualiza antes el aviso de privacidad y el de cookies.
