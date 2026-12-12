# Cobros Premium por SPEI y OXXO

Ningún procesador de tarjetas acepta GatitasXXX desde México (Mercado Pago, PayPal, CCBill, Segpay, Epoch y Verotel rechazaron). Los planes Premium se pagan directo a tu cuenta y tú los apruebas a mano.

| Plan | Precio | Acceso |
|---|---|---|
| 1 semana | 29 MXN | 7 días |
| 1 mes | 49 MXN | 30 días |
| 6 meses | 200 MXN | 180 días |

**Premium desbloquea:** sin banners de publicidad (se ocultan los widgets y códigos de anuncio; los enlaces y videos siguen), insignia «Premium» en «Mi cuenta» y acceso anticipado a secciones nuevas.

## Cómo funciona

1. La persona entra a **/planes/** con su cuenta, elige plan y método (SPEI u OXXO).
2. Se crea una orden con un código único, por ejemplo **`GatitasXXX K7P3QM`** (Firestore `orders/K7P3QM`).
3. Ve tus datos: CLABE, banco, titular y el **concepto** (SPEI) o el número de tarjeta (OXXO), con botones para copiar.
4. Paga y sube la **clave de rastreo** o el **folio del ticket** y una **foto del comprobante** (se reduce a ~600 KB y se guarda en la orden, sin Cloud Storage).
5. Te llega un correo «pago(s) Premium por revisar» (cada 15 min, Apps Script «Reporte GatitasXXX»).
6. Revisa tu banco y en **https://gatitasxxx-18.web.app/panel/#pagos** pulsa **Aprobar** (o **Rechazar** con un motivo que verá el cliente).
7. Al aprobar se escribe `subscriptions/{uid}` con la fecha de vencimiento. Si ya tenía Premium vigente, los días se suman al final.

Para quitar un Premium (por ejemplo, si el depósito se revirtió) usa **Quitar Premium** en la tabla «Cuentas Premium».

## Activar (una vez)

1. Pon tus datos en `src/config/plans.js` › `BANK`: `holder`, `bank`, `clabe` (18 dígitos) y `card` (16 dígitos, para OXXO; opcional). Los planes aparecen solos cuando la CLABE o la tarjeta son válidas.
2. Despliega reglas y sitio: `firebase deploy --only "firestore:rules,hosting"` (cuenta murrieta.filipo).
3. Actualiza el Apps Script del reporte con el nuevo `scripts/apps-script/Code.gs` (`clasp push`) y ejecuta **instalar** una vez para crear el aviso cada 15 minutos.

## Consejos

- Pide siempre el concepto exacto: así distingues cada pago en tu estado de cuenta.
- En OXXO el depósito no lleva concepto: compara el monto, la hora y el folio del ticket.
- OXXO cobra su comisión aparte al cliente; tu recibes el monto completo.
- Los ingresos son tuyos como persona física: consulta a tu contador sobre cómo declararlos.
