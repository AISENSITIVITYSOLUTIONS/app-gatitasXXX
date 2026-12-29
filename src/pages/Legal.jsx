import { SITE } from '../config/site.js';
import { PLANS_ENABLED } from '../config/plans.js';
import { legalPagesIn, HOME } from '../routes.js';
import { t } from '../i18n.js';
import { BODIES_EN } from './LegalEn.jsx';
import { BODIES_ZH } from './LegalZh.jsx';
import { BODIES_HI } from './LegalHi.jsx';
import { CookieSettingsButton } from '../components/CookieNotice.jsx';

const Mail = () => <b>{SITE.contactEmail}</b>;
// Con los planes Premium activos se agrega la sección 4 y las siguientes se recorren.
const n = (k) => k + (PLANS_ENABLED ? 1 : 0);

function Terminos() {
  return <>
    <p>Estos términos regulan el uso de {SITE.name} ({SITE.url}), operado por {SITE.operator} desde {SITE.country.es}. Al entrar al sitio los aceptas; si no estás de acuerdo, no lo uses.</p>
    <h2>1. Solo personas adultas</h2>
    <p>El sitio es exclusivamente para personas de 18 años o más, o de la mayoría de edad que establezca la ley de su lugar de residencia si es mayor. Está prohibido el acceso a menores. Si ver material para adultos está prohibido donde te encuentras, no entres. Eres responsable de impedir que menores usen tu dispositivo para acceder al sitio.</p>
    <h2>2. Qué es {SITE.name}</h2>
    <p>{SITE.name} es un directorio que muestra widgets, banners y enlaces de afiliado proporcionados por programas de terceros (como Stripcash/Stripchat, CrakRevenue y TubeProfit). También muestra una selección de videos de XVideos insertados con el reproductor oficial de esa plataforma; no son enlaces de afiliado, no recibimos comisión por ellos y no forman parte de ningún plan de pago. {SITE.name} no produce, aloja, transmite ni almacena videos, imágenes ni transmisiones en vivo: todo ese contenido se sirve desde los servidores de cada proveedor, bajo sus propios términos, políticas y verificaciones.</p>
    <h2>3. Enlaces de afiliado y patrocinadores</h2>
    <p>Algunos enlaces y widgets son de afiliado: si te registras o compras en un sitio de terceros, {SITE.name} puede recibir una comisión, sin costo adicional para ti. Cualquier pago, suscripción o reembolso se gestiona directamente con ese tercero. Los espacios marcados «Patrocinador» son anuncios pagados por terceros; {SITE.name} no controla sus sitios ni sus productos.</p>
    {PLANS_ENABLED && <>
      <h2>4. Planes Premium y pagos</h2>
      <p>{SITE.name} ofrece planes Premium opcionales (1 semana por 29 MXN, 1 mes por 49 MXN o 6 meses por 200 MXN) para cuentas registradas. Se pagan por transferencia SPEI o depósito en efectivo en OXXO a la cuenta que se muestra en la página de planes, escribiendo el concepto indicado. {SITE.name} no pide ni guarda datos de tarjetas. El acceso se activa cuando confirmamos el depósito, normalmente el mismo día. Cada plan es un pago único sin renovación automática y el acceso dura el periodo pagado. Si no podemos identificar o confirmar un pago, lo devolvemos a la cuenta de origen. Para aclaraciones o reembolsos escríbenos a <Mail />.</p>
    </>}
    <h2>{n(4)}. Tu cuenta</h2>
    <p>Algunas secciones, como «Videos», piden una cuenta gratuita de {SITE.name}. Al crearla confirmas de nuevo que eres mayor de edad. Eres responsable de mantener tu contraseña en secreto y de no compartir la cuenta. Podemos suspender o borrar cuentas que incumplan estos términos. Puedes eliminar tu cuenta cuando quieras desde «Mi cuenta». La cuenta de {SITE.name} es distinta de las cuentas que abras en los sitios de terceros.</p>
    <h2>{n(5)}. Uso aceptable</h2>
    <p>No puedes usar el sitio para fines ilegales, intentar vulnerar su seguridad, extraer su contenido de forma automatizada ni facilitar el acceso a menores. {SITE.name} tiene tolerancia cero con el material de abuso sexual infantil y con el contenido no consentido; reporta cualquier caso en <a href="/reportar/">Reportar contenido</a>.</p>
    <h2>{n(6)}. Sin garantías y limitación de responsabilidad</h2>
    <p>El sitio se ofrece «tal cual». {SITE.name} no controla ni garantiza el contenido, la disponibilidad o las prácticas de los sitios de terceros y no responde por daños derivados de su uso, en la medida que lo permita la ley aplicable.</p>
    <h2>{n(7)}. Cambios</h2>
    <p>Podemos modificar estos términos; la versión vigente es la publicada en esta página.</p>
    <h2>{n(8)}. Contacto</h2>
    <p>Dudas sobre estos términos: <Mail />.</p>
  </>;
}

