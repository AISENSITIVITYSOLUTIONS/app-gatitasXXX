# Cobros Premium con CCBill

Planes: **29 MXN / 7 días**, **49 MXN / 30 días**, **200 MXN / 180 días** (`src/config/plans.js`).
Cada pago lleva `X-ref=GatitasXXX`, `X-uid` (cuenta del sitio) y `X-plan`, que CCBill devuelve en sus avisos.

> **Por qué no Mercado Pago ni PayPal:** Mercado Pago pone la pornografía y el entretenimiento
> para adultos en su lista de actividades prohibidas, y PayPal prohíbe el "contenido sexual entregado por
> medio digital", incluidas las suscripciones a sitios web. Cobrar con la cuenta de otro negocio
> (Scooters, AllAIs) pone en riesgo esa cuenta y su saldo.

Mientras `CCBILL.flexId` esté vacío, `/planes/` muestra los precios con «Muy pronto» y la caja del boletín.

## 1. Solicitar la cuenta (Felipe, una vez)

1. Abre https://ccbill.com, pulsa **Sign Up** (cuenta de comerciante) y elige **Adult / Subscription site**.
2. Responsable: Felipe de Jesús de Alba Murrieta, sitio https://gatitasxxx-18.web.app (después: dominio propio).
3. Pregunta a tu ejecutivo de CCBill (por escrito):
   - ¿Pueden cobrar en **pesos (MXN, código 484)**? Si no, usaremos USD.
   - El plan de 29 MXN (~1.60 USD) está **por debajo del mínimo** habitual (2.95 USD). Pide que lo aprueben
     o súbelo (ej. 59 MXN / semana).
   - Si quieres renovación automática: pide **periodos de 7 y 180 días** (por defecto solo 30, 60 y 90).
4. CCBill revisa el sitio: exige términos, privacidad, 2257 y que **lo que se vende sea contenido propio o con licencia**.
   Hoy los videos son widgets de terceros gratis; define qué recibe quien paga antes de enviar la solicitud.

## 2. Configurar en CCBill Admin

1. **FlexForms › Payment Flows**: crea un formulario con **Dynamic Pricing** activado. Copia el **Flex ID** (UUID).
2. Aprobado: `https://gatitasxxx-18.web.app/planes/?pago=ok` · Rechazado: `https://gatitasxxx-18.web.app/planes/?pago=no`.
3. **Account Info › Encryption/Salt**: copia la salt (es secreta, no la pegues en GitHub ni en el chat).
4. Anota la subcuenta de 4 dígitos (`clientSubacc`).

## 3. Webhook (Apps Script, gratis)

En el proyecto de Apps Script «Reporte GatitasXXX» (murrieta.filipo):

1. Agrega el archivo `Pagos.gs` con el contenido de `scripts/apps-script/Pagos.gs` y actualiza `appsscript.json`
   (o `clasp push` desde `scripts/apps-script`).
2. Ejecuta **crearClaveWebhook** y copia la clave del registro.
3. **Implementar › Nueva implementación › App web** · Ejecutar como: *Yo* · Acceso: *Cualquier usuario*.
4. En CCBill Admin › **Account Info › Webhooks**: URL = `URL_DE_LA_APP_WEB?k=CLAVE`, formato JSON, todos los eventos.

Nota: Apps Script responde con una redirección (302). El aviso se procesa igual y los repetidos se ignoran
(`payments/{id}`), pero si CCBill marca errores, pasamos el webhook a una Cloud Function (requiere plan Blaze).

## 4. Activar en el sitio

```bash
CCBILL_SALT=tu_salt node scripts/ccbill-digest.mjs
```

Pega cada `digest` en `PLANS`, y `flexId`, `clientSubacc` (y `currencyCode`/`price` si cambian) en `CCBILL`.
Después: `npm run build` y `firebase deploy --only "firestore:rules,hosting"`.

## Dónde se ve

- Cliente: `/planes/` muestra «Tu Premium está activo hasta…».
- Admin: `/panel/#pagos` (Premium activos, compras, cobrado en MXN y lista).
- Firestore: `subscriptions/{uid}` (estado y fecha) y `payments/*` (cada aviso de CCBill).
