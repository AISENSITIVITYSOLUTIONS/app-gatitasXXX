# Publicación de gatitasXXX en Firebase Hosting

Proyecto Firebase propio: `gatitasxxx` (asociado en `.firebaserc`). Es independiente de `app-gatitos-web`; no despliegues este repositorio en el proyecto de Gatit@s.

Si el ID `gatitasxxx` ya está ocupado en Firebase, usa otro (por ejemplo `gatitasxxx-nni`) y cámbialo también en `.firebaserc` y en `SITE.url` (`src/config/site.js`).

## Primera vez (PowerShell, en la PC de Felipe)

```powershell
cd "H:\Telegram Desktop\0 NNI issues"
git clone https://github.com/AISENSITIVITYSOLUTIONS/gatitasXXX.git
cd gatitasXXX
npm install
firebase login                     # cuenta fdealbam@nni.ai
firebase projects:create gatitasxxx --display-name "gatitasXXX"
firebase use gatitasxxx
npm run build
firebase deploy --only hosting
```

El sitio queda en `https://gatitasxxx.web.app`.

## Inicio de sesión y generador con IA (opcional)

Sin archivo `.env`, el sitio funciona completo (catálogo, Sorpréndeme, compartir, ruleta y efectos) y simplemente oculta el botón «Entrar». Para activar el inicio de sesión:

1. Consola de Firebase › proyecto gatitasxxx › Configuración del proyecto › Tus apps › Web (`</>`) › registra la app.
2. Copia `.env.example` como `.env` y pega los valores de `firebaseConfig`.
3. Authentication › Comenzar › activa Correo/contraseña y Google.
4. El generador de video (Functions, Firestore, Storage) requiere plan Blaze y los secretos `WAN_API_KEY` y `MINIMAX_API_KEY`; ver `functions/.env.example`.

## Publicar cambios después

```powershell
git checkout master
git pull
npm install
npm run build
firebase deploy --only hosting
```

Recarga el sitio con Ctrl + Shift + R.

## Verificar

1. El catálogo aparece sin aviso de edad.
2. Ruleta: arrastrar gira, las flechas avanzan y tocar la portada del frente reproduce el video.
3. Cursor con aura (solo PC), barra de progreso arriba, partículas en la portada, tarjetas que aparecen al desplazar e inclinación 3D al pasar el mouse.
4. Con «reducir movimiento» activado en el sistema, las animaciones se detienen.
5. Revisa PC, tableta, Android e iPhone.