function Privacidad() {
  return <>
    <p>{SITE.operator} es responsable del tratamiento de los datos que se generan al usar {SITE.name}. Contacto: <Mail />.</p>
    <h2>Lo que guardamos nosotros</h2>
    <p>{SITE.name} guarda en tu navegador (almacenamiento local) la fecha en que confirmaste ser mayor de edad, para no preguntarte de nuevo durante {SITE.ageGateDays} días, y tu decisión sobre las cookies de analítica. Puedes borrarlas limpiando los datos del sitio en tu navegador.</p>
    <p>Si llegas desde un anuncio, guardamos solo mientras dura tu visita (almacenamiento de sesión) el nombre de la campaña y un identificador de clic anónimo que pone la red de anuncios, para saber qué anuncio funcionó. No cargamos píxeles ni cookies de las redes de anuncios.</p>
    <h2>Conteo de visitas sin cookies</h2>
    <p>Para saber cuántas visitas recibe el sitio, cada página vista suma uno a contadores diarios y anónimos en nuestra base de datos (Google Firebase): número de páginas vistas y de visitas, la sección vista, el sitio del que llegas (por ejemplo, un buscador o una red social), si usas móvil o computadora, el idioma y si hubo algún gesto (mover el ratón, tocar la pantalla o usar el teclado), solo como sí o no, para distinguir personas de robots. También suma uno cuando abres un enlace a un sitio externo: a qué programa lleva y desde qué tipo de sitio llegaste. No usa cookies, no guarda tu dirección IP ni ningún identificador, y no permite saber quién eres ni seguir tus visitas. Solo se guarda en tu navegador, mientras la pestaña esté abierta, una marca con el tipo de sitio del que llegaste, para no contar dos veces la misma visita.</p>
    <h2>Medición de visitas (Google Analytics)</h2>
    <p>Solo si pulsas «Aceptar» en el aviso de cookies, usamos Google Analytics 4, de Google LLC, para contar visitas de forma agregada: cuántas personas entran, desde qué sitio o buscador llegan, qué páginas ven, el país o ciudad aproximados, el tipo de dispositivo y si se suscriben al boletín. Google Analytics usa cookies (como _ga) y no guarda tu dirección IP completa. Desactivamos las señales de Google y la personalización de anuncios, y no enviamos tu correo ni ningún dato que te identifique. Si no aceptas, no se carga nada de Google Analytics. Los datos se conservan según la configuración de retención de Google Analytics (máximo 14 meses) y Google los trata conforme a su <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">política de privacidad</a>.</p>
    <p><CookieSettingsButton lang="es" /></p>
    <h2>Tu cuenta</h2>
    <p>Para ver la sección de videos te pedimos una cuenta gratuita. Si te registras guardamos tu correo electrónico, la fecha de alta y del último acceso y, si entras con Google, el nombre y la foto de tu perfil de Google. Tu contraseña no la vemos: la gestiona Firebase Authentication, un servicio de Google LLC que guarda los datos en servidores de Estados Unidos y de otros países. Usamos estos datos solo para darte acceso, enviarte el enlace para recuperar la contraseña y, si es necesario, contactarte sobre tu cuenta. No los vendemos ni los compartimos con los programas de afiliados.</p>
    <p>Los guardamos mientras tengas la cuenta. Puedes eliminarla tú mismo en cualquier momento desde «Mi cuenta» › «Eliminar mi cuenta», o pedirlo por correo.</p>
    <h2>Boletín por correo</h2>
    <p>Si te suscribes al boletín guardamos tu correo electrónico, el idioma, la página desde la que te suscribiste y la fecha. Solo lo hacemos si marcas la casilla en la que confirmas que eres mayor de edad y aceptas recibir correos (tu consentimiento expreso). Lo usamos únicamente para enviarte novedades de {SITE.name}, como máximo un correo por semana, y para contar cuántas personas se suscriben. No lo vendemos ni lo compartimos con los programas de afiliados. Se guarda en Cloud Firestore, un servicio de Google LLC con servidores en Estados Unidos y otros países.</p>
    <p>Puedes darte de baja cuando quieras con el enlace «Darme de baja» que aparece al suscribirte y en cada correo, o escribiendo a <Mail />. Al darte de baja borramos tu correo de la lista; solo conservamos un conteo anónimo de bajas, sin ningún dato tuyo.</p>
    <p>El servicio de alojamiento registra de forma técnica datos como la dirección IP y el navegador para entregar las páginas y protegerlas contra abusos, conforme a sus propias políticas.</p>
    {PLANS_ENABLED && <p>Si compras un plan Premium guardamos tu orden (plan, monto, concepto, método de pago, la clave de rastreo o folio y la foto del comprobante que subas) para confirmar el depósito y activar tu acceso. Solo el administrador la ve. La guardamos mientras tengas cuenta y el tiempo que exijan las leyes fiscales.</p>}
    <h2>Lo que guardan terceros</h2>
    <p>Los widgets, banners y enlaces de afiliado se cargan desde los servidores de cada programa (Stripchat/Stripcash, CrakRevenue, TubeProfit u otros). Los videos de XVideos se cargan desde los servidores de XVideos solo si iniciaste sesión: al mostrar las miniaturas y al abrir un video, esa plataforma recibe tu dirección IP y datos de tu navegador, y su reproductor puede usar cookies y mostrar anuncios (<a href="https://info.xvideos.net/legal/privacy" target="_blank" rel="noopener noreferrer">su política de privacidad</a>). Esos terceros pueden usar cookies y tecnologías similares para medir visitas, atribuir comisiones y mostrar contenido. Lo que hagan con tus datos se rige por sus propios avisos de privacidad, que te recomendamos leer antes de registrarte con ellos.</p>
    <h2>Tus derechos</h2>
    <p>Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición (ARCO), o los equivalentes de tu país, escribiendo a <Mail />. Si no tienes cuenta ni estás suscrito al boletín, no tendremos información asociada a ti.</p>
    <h2>Menores de edad</h2>
    <p>El sitio no está dirigido a menores y no recaba a sabiendas datos de menores.</p>
  </>;
}

