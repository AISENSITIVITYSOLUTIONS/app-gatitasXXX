# Boletín y panel de admin

**App de admin:** https://gatitasxxx-18.web.app/panel/ (solo murrieta.filipo con Google). Pestañas: Resumen, Suscriptores, Usuarios, Guías y Afiliados. Se instala como app: en el celular, menú del navegador › «Agregar a la pantalla principal»; en la PC, botón «Instalar app» o el ícono de instalar en la barra de direcciones. Los usuarios registrados se guardan en Firestore `members/{uid}` al iniciar sesión (las cuentas anteriores aparecen cuando vuelven a entrar).

- **Dónde se registran:** caja «Lo nuevo, en tu correo» al final de la portada y de cada guía (ES y EN). Piden correo y una casilla obligatoria (18+ y acepto recibir correos).
- **Dónde se guardan:** Firestore del proyecto `gatitasxxx-18-76d1d`, colección `subscribers` (correo, idioma, página, fecha). Capa gratuita (Spark): 20 000 escrituras y 50 000 lecturas al día.
- **Ver las métricas:** https://gatitasxxx-18.web.app/panel/ → «Entrar con Google» con murrieta.filipo@gmail.com. Muestra total, correos únicos, hoy, 7 y 30 días, bajas, altas por día, de qué página vienen y la lista. Botón «Descargar CSV».
- **Dar de baja:** cada persona tiene su enlace (`/baja/?t=…`), que sale al suscribirse y en la columna `enlace_baja` del CSV. Ponlo al pie de cada correo que envíes. Si alguien lo pide por correo, quítalo desde el panel con «Quitar».
- **Agregar otro admin:** el correo va en dos lugares: `ADMINS` en `src/lib/subscribe.js` y `isAdmin()` en `firestore.rules`.

## Primera vez (una sola vez, en la PC)

```powershell
cd "H:\Telegram Desktop\0 NNI issues\App GatitasXXX\app-gatitasXXX"
firebase login:use murrieta.filipo@gmail.com
firebase firestore:databases:create "(default)" --location nam5 --project gatitasxxx-18-76d1d
npm run build
firebase deploy --only "firestore:rules,hosting" --project gatitasxxx-18-76d1d
```

Después, cada publicación normal es `firebase deploy --only "firestore:rules,hosting"`.
