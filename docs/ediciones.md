# Ediciones semanales

Sale una edición nueva cada **viernes** con **10 Shorts**. Los lunes, una tarea programada de Claude prepara la edición siguiente y abre un PR; Felipe lo revisa, lo fusiona y publica antes del viernes.

## Cómo se agrega una edición

1. En `src/data/editions.js`, añadir al final de `EDITIONS`:
   `{ number: N, date: 'AAAA-MM-DD' (viernes), title: 'Edición 0N', intro: '…' }`.
2. En `src/data/catalog.js`, añadir los 10 videos al final con `edition: N`, `author` (nombre del canal según el oEmbed oficial de YouTube), `title`, `category` y `description` en español.
3. Genera la imagen para compartir: `python3 scripts/og_image.py N` (crea `public/og/edicion-0N.jpg`; requiere Pillow y acceso a i.ytimg.com).
4. `npm test` y `npm run build`. La compilación crea `dist/edicion/0N/index.html`, actualiza `sitemap.xml` y `robots.txt`.

Cada edición tiene su propia página, `/edicion/0N/`, con título, texto, lista de videos legible por buscadores y vista previa al compartir. La app hace el resto: muestra primero los videos de la edición más reciente con la etiqueta «Nuevo», pone tres de ellos en la portada y avisa a quien regresa desde una edición anterior.

## Criterios de selección

- YouTube Short vertical (miniatura `oar2` disponible) e inserción permitida (oEmbed responde 200).
- Apto para todo público. Se excluyen: piezas generadas con IA, animaciones, animales heridos o en peligro, sustos fuertes y miniaturas engañosas.
- Sin duplicados con el catálogo; variedad de categorías (Ternura, Humor, Curiosidad, Cotidiano, Amistad) y de canales.
- Revisar también que los videos existentes sigan disponibles; si alguno ya no responde, proponer su retiro en el mismo PR.

## Dominio

`SITE.url` en `src/config/site.js` define la dirección de enlaces canónicos, sitemap y vistas previas. Es `https://gatitos.nni.ai`, el subdominio conectado en Firebase Hosting (ver `docs/dominio.md`).
