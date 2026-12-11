# Cobros Premium con Verotel

Planes: **29 MXN / 7 días**, **49 MXN / 30 días**, **200 MXN / 180 días** (`src/config/plans.js`).
Verotel no acepta pesos, así que cobra el equivalente en USD: 1.60, 2.70 y 11.00 (se cambia en
`PLANS` de `src/config/plans.js` **y** en `PLANS` de `scripts/apps-script/Pagos.gs`).
Cada pago lleva `custom3=GatitasXXX` (origen), `custom1` (cuenta del sitio) y `custom2` (plan).

> **Por qué Verotel:** Mercado Pago y PayPal prohíben el contenido para adultos, aunque la cuenta sea nueva.
> CCBill (rechazó la solicitud el 11-dic-2026), Segpay y Epoch solo aceptan empresas de EE. UU., Canadá, UE o Reino Unido.
> Verotel acepta comercios de todo el mundo, incluidas personas físicas.

Mientras `VEROTEL.shopID` o `VEROTEL.endpoint` estén vacíos, `/planes/` muestra «Muy pronto» y la caja del boletín.

## 1. Solicitud (Felipe, 10 minutos)

Abre https://controlcenter.verotel.com/registerWithYoursafe-merchant?type=BASIC y llena:

| Campo | Valor |
|---|---|
| Tipo | Persona física (individual / sole trader) |
| Nombre legal | Felipe de Jesús de Alba Murrieta |
| País | México |
| Correo | murrieta.filipo@gmail.com |
| Sitio web | https://gatitasxxx-18.web.app |
| Tipo de sitio | Adult membership / premium access (one-time passes) |
| Precios | 1.60, 2.70 y 11.00 USD (7, 30 y 180 días) |

Te pedirán identificación oficial (INE o pasaporte), comprobante de domicilio y abrir la cuenta Yoursafe donde
te depositan. Cuota Basic: €500 al año, exenta si vendes ≥ €100 por semana; 15.5 % por venta; 10 % de reserva por 6 meses.

Verotel revisa el sitio antes de aprobarlo: tiene términos, privacidad, 2257, reportes y etiqueta RTA.
Pregúntales si el plan de 1.60 USD cumple su precio mínimo.

## 2. Al aprobarte, en Verotel Control Center

1. **Websites › tu sitio**: copia el **Website ID** (`shopID`) y la **Signature Key** (es secreta, no la pegues en GitHub ni en el chat).
2. Success URL: `https://gatitasxxx-18.web.app/planes/?pago=ok` · Decline URL: `https://gatitasxxx-18.web.app/planes/?pago=no`.
3. Postback URL: la URL de la app web del paso 3.

## 3. Apps Script (mismo proyecto «Reporte GatitasXXX», cuenta murrieta)

1. Agrega `Pagos.gs` con `scripts/apps-script/Pagos.gs` y reemplaza `appsscript.json` (o `clasp push` desde `scripts/apps-script`).
2. ⚙️ Configuración del proyecto › **Propiedades de la secuencia de comandos**: `VEROTEL_SHOP_ID` y `VEROTEL_SIGNATURE_KEY`.
3. **Implementar › Nueva implementación › App web** · Ejecutar como: *Yo* · Acceso: *Cualquier usuario*. Copia la URL `…/exec`.
4. Ejecuta `revisarPagos` para confirmar que todo está.

## 4. Activar en el sitio

Pega `shopID` y la URL `…/exec` en `VEROTEL` de `src/config/plans.js`, luego `npm run build` y
`firebase deploy --only "firestore:rules,hosting"`. Haz una compra de prueba con el modo de prueba de Verotel:
Apps Script responde con una redirección y Verotel debe seguirla para leer «OK». Si no la sigue, reembolsa
automáticamente; en ese caso pasamos el postback a una Cloud Function (plan Blaze).

## Dónde se ve

- Cliente: `/planes/` muestra «Tu Premium está activo hasta…».
- Admin: `/panel/#pagos` (Premium activos, compras, cobrado en MXN y lista).
- Firestore: `subscriptions/{uid}` (estado y fecha) y `payments/*` (cada aviso de Verotel).
