# gatitasXXX

Copia independiente de Gatit@s (repositorio `app-gatitos`) con su propio proyecto Firebase (`gatitasxxx`) y una capa de efectos visuales: aura de cursor, partículas doradas con huellas, frases rotativas, cintas de texto infinitas, ruleta 3D de portadas que se arrastra, contadores animados, revelado al desplazar, inclinación 3D con brillo en las tarjetas y botones magnéticos. Los efectos viven en `src/effects/` y respetan «reducir movimiento».

Publicación: ver [docs/publicacion.md](docs/publicacion.md).

---

## Base: Gatit@s

Aplicación React para todo público con un catálogo curado de 50 YouTube Shorts de gatos, incrustados desde youtube-nocookie y reproducidos solo tras un clic. Cada tarjeta enlaza al video original en YouTube.

## Ejecutar

Node.js 20.19+ o 22.12+ y npm. Las versiones de las dependencias están fijadas y el archivo de bloqueo se conserva.

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Si el entorno no permite escuchar en todas las interfaces, usa `npm run dev -- --host 127.0.0.1`.

## Presentación común opcional

La presentación común se controla desde `src/config/media.js`. Para esta publicación, `SHARED_PREVIEW_VIDEO` queda vacío y el sitio no carga ningún MP4 local.

Para agregar una presentación después, coloca un MP4 autorizado en `public/media/`, define su ruta en `SHARED_PREVIEW_VIDEO`, vuelve a compilar y despliega. La presentación permanece separada de los enlaces del catálogo y nunca se reproduce automáticamente.

## Catálogo y proveedores

- `src/data/catalog.js`: entradas reales; comienza vacío.
- `src/config/site.js`: nombre del sitio y cantidad total de espacios.
- `src/config/providers.js`: proveedores aprobados; comienza vacío.
- `src/lib/video.js`: validación de enlaces y miniaturas.
- `src/components/`: aviso, tarjetas, identidad visual y reproductor.

Para agregar contenido, sigue [la guía de contenido](docs/contenido.md). Se requiere un identificador único, título, proveedor, enlace oficial de inserción y estado publicado. Los campos opcionales no se inventan cuando faltan.

El reproductor externo solo se monta al seleccionar «Ver video». Un enlace inválido muestra un error; no se sustituye silenciosamente con la presentación común. La aplicación no descarga ni retransmite videos de los proveedores.

## Acceso y privacidad

El sitio es para todo público: no hay aviso de edad y el catálogo se muestra directamente. Solo se incorporan videos aptos para cualquier edad.

No hay analítica, registro de usuarios, pagos, formularios, fuentes remotas ni servicios de datos. Los proveedores externos pueden realizar sus propias solicitudes cuando se abra su reproductor; revisa sus condiciones al incorporarlos. No publiques claves ni credenciales.

## GitHub y Hosting

Repositorio privado: [AISENSITIVITYSOLUTIONS/app-gatitos](https://github.com/AISENSITIVITYSOLUTIONS/app-gatitos), rama existente `master`. Se conserva esa rama y su historial.

El proyecto Firebase independiente comprobado es `app-gatitos-web`. La asociación está en `.firebaserc` y Hosting sirve `dist`. No se requieren Firestore, Storage ni Authentication.

Consulta [publicación](docs/publicacion.md), [dominio](docs/dominio.md) y [estado y verificaciones](docs/estado.md). Preparar los archivos de Hosting no equivale a haber desplegado: el estado real se registra en la guía de estado.

## Verificaciones

`npm test` comprueba restricciones de URLs, ausencia de proveedores y catálogo vacío. La compilación de producción pasa. También se probaron las interacciones del aviso, sesión, salida neutral, seis tarjetas, video principal desactivado, cierre, devolución del foco y error multimedia en un DOM de pruebas.

La revisión visual por tamaño de pantalla, la decodificación multimedia real y el comportamiento nativo del diálogo requieren una comprobación en navegador; el entorno de esta ejecución no permitió completarlas.

[Historial de cambios](CHANGELOG.md).
