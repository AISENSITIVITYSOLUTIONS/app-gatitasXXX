# Publicación de GatitasXXX en Firebase Hosting (cuenta de Google aparte)

GatitasXXX vive en una cuenta de Google dedicada solo a este sitio (**murrieta.filipo@gmail.com**), separada de fdealbam@nni.ai. Si Google llegara a suspender esa cuenta por el contenido para adultos, los demás proyectos no se ven afectados. No agregues esa cuenta como miembro de proyectos de NNI ni al revés.

## Primera vez (PowerShell, en la PC de Felipe)

1. Crea la cuenta de Google en https://accounts.google.com/signup y entra con ella a https://console.firebase.google.com/ para aceptar los términos.
2. En la terminal:

```powershell
cd "H:\Telegram Desktop\0 NNI issues\App GatitasXXX"
git fetch origin
git checkout master
git pull
npm install
firebase logout                    # cierra la sesión de fdealbam@nni.ai
firebase login                     # entra con murrieta.filipo@gmail.com
firebase projects:create gatitasxxx-18 --display-name "GatitasXXX"
firebase use gatitasxxx-18
npm run build
firebase deploy --only hosting
```

El sitio queda en `https://gatitasxxx18.com` (ver «Dominio propio»).

Si `gatitasxxx-18` ya está ocupado, elige otro ID (por ejemplo `gatitasxxx-mx`) y cámbialo en **dos** lugares antes de compilar: `.firebaserc` (`"default"`) y `url` en `src/config/site.js`.

3. Al terminar, si vas a seguir trabajando en otros proyectos de NNI: `firebase logout` y `firebase login` con fdealbam@nni.ai. Para no cerrar sesión cada vez, puedes tener las dos cuentas: `firebase login:add murrieta.filipo@gmail.com` y luego, dentro de esta carpeta, `firebase login:use murrieta.filipo@gmail.com`.

## Sitio anterior (gatitasxxx.web.app)

El proyecto `gatitasxxx` de la cuenta fdealbam@nni.ai sigue mostrando la versión de gatitos. Cuando la nueva esté arriba, puedes apagarlo desde esta carpeta con la cuenta de NNI:

```powershell
firebase login:use fdealbam@nni.ai
firebase hosting:disable --project gatitasxxx
```

## Publicar cambios después

```powershell
git checkout master
git pull
npm install
npm run build
firebase deploy --only hosting --project gatitasxxx-18
```

Verifica en vivo con Ctrl + Shift + R.

## Dominio propio (gatitasxxx18.com, desde el 2026-12-23)

- Comprado en Namecheap, cuenta marcelinopiquette. Los DNS están en Namecheap › Domain List › Manage › Advanced DNS.
- `firebase.json` publica dos sitios de Hosting del mismo proyecto:
  - `gatitasxxx-18-76d1d`: el sitio real (`dist/`), con el dominio gatitasxxx18.com conectado.
  - `gatitasxxx-18`: el sitio anterior (`redirect/`). Solo manda cada página de gatitasxxx-18.web.app a la misma página del dominio, con un 301. No lo borres: los enlaces viejos y Google dependen de él.
- La redirección deja fuera las rutas que empiezan con `/go`, para que el archivo de verificación de Search Console (`google….html`, en `redirect/`) siga respondiendo.
- `firebase deploy --only hosting` publica los dos.

## Salir de Firebase

`npm run build` deja todo en `dist/` (HTML estático). Para otro hosting que acepte contenido para adultos, sube esa carpeta y replica las cabeceras de `firebase.json` (`Rating`, `X-Frame-Options: SAMEORIGIN`, `nosniff`).
