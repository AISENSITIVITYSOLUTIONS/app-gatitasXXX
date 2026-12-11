# Reporte diario de visitas (gratis, sin plan Blaze)

Un script de Google (Apps Script) en la cuenta **murrieta.filipo@gmail.com** corre cada mañana a las 8 AM (hora de México):

1. Lee Google Analytics 4 (propiedad con `G-LPQNWFN2T1`): visitantes, sesiones y páginas por día (30 días), de dónde llegan, páginas, países y dispositivos (7 días).
2. Guarda el resultado en Firestore `stats/ga`, que el panel muestra en la pestaña **Visitas** de https://gatitasxxx-18.web.app/panel/.
3. No cuenta como suscriptores ni usuarios a murrieta.filipo@gmail.com ni fdealbam@gmail.com; sus navegadores tampoco se miden en Analytics (se marcan al iniciar sesión con esas cuentas o abrir el panel).
4. Manda un correo con el resumen a los destinatarios de la pestaña **Visitas** (se guardan en `stats/config`; si no hay, va a fdealbam@gmail.com y aeelenmirandagtz@gmail.com).

## Instalación (una sola vez, ~3 minutos)

1. Entra con murrieta.filipo@gmail.com a https://script.google.com/home/start y pulsa **Nuevo proyecto**. Ponle de nombre «Reporte GatitasXXX».
2. Engrane ⚙️ **Configuración del proyecto** › marca **«Mostrar el archivo de manifiesto appsscript.json en el editor»**.
3. Vuelve al editor (`< >`): abre `appsscript.json`, borra todo y pega el contenido de `scripts/apps-script/appsscript.json`.
4. Abre `Código.gs`, borra todo y pega `scripts/apps-script/Code.gs`. Guarda (Ctrl + S).
5. Arriba elige la función **instalar** y pulsa **Ejecutar**. Acepta los permisos (Google dirá «app no verificada»: es tu propio script; pulsa *Configuración avanzada › Ir a Reporte GatitasXXX*).
6. Listo: llega el primer correo y la pestaña Visitas se llena. Desde ahí sale cada mañana solo.

Para cambiar quién recibe el correo, usa la pestaña **Visitas** del panel (máximo 10 correos). No hay que tocar el script.
