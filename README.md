# GatitasXXX

Sitio exclusivo para mayores de 18 años que reúne widgets y enlaces de afiliado de **Stripcash (Stripchat)**, **TubeProfit** y **CrakRevenue**. El sitio no produce ni aloja contenido para adultos: todo se sirve desde los servidores de cada programa.

- Puerta de edad obligatoria antes de cualquier contenido (se recuerda 30 días en el navegador).
- Etiqueta RTA en `<meta name="rating">` y en la cabecera HTTP `Rating`.
- Páginas legales: `/terminos/`, `/privacidad/`, `/2257/`, `/reportar/` (DMCA y reportes). Se pueden leer sin pasar la puerta.
- Efectos visuales en `src/effects/` (aura de cursor, partículas, frases rotativas, cintas, revelado, botones magnéticos), con respeto a «reducir movimiento».

## Dónde se cambia cada cosa

| Qué | Archivo |
| --- | --- |
| Enlaces, widgets y códigos de afiliado | `src/config/affiliates.js` (guía: [docs/afiliados.md](docs/afiliados.md)) |
| Nombre, URL pública, responsable y correo legal | `src/config/site.js` |
| Texto de la puerta de edad | `src/components/AgeGate.jsx` |
| Texto de las páginas legales | `src/pages/Legal.jsx` |
| Portada | `src/App.jsx` |

## Ejecutar

Node.js 20.19+ o 22.12+.

```bash
npm ci
npm run dev
npm test
npm run build     # genera dist/ (portada, páginas legales, zonas, sitemap y robots)
npm run preview
```

## Publicar

Ver [docs/publicacion.md](docs/publicacion.md). El sitio es estático: `dist/` se puede subir tal cual a otro hosting si hace falta salir de Firebase.
