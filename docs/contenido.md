# Contenido y presentación común opcional

## Agregar o reemplazar la presentación

La versión publicable actual no carga un MP4 local. `SHARED_PREVIEW_VIDEO` está vacío para que el sitio funcione con los seis espacios pendientes sin depender de un archivo de video.

Para agregar una presentación común:

1. Coloca un MP4 autorizado en `public/media/`.
2. Define su ruta en `SHARED_PREVIEW_VIDEO` dentro de `src/config/media.js`.
3. Configura `SHARED_PREVIEW_POSTER` solo si existe una imagen autorizada. Una cadena vacía mantiene un estado neutral.
4. Ejecuta `npm test` y `npm run build`; publica la nueva compilación en el proyecto confirmado.

La presentación es común a todas las tarjetas y no es una vista previa del contenido de cada ficha. Solo se monta al pulsar «Ver presentación», con controles manuales y `preload="none"`. Al cerrar, el video se pausa y se retira. Si no hay ruta configurada o falla la carga, aparece «La presentación no está disponible por el momento».

Se recomienda conservar MP4/H.264/AAC al agregar o reemplazar el archivo. Si un reemplazo utiliza otros códecs, comprueba su reproducción o conviértelo antes de publicar.

Para comprobar un reemplazo:

```bash
ffprobe -v error -show_streams -show_format public/media/nombre-del-video.mp4
```

## Incorporar un proveedor

La lista `APPROVED_PROVIDERS` comienza vacía. Antes de habilitar una fuente:

1. Recibe el enlace oficial de inserción y la autorización del titular.
2. Consulta la documentación oficial del proveedor: formato de URL, dominios exactos, parámetros y requisitos del iframe.
3. En `src/config/providers.js`, crea una clave de proveedor y define:
   - `allowedHosts`: nombres de host exactos; sin comodines ni subdominios implícitos.
   - `embedPathPattern`: expresión de ruta anclada con `^` y `$`, limitada al formato oficial.
   - `allowedQueryParams`: únicamente los parámetros oficiales necesarios.
   - `sandbox`, `allow` y, si corresponde, `referrerPolicy`: valores comprobados para esa fuente, con los mínimos permisos necesarios.
4. En `firebase.json`, reemplaza `frame-src 'none'` por las fuentes HTTPS exactas aprobadas. No cambies las demás directivas para admitir enlaces arbitrarios.
5. Prueba el enlace real con controles manuales, incluidos los errores y el cierre; después recompila y despliega.

El validador rechaza esquemas distintos de HTTPS, credenciales en la URL, puertos no estándar, fragmentos, hosts no aprobados, rutas ajenas, parámetros desconocidos y parámetros de autoplay activos. No acepta HTML de inserción: extrae solo la URL oficial y valídala.

No descargues videos externos, no los agregues al repositorio y no eludas restricciones del proveedor. Los eventos de carga de un iframe no acreditan que el contenido se haya reproducido; algunos errores internos no se pueden observar desde otro dominio.

## Agregar una entrada real

Edita únicamente `CATALOG` en `src/data/catalog.js`. Cada objeto puede contener los siguientes campos:

| Campo | Requisito | Uso |
| --- | --- | --- |
| id | Obligatorio, único | Identificador estable. |
| title | Obligatorio | Título proporcionado por el titular. |
| provider | Obligatorio | Clave de un proveedor aprobado. |
| embedUrl | Obligatorio | URL HTTPS de inserción oficial. |
| status | Obligatorio | Usa `published` para mostrar una entrada validada. |
| description | Opcional | Descripción suministrada. |
| category | Opcional | Categoría suministrada. |
| thumbnailUrl | Opcional | Imagen autorizada; recurso local o HTTPS. |
| duration | Opcional | Duración suministrada para mostrar como texto. |
| publishedAt | Opcional | Fecha proporcionada; se conserva como metadato. |
| featured | Opcional | Indicador de selección destacada. |

Los títulos, descripciones y categorías se renderizan como texto, no como HTML. No se inventan datos ausentes. Sin miniatura, o si esta falla, la tarjeta muestra un recurso visual neutral.

Las entradas deben tener estado publicado y enlace válido para mostrarse. Cada tarjeta real sustituye un espacio pendiente hasta alcanzar la cantidad configurada; si hay más entradas reales, el catálogo crece. Los espacios pendientes no son entradas del catálogo.

La búsqueda aparece a partir de seis entradas reales. El filtro de categoría aparece cuando también existen al menos dos categorías. No se muestran estos controles en el catálogo inicial vacío.

## Errores frecuentes

- **Presentación ausente:** comprueba la ruta central, la existencia del MP4 y la nueva compilación. Si la ruta queda vacía, la aplicación mantiene el catálogo utilizable.
- **Video principal desactivado:** falta una entrada real publicada con proveedor y enlace validado.
- **Proveedor válido que no carga:** comprueba su documentación, CSP, sandbox y permisos; no amplíes la lista a todos los dominios.
- **Video antiguo después de reemplazarlo:** confirma que el nuevo archivo esté en `dist/media/` y que se haya desplegado.
