# Conectar el subdominio solicitado

Destino futuro: `gatitos.nni.ai`, en Firebase Hosting del proyecto independiente `app-gatitos-web`.

**Estado (16 oct 2026): conectado.** `https://gatitos.nni.ai` sirve el sitio publicado desde Firebase Hosting.

## Firebase

1. Abre Hosting en el proyecto comprobado.
2. Selecciona «Agregar dominio personalizado» e introduce el subdominio solicitado.
3. Lee el procedimiento que Firebase muestre para ese dominio.
4. Conserva los registros exactos de verificación y conexión: tipo, nombre/host y valor. Si Firebase solicita verificaciones adicionales, sigue los valores de ese mismo asistente.

## Namecheap

1. Accede a la cuenta que administra el dominio y abre su configuración DNS.
2. Comprueba dónde se gestionan realmente los servidores de nombres. Si Namecheap no administra la zona, los registros se agregan en el proveedor DNS activo.
3. Copia únicamente los registros indicados por Firebase. No inventes valores A, AAAA, CNAME ni TXT.
4. Para un subdominio, algunos formularios muestran solo el nombre relativo. Ajusta el formato del campo a las instrucciones de Namecheap sin alterar el destino ni duplicar el dominio.
5. Revisa conflictos únicamente en ese host. Conserva los registros de correo, otros subdominios y servicios ajenos.

| Dato requerido | Estado |
| --- | --- |
| Dominio solicitado | `gatitos.nni.ai` |
| Proyecto Hosting comprobado | `app-gatitos-web` |
| Registro de verificación | Pendiente de emitir por Firebase. |
| Registro de conexión | Pendiente de emitir por Firebase. |
| Cambios DNS | No realizados. |
| HTTPS del subdominio | Pendiente de configuración y comprobación. |

## Comprobación

Después de añadir los valores reales, comprueba su resolución DNS y vuelve al asistente de Firebase. Espera a que Firebase confirme la conexión y el certificado HTTPS; no inventes un plazo fijo de propagación.

Cuando HTTPS esté activo, revisa la página inicial, las rutas, los recursos y la presentación común. La aplicación utiliza rutas del sitio y no depende de una dirección provisional. Registra la conexión como completa solo después de esas comprobaciones.