function Aviso2257() {
  return <>
    <p>{SITE.name} no es productor primario ni secundario (según se definen en 18 U.S.C. § 2257 y 28 C.F.R. Parte 75) de ningún material visual sexualmente explícito. El sitio no produce, aloja ni almacena ese material: solo muestra widgets y enlaces que entregan directamente programas de afiliados de terceros desde sus propios servidores, y videos insertados con el reproductor oficial de XVideos, que esa plataforma aloja y entrega.</p>
    <p>Los registros que exige la ley sobre la edad e identidad de las personas que aparecen en ese material los conserva cada productor o plataforma de origen. Consulta el aviso 2257 publicado en el sitio de cada proveedor.</p>
    <p>Todas las personas que aparecen en el contenido de los programas enlazados y de los videos insertados deben ser mayores de 18 años en el momento de la producción o transmisión, conforme a las políticas de esos programas y plataformas. Si encuentras algo que pueda contravenirlo, repórtalo de inmediato en <a href="/reportar/">Reportar contenido</a>; retiraremos el widget, enlace o video mientras se revisa.</p>
  </>;
}

function Reportar() {
  return <>
    <h2>Menores o contenido no consentido</h2>
    <p>Si ves algo que pueda involucrar a una persona menor de edad o contenido difundido sin consentimiento, escríbenos a <Mail /> con la dirección de la página y una descripción. Retiraremos el widget, enlace o video de inmediato mientras se revisa y lo notificaremos al programa o plataforma correspondiente. Si es un video de XVideos, repórtalo también en <a href="https://info.xvideos.net/content_removal" target="_blank" rel="noopener noreferrer">su página de retiro de contenido</a>.</p>
    <p>También puedes reportarlo directamente a las autoridades: en México, a la Policía Cibernética de tu estado o a la Guardia Nacional (088); en otros países, al <a href="https://report.cybertip.org/" target="_blank" rel="noopener noreferrer">CyberTipline del NCMEC</a> o a la línea de la <a href="https://www.inhope.org/EN" target="_blank" rel="noopener noreferrer">red INHOPE</a> de tu país.</p>
    <h2>Derechos de autor (DMCA)</h2>
    <p>{SITE.name} no aloja videos ni imágenes; el material se sirve desde los servidores de cada proveedor, que es quien puede retirarlo de origen. Aun así, si crees que un widget o enlace de este sitio infringe tus derechos, envía a <Mail />:</p>
    <ul>
      <li>tu nombre y datos de contacto;</li>
      <li>la obra protegida y la dirección exacta donde aparece en {SITE.name};</li>
      <li>una declaración de buena fe de que el uso no está autorizado, y otra, bajo protesta de decir verdad, de que la información es exacta y de que eres titular o actúas en su nombre;</li>
      <li>tu firma física o electrónica.</li>
    </ul>
    <p>Retiraremos o desactivaremos el elemento señalado en cuanto recibamos un aviso completo.</p>
  </>;
}

const BODIES = { terminos: Terminos, privacidad: Privacidad, '2257': Aviso2257, reportar: Reportar };
const BODIES_BY_LANG = { es: BODIES, en: BODIES_EN, zh: BODIES_ZH, hi: BODIES_HI };

export default function Legal({ page, lang = 'es' }) {
  const ui = t(lang);
  const Body = BODIES_BY_LANG[lang][page.key];
  return <main id="inicio" className="legal section-wrap" tabIndex={-1} lang={lang}>
    <span className="eyebrow">{ui.legalEyebrow}</span>
    <h1>{page.title}</h1>
    <p className="legal-date">{ui.legalUpdated} {SITE.legalUpdated[lang]}</p>
    <article className="legal-body"><Body /></article>
    <nav className="legal-nav" aria-label={ui.legalOther}>
      {legalPagesIn(lang).filter((p) => p.key !== page.key).map((p) => <a key={p.key} href={p.path}>{p.label}</a>)}
      <a href={HOME[lang]}>{ui.backHome}</a>
    </nav>
  </main>;
}
