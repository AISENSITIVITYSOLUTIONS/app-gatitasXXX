// Guías de texto (sin material explícito) para que los buscadores entiendan el sitio.
// Se leen sin pasar la puerta de edad, igual que las páginas legales.
// Aquí van en español e inglés; chino e hindi, en src/locales/ (misma `key`). Una guía sin
// traducir no aparece en ese idioma.
// Campos opcionales: `seo` (título corto para <title>), `faq` ([{ q, a }], se muestra y va como FAQPage)
// y `related` (claves de guías del mismo idioma, enlaces internos al final).
// Reglas: nada de términos que sugieran menores, nada de contenido de terceros, solo texto propio.
import { LOCALES } from '../locales/index.js';

export const GUIDES_UPDATED = '2026-12-27';

export const GUIDES_INDEX = {
  es: { path: '/guias/', title: 'Guías para adultos: cámaras en vivo, privacidad y sitios seguros', seo: 'Guías de cámaras en vivo y privacidad',
    description: 'Guías claras para adultos: cómo funcionan las cámaras en vivo, cómo cuidar tu privacidad y cómo reconocer un sitio para adultos seguro.',
    lead: 'Información práctica, sin rodeos, para disfrutar del entretenimiento para adultos con cabeza: qué esperar, cómo proteger tus datos y qué señales indican que un sitio es serio.' },
  en: { path: '/en/guides/', title: 'Adult guides: live cams, privacy and safe sites',
    description: 'Clear guides for adults: how live cam sites work, how to protect your privacy and how to spot a safe adult website.',
    lead: 'Practical, no-nonsense information for enjoying adult entertainment wisely: what to expect, how to protect your data and which signs show a site is legitimate.' },
};

export const GUIDES = [
  {
    key: 'camaras',
    es: {
      path: '/guias/camaras-en-vivo/',
      title: 'Cámaras en vivo para adultos: cómo funcionan y cómo empezar', seo: 'Cámaras en vivo para adultos: cómo funcionan',
      description: 'Qué son los sitios de cámaras en vivo para adultos, cómo funcionan los tokens y los shows privados, y consejos para empezar sin gastar de más.',
      related: ['gratis', 'latinas', 'maduras'],
      sections: [
        { p: ['Los sitios de cámaras en vivo (webcams) transmiten en tiempo real a personas adultas que deciden mostrarse frente a la cámara desde su casa o un estudio. A diferencia de un video grabado, puedes conversar por chat con quien transmite y ver la reacción al momento. Es uno de los formatos de entretenimiento para adultos que más ha crecido porque es interactivo y, en la mayoría de los casos, se puede mirar gratis.'] },
        { h: 'Cómo funcionan', p: [
          'Casi todas las plataformas tienen salas públicas abiertas a cualquiera. Ahí puedes mirar y leer el chat sin pagar y, muchas veces, sin registrarte. Si quieres escribir o pedir algo, normalmente necesitas una cuenta gratuita.',
          'El dinero se mueve con tokens, una moneda interna que compras por paquetes. Con ellos dejas propinas en la sala pública o pagas un show privado por minuto. Cada sala muestra antes sus precios y metas, así que siempre sabes cuánto cuesta algo antes de hacerlo.',
        ] },
        { h: 'Consejos para empezar', p: [
          'Mira primero sin registrarte para conocer la dinámica. Si te creas cuenta, usa un correo aparte y un apodo que no revele tu identidad.',
          'Fija un presupuesto antes de comprar tokens y compra el paquete más pequeño la primera vez. Revisa el precio por minuto antes de entrar a un privado.',
          'Trata a quien transmite con respeto: son personas adultas trabajando y ponen sus propias reglas en la sala. Nunca pidas datos personales ni contacto fuera de la plataforma.',
        ] },
        { h: 'Señales de una plataforma seria', p: [
          'Las plataformas confiables verifican la edad y la identidad de todas las personas que transmiten, publican su aviso 2257, usan HTTPS, procesan pagos con empresas conocidas y tienen un botón claro para reportar abusos. Si un sitio no cumple estas condiciones, mejor sigue de largo.',
          'En GatitasXXX solo enlazamos programas oficiales de plataformas reconocidas. Entra a la portada para ver las cámaras en vivo disponibles.',
        ] },
      ],
    },
    en: {
      path: '/en/guides/live-cams/',
      title: 'Adult live cams: how they work and how to get started', seo: 'Adult live cams: how they work',
      description: 'What adult live cam sites are, how tokens and private shows work, and tips to get started without overspending.',
      sections: [
        { p: ['Live cam sites stream adults in real time who choose to perform on camera from home or a studio. Unlike a recorded video, you can chat with the performer and see their reaction right away. It is one of the fastest-growing kinds of adult entertainment because it is interactive and, in most cases, free to watch.'] },
        { h: 'How it works', p: [
          'Almost every platform has public rooms open to anyone. There you can watch and read the chat without paying and often without signing up. If you want to type or make requests, you usually need a free account.',
          'Money moves through tokens, an in-site currency you buy in packs. You use them to tip in public rooms or to pay for a private show by the minute. Each room shows its prices and goals up front, so you always know what something costs before you do it.',
        ] },
        { h: 'Tips to get started', p: [
          'Watch without an account first to learn how it works. If you sign up, use a separate email and a username that does not reveal who you are.',
          'Set a budget before buying tokens and buy the smallest pack the first time. Check the per-minute price before you go private.',
          'Treat performers with respect: they are adults at work and they set the rules of their room. Never ask for personal details or contact outside the platform.',
        ] },
        { h: 'Signs of a legitimate platform', p: [
          'Trustworthy platforms verify the age and identity of every performer, publish a 2257 statement, use HTTPS, take payments through well-known processors and have a clear button to report abuse. If a site fails these checks, move on.',
          'GatitasXXX only links to official programs from well-known platforms. Go to the home page to see the live cams available.',
        ] },
      ],
    },
  },
  {
    key: 'privacidad',
    es: {
      path: '/guias/privacidad/',
      title: 'Cómo ver contenido para adultos con privacidad',
      description: 'Consejos prácticos para cuidar tu privacidad al ver contenido para adultos: navegación privada, correo aparte, pagos discretos y control parental.',
      related: ['gratis', 'seguros'],
      sections: [
        { p: ['Ver contenido para adultos es legal para personas mayores de edad en la mayoría de los países, pero es normal querer discreción. Estos hábitos sencillos protegen tus datos y evitan sorpresas en tu computadora o tu celular.'] },
        { h: 'En tu dispositivo', p: [
          'Usa la ventana privada o de incógnito del navegador: no guarda historial, cookies ni búsquedas al cerrarla. Ten en cuenta que no te hace anónimo ante tu proveedor de internet ni ante los sitios que visitas.',
          'Pon contraseña o bloqueo de pantalla a tu dispositivo y no dejes sesiones abiertas en equipos compartidos.',
          'Si en tu casa hay menores, activa el control parental. Los sitios serios, como GatitasXXX, llevan la etiqueta RTA para que esos filtros los bloqueen automáticamente.',
        ] },
        { h: 'En tus cuentas', p: [
          'Crea un correo exclusivo para sitios de entretenimiento y usa una contraseña distinta para cada uno; un gestor de contraseñas te ayuda a recordarlas.',
          'Elige un apodo que no tenga tu nombre real ni el que usas en redes sociales. No subas fotos tuyas ni compartas datos personales en chats.',
        ] },
        { h: 'Al pagar', p: [
          'Paga solo dentro de plataformas con HTTPS y procesadores conocidos. Revisa cómo aparece el cargo en tu estado de cuenta: la mayoría usa un nombre discreto. Desconfía de quien te pida pagos por transferencia directa o tarjetas de regalo fuera de la plataforma.',
        ] },
        { h: 'Cuidado con las descargas', p: [
          'Ningún sitio legítimo te pide instalar programas, «códecs» o extensiones para ver un video. Esas descargas suelen traer malware. Mira siempre desde el navegador.',
        ] },
      ],
    },
    en: {
      path: '/en/guides/privacy/',
      title: 'How to watch adult content privately',
      description: 'Practical tips to protect your privacy when watching adult content: private browsing, a separate email, discreet payments and parental controls.',
      sections: [
        { p: ['Watching adult content is legal for adults in most countries, but wanting discretion is normal. These simple habits protect your data and avoid surprises on your computer or phone.'] },
        { h: 'On your device', p: [
          'Use your browser’s private or incognito window: it keeps no history, cookies or searches once closed. Keep in mind it does not make you anonymous to your internet provider or to the sites you visit.',
          'Lock your device with a password or screen lock and never leave sessions open on shared computers.',
          'If there are minors at home, turn on parental controls. Responsible sites, like GatitasXXX, carry the RTA label so those filters block them automatically.',
        ] },
        { h: 'In your accounts', p: [
          'Create an email just for entertainment sites and use a different password for each one; a password manager helps you remember them.',
          'Pick a username that does not include your real name or the one you use on social media. Do not upload photos of yourself or share personal details in chats.',
        ] },
        { h: 'When paying', p: [
          'Pay only inside platforms that use HTTPS and well-known processors. Check how the charge appears on your statement: most use a discreet name. Be wary of anyone asking for direct transfers or gift cards outside the platform.',
        ] },
        { h: 'Watch out for downloads', p: [
          'No legitimate site will ask you to install programs, “codecs” or extensions to watch a video. Those downloads often carry malware. Always watch in your browser.',
        ] },
      ],
    },
  },
  {
    key: 'seguros',
    es: {
      path: '/guias/sitios-seguros/',
      title: 'Cómo reconocer un sitio para adultos seguro y legal', seo: 'Cómo reconocer un sitio para adultos seguro',
      description: 'Lista de verificación para saber si un sitio para adultos es seguro y legal: verificación de edad, aviso 2257, HTTPS, pagos y reportes.',
      sections: [
        { p: ['Internet está lleno de sitios para adultos, y no todos son iguales. Algunos difunden material robado o sin consentimiento, o esconden malware y cobros engañosos. Con esta lista puedes revisar cualquier sitio en un par de minutos.'] },
        { h: 'Lista de verificación', list: true, p: [
          'Verificación de edad: la plataforma confirma la edad y la identidad de todas las personas que aparecen. Busca menciones a verificación de modelos o creadores.',
          'Aviso 2257 y páginas legales: un sitio serio publica términos de uso, aviso de privacidad, aviso 2257 y una forma de reportar contenido o pedir que se retire (DMCA).',
          'Conexión segura: la dirección empieza con https y el navegador no muestra advertencias.',
          'Pagos claros: precios visibles antes de pagar y procesadores conocidos. Nada de cargos ocultos ni suscripciones que no aceptaste.',
          'Sin ventanas ni descargas sospechosas: si al dar clic se abren ventanas sin parar o te piden instalar algo, sal de ahí.',
          'Etiqueta RTA: indica que el sitio se identifica como solo para adultos y deja que los controles parentales lo bloqueen.',
        ] },
        { h: 'Contenido con consentimiento', p: [
          'Ver contenido de plataformas oficiales, donde las personas adultas eligen publicar y cobran por ello, es la forma responsable de disfrutar del entretenimiento para adultos. Evita sitios de copias piratas: además de dañar a quienes crean el contenido, suelen ser los que tienen más malware.',
        ] },
        { h: 'Si ves algo ilegal', p: [
          'Si encuentras material que pueda involucrar a una persona menor de edad o contenido difundido sin consentimiento, no lo compartas: repórtalo de inmediato a la plataforma y a las autoridades. En México puedes llamar al 088; en otros países, al CyberTipline del NCMEC o a la línea de la red INHOPE de tu país. En GatitasXXX tienes la página «Reportar contenido».',
        ] },
      ],
    },
    en: {
      path: '/en/guides/safe-sites/',
      title: 'How to spot a safe and legal adult website',
      description: 'A checklist to tell whether an adult website is safe and legal: age verification, 2257 statement, HTTPS, payments and reporting.',
      sections: [
        { p: ['The internet is full of adult websites, and they are not all the same. Some spread stolen or non-consensual material, or hide malware and misleading charges. With this checklist you can review any site in a couple of minutes.'] },
        { h: 'Checklist', list: true, p: [
          'Age verification: the platform confirms the age and identity of everyone who appears. Look for mentions of model or creator verification.',
          '2257 statement and legal pages: a legitimate site publishes terms of use, a privacy notice, a 2257 statement and a way to report content or request removal (DMCA).',
          'Secure connection: the address starts with https and your browser shows no warnings.',
          'Clear payments: prices shown before you pay and well-known processors. No hidden charges or subscriptions you did not agree to.',
          'No suspicious pop-ups or downloads: if clicking opens endless windows or asks you to install something, leave.',
          'RTA label: it shows the site identifies itself as adults-only and lets parental controls block it.',
        ] },
        { h: 'Consensual content', p: [
          'Watching content from official platforms, where adults choose to publish and get paid for it, is the responsible way to enjoy adult entertainment. Avoid pirate copy sites: besides hurting the people who create the content, they are usually the ones with the most malware.',
        ] },
        { h: 'If you see something illegal', p: [
          'If you find material that may involve a minor or content shared without consent, do not share it: report it right away to the platform and to the authorities, such as the NCMEC CyberTipline or your country’s INHOPE hotline. On GatitasXXX you can use the “Report content” page.',
        ] },
      ],
    },
  },
  {
    key: 'etiqueta',
    es: {
      path: '/guias/etiqueta-chat-camaras/',
      title: 'Etiqueta en el chat de cámaras en vivo: qué hacer y qué no', seo: 'Etiqueta en el chat de cámaras en vivo',
      description: 'Reglas básicas para comportarte en el chat de un sitio de cámaras en vivo para adultos: saludo, propinas, peticiones, privados y respeto.',
      sections: [
        { p: ['Una sala de cámaras en vivo se parece más a un bar con anfitrión que a un video: hay una persona adulta que dirige la conversación y decenas de usuarios mirando al mismo tiempo. Saber moverte en el chat hace la experiencia más divertida para todos y te evita que te silencien o te saquen de la sala.'] },
        { h: 'Al entrar a una sala', p: [
          'Lee el tema de la sala y el menú de propinas antes de escribir. Ahí quien transmite explica sus reglas, sus metas y qué hace con cada cantidad de tokens.',
          'Saluda de forma breve y en el idioma de la sala. Si no lo hablas, un mensaje corto y amable en inglés suele funcionar.',
          'No escribas en mayúsculas ni repitas el mismo mensaje: el chat es compartido y el spam es la forma más rápida de que te silencien.',
        ] },
        { h: 'Propinas y peticiones', p: [
          'Las peticiones van con propina y dentro del menú. Pedir cosas gratis o insistir cuando te dicen que no se considera de mala educación.',
          'Las metas de la sala se logran entre todos; sumar una propina pequeña cuenta más que exigir.',
          'Fija tu presupuesto antes de entrar y respétalo: nadie espera que gastes de más y la sala pública sigue siendo gratis para mirar.',
        ] },
        { h: 'Shows privados', p: [
          'Revisa el precio por minuto antes de pedir un privado y pregunta qué incluye si no está claro. Una vez dentro, aplica la misma regla: respeto y nada fuera del acuerdo.',
          'Nunca pidas datos personales, redes sociales o encuentros fuera de la plataforma. Además de ser una falta de respeto, sacar la relación del sitio te deja sin protección ante fraudes.',
        ] },
        { h: 'Moderadores y reportes', p: [
          'Muchas salas tienen moderadores que borran mensajes y silencian a quien rompe las reglas. Si ves algo que te parece ilegal o sin consentimiento, usa el botón de reporte de la plataforma en lugar de discutir en el chat.',
          'En GatitasXXX solo enlazamos plataformas que verifican la edad de todas las personas que transmiten. Entra a la portada para ver las cámaras en vivo disponibles.',
        ] },
      ],
    },
    en: {
      path: '/en/guides/cam-chat-etiquette/',
      title: 'Live cam chat etiquette: dos and don\'ts',
      description: 'Basic rules for behaving in an adult live cam chat room: greeting, tipping, requests, private shows and respect.',
      sections: [
        { p: ['A live cam room is more like a bar with a host than a video: an adult performer leads the conversation while dozens of users watch at the same time. Knowing how to act in chat makes the experience better for everyone and keeps you from being muted or kicked out.'] },
        { h: 'When you enter a room', p: [
          'Read the room topic and the tip menu before you type. That is where the performer explains their rules, goals and what each token amount gets.',
          'Say hello briefly and in the language of the room. If you do not speak it, a short, friendly message in English usually works.',
          'Do not type in all caps or repeat the same message: the chat is shared and spamming is the fastest way to get muted.',
        ] },
        { h: 'Tips and requests', p: [
          'Requests come with a tip and stay within the menu. Asking for free things or pushing after a no is considered rude.',
          'Room goals are reached together; adding a small tip counts more than making demands.',
          'Set your budget before you go in and stick to it: nobody expects you to overspend, and the public room is still free to watch.',
        ] },
        { h: 'Private shows', p: [
          'Check the per-minute price before you ask for a private show and ask what it includes if it is not clear. Once inside, the same rule applies: respect and nothing outside the agreement.',
          'Never ask for personal details, social media or meetings outside the platform. Besides being disrespectful, taking things off the site leaves you with no protection against scams.',
        ] },
        { h: 'Moderators and reports', p: [
          'Many rooms have moderators who delete messages and mute rule breakers. If you see something that looks illegal or non-consensual, use the platform\'s report button instead of arguing in chat.',
          'GatitasXXX only links to platforms that verify the age of every performer. Go to the home page to see the live cams available.',
        ] },
      ],
    },
  },
  {
    key: 'glosario',
    es: {
      path: '/guias/glosario-camaras-en-vivo/',
      title: 'Glosario de cámaras en vivo: tokens, privados, metas y más', seo: 'Glosario de cámaras en vivo: tokens y privados',
      description: 'Qué significan tokens, menú de propinas, meta, show privado, espía, ticket show y otras palabras que verás en los sitios de cámaras en vivo para adultos.',
      sections: [
        { p: ['Si es tu primera vez en un sitio de cámaras en vivo, el chat puede parecer otro idioma. Este glosario reúne las palabras que más se repiten para que entiendas qué pasa en la sala desde el primer minuto.'] },
        { h: 'Dinero y propinas', list: true, p: [
          'Tokens: la moneda interna del sitio. Se compran por paquetes y sirven para dejar propinas o pagar shows. El precio de cada token cambia según el paquete.',
          'Propina (tip): tokens que envías a quien transmite. Suelen activar una reacción o una acción del menú.',
          'Menú de propinas (tip menu): la lista de precios de la sala. Dice qué hace quien transmite con cada cantidad de tokens.',
          'Meta (goal): una cantidad de tokens que la sala junta entre todos para desbloquear algo anunciado de antemano.',
        ] },
        { h: 'Tipos de show', list: true, p: [
          'Sala pública: abierta a todos y gratis para mirar. Es donde empieza casi todo.',
          'Show privado: una sesión solo para ti que se cobra por minuto. El precio aparece antes de entrar.',
          'Espía (spy): mirar un privado ajeno por una tarifa menor, sin poder escribir.',
          'Ticket show o show grupal: un show con boleto de precio fijo o que arranca cuando se junta cierto número de personas.',
          'Cam2cam: cuando el usuario también activa su cámara. Es opcional y siempre lo decides tú.',
        ] },
        { h: 'Chat y comunidad', list: true, p: [
          'Moderador (mod): persona de confianza que cuida el chat, borra mensajes y silencia a quien rompe las reglas.',
          'Tema de la sala: el texto fijo arriba del chat con las reglas y el plan del día.',
          'Juguetes interactivos: dispositivos que reaccionan a las propinas; el menú explica cuántos tokens activan cada nivel.',
          'Favoritos o seguir: guardar a una persona para que el sitio te avise cuando empiece a transmitir.',
        ] },
        { h: 'Dónde practicar', p: [
          'Lo más fácil es mirar una sala pública sin registrarte y leer el chat unos minutos. Si quieres empezar con buen pie, lee también nuestra guía de etiqueta en el chat. En la portada de GatitasXXX encontrarás modelos en vivo de plataformas que verifican la edad de todas las personas que transmiten.',
        ] },
      ],
    },
    en: {
      path: '/en/guides/live-cam-glossary/',
      title: 'Live cam glossary: tokens, privates, goals and more', seo: 'Live cam glossary: tokens, privates, goals',
      description: 'What tokens, tip menu, goal, private show, spy, ticket show and other words mean on adult live cam sites.',
      sections: [
        { p: ['If it is your first time on a live cam site, the chat can look like another language. This glossary collects the words you will see most often so you understand what is going on in the room from minute one.'] },
        { h: 'Money and tips', list: true, p: [
          'Tokens: the site\'s internal currency. You buy them in packs and use them to tip or pay for shows. The price per token depends on the pack.',
          'Tip: tokens you send to the performer. They usually trigger a reaction or an item from the menu.',
          'Tip menu: the room\'s price list. It says what the performer does for each token amount.',
          'Goal: an amount of tokens the room raises together to unlock something announced in advance.',
        ] },
        { h: 'Show types', list: true, p: [
          'Public room: open to everyone and free to watch. Almost everything starts here.',
          'Private show: a session just for you, charged by the minute. The price is shown before you enter.',
          'Spy: watching someone else\'s private show for a lower rate, without typing.',
          'Ticket or group show: a show with a fixed-price ticket, or one that starts once enough people join.',
          'Cam2cam: when the user turns on their camera too. It is optional and always your call.',
        ] },
        { h: 'Chat and community', list: true, p: [
          'Moderator (mod): a trusted person who looks after the chat, deletes messages and mutes rule breakers.',
          'Room topic: the pinned text above the chat with the rules and the plan for the day.',
          'Interactive toys: devices that react to tips; the menu explains how many tokens trigger each level.',
          'Favorites or follow: saving a performer so the site tells you when they go live.',
        ] },
        { h: 'Where to practice', p: [
          'The easiest way is to watch a public room without signing up and read the chat for a few minutes. To start on the right foot, read our chat etiquette guide too. On the GatitasXXX home page you will find live models from platforms that verify the age of every performer.',
        ] },
      ],
    },
  },
  {
    key: 'presupuesto',
    es: {
      path: '/guias/cuanto-cuestan-camaras-en-vivo/',
      title: '¿Cuánto cuestan las cámaras en vivo? Cómo disfrutar sin gastar de más', seo: '¿Cuánto cuestan las cámaras en vivo?',
      description: 'Qué se puede ver gratis en los sitios de cámaras para adultos, cuánto cuestan los tokens y los privados, y cómo fijar un presupuesto para no gastar de más.',
      sections: [
        { p: ['La pregunta más común antes de entrar a un sitio de cámaras en vivo es cuánto cuesta. La respuesta corta: mirar es gratis y solo pagas si decides interactuar. La respuesta útil está en saber dónde se va el dinero y cómo ponerle un límite desde el principio.'] },
        { h: 'Lo que es gratis', p: [
          'Las salas públicas se pueden mirar sin pagar y, en muchos sitios, sin cuenta. Con una cuenta gratuita normalmente puedes escribir en el chat, guardar favoritos y recibir avisos cuando alguien empieza a transmitir. Muchas personas usan las cámaras así durante meses sin gastar nada.',
        ] },
        { h: 'Dónde se gasta', list: true, p: [
          'Paquetes de tokens: el paquete más grande suele dar más tokens por peso, pero también es el que más fácil se acaba. Empieza siempre por el más pequeño.',
          'Propinas en la sala pública: son pequeñas, pero se suman rápido cuando hay metas y juegos en el chat.',
          'Shows privados: se cobran por minuto, así que un privado largo es donde más se dispara el gasto. Mira la tarifa antes de entrar.',
          'Membresías o suscripciones: algunos sitios ofrecen planes mensuales con ventajas. Revisa si se renuevan solas.',
        ] },
        { h: 'Cómo poner un límite', list: true, p: [
          'Decide una cantidad al mes antes de entrar y trátala como el costo de una salida: cuando se acaba, se acabó.',
          'Usa un método de pago con límite, como una tarjeta digital o de prepago, y desactiva la recompra automática de tokens.',
          'Pon un temporizador cuando entres a un privado y sal cuando suene.',
          'Si notas que gastas más de lo que planeaste o que te cuesta parar, tómate un descanso. La sala pública seguirá ahí, y gratis.',
        ] },
        { h: 'Empieza por lo gratis', p: [
          'En la portada de GatitasXXX tienes videos gratis y modelos en vivo para mirar sin pagar. Si te animas a interactuar, revisa también nuestras guías de etiqueta y de privacidad.',
        ] },
      ],
    },
    en: {
      path: '/en/guides/live-cam-costs/',
      title: 'How much do live cams cost? Enjoy them without overspending', seo: 'How much do live cams cost?',
      description: 'What you can watch for free on adult cam sites, how much tokens and private shows cost, and how to set a budget so you do not overspend.',
      sections: [
        { p: ['The most common question before trying a live cam site is how much it costs. The short answer: watching is free and you only pay if you choose to interact. The useful answer is knowing where the money goes and how to set a limit from the start.'] },
        { h: 'What is free', p: [
          'Public rooms can be watched without paying and, on many sites, without an account. A free account usually lets you type in chat, save favorites and get alerts when someone goes live. Plenty of people use cams this way for months without spending anything.',
        ] },
        { h: 'Where the money goes', list: true, p: [
          'Token packs: the biggest pack usually gives more tokens per dollar, but it is also the easiest to burn through. Always start with the smallest.',
          'Public room tips: they are small, but they add up fast when there are goals and games in chat.',
          'Private shows: charged by the minute, so a long private is where spending climbs fastest. Check the rate before you go in.',
          'Memberships or subscriptions: some sites offer monthly plans with perks. Check whether they renew automatically.',
        ] },
        { h: 'How to set a limit', list: true, p: [
          'Pick a monthly amount before you start and treat it like the cost of a night out: when it is gone, it is gone.',
          'Use a payment method with a cap, such as a virtual or prepaid card, and turn off automatic token top-ups.',
          'Set a timer when you go private and leave when it rings.',
          'If you notice you spend more than planned or find it hard to stop, take a break. The public room will still be there, and free.',
        ] },
        { h: 'Start with the free stuff', p: [
          'The GatitasXXX home page has free videos and live models to watch without paying. If you decide to interact, read our etiquette and privacy guides too.',
        ] },
      ],
    },
  },
  {
    key: 'fin-de-ano',
    es: {
      path: '/guias/camaras-en-vivo-fin-de-ano/',
      title: 'Cámaras en vivo en fin de año: shows temáticos, horarios y privacidad en las fiestas', seo: 'Cámaras en vivo en fin de año y fiestas',
      description: 'Cámaras para adultos en diciembre y año nuevo: shows temáticos, horas con más modelos en línea, presupuesto y privacidad en las fiestas.',
      related: ['latinas', 'gratis'],
      sections: [
        { p: ['Diciembre cambia el ritmo de los sitios de cámaras en vivo: muchas personas tienen días libres, hay más gente conectada y varias modelos preparan shows temáticos. Esta guía te ayuda a aprovechar la temporada sin gastar de más y sin sustos de privacidad en casa llena.'] },
        { h: 'Shows temáticos de temporada', p: [
          'Es común ver salas con decoración y disfraces navideños, juegos en el chat con metas especiales y cuentas regresivas de año nuevo. Revisa la descripción de la sala: ahí la modelo suele explicar la meta del show y qué pasa al alcanzarla.',
        ] },
        { h: 'Cuándo hay más modelos en línea', list: true, p: [
          'Las noches y los fines de semana suelen tener más salas abiertas que las mañanas.',
          'En días festivos los horarios cambian: algunas modelos se toman descanso y otras transmiten más. Guarda tus favoritas para recibir aviso cuando se conecten.',
          'Si buscas modelos que hablen español, filtra por categoría o idioma; en la portada de GatitasXXX tienes las categorías a un clic.',
        ] },
        { h: 'Tu presupuesto en temporada de gastos', list: true, p: [
          'Diciembre ya trae muchos gastos. Fija una cantidad para las cámaras antes de entrar y no la mezcles con el dinero de regalos o viajes.',
          'Desconfía de las ofertas de tokens «solo hoy»: compra el paquete pequeño y decide después.',
          'Mirar salas públicas sigue siendo gratis; no necesitas pagar para disfrutar de los shows de temporada.',
        ] },
        { h: 'Privacidad con la casa llena', list: true, p: [
          'Usa una ventana privada o de incógnito y cierra la sesión al terminar, sobre todo en computadoras o tabletas compartidas.',
          'Desactiva las notificaciones del sitio en el teléfono si alguien más puede ver tu pantalla.',
          'Revisa que el nombre del cargo en tu estado de cuenta sea discreto; los sitios serios lo dicen en su página de pagos.',
        ] },
        { h: 'Para empezar', p: [
          'En la portada de GatitasXXX tienes modelos en vivo por categoría y videos gratis. Si es tu primera vez, lee también nuestro glosario y la guía de privacidad. Solo para mayores de 18 años.',
        ] },
      ],
    },
    en: {
      path: '/en/guides/holiday-live-cams/',
      title: 'Live cams over the holidays: themed shows, peak hours and privacy', seo: 'Holiday live cams: shows, hours and privacy',
      description: 'Adult live cams in December and New Year: themed shows, peak hours, and keeping your budget and privacy safe over the holidays.',
      sections: [
        { p: ['December changes the pace of live cam sites: many people have days off, more viewers are online and many models plan themed shows. This guide helps you enjoy the season without overspending or privacy scares in a full house.'] },
        { h: 'Seasonal themed shows', p: [
          'Expect rooms with holiday decorations and costumes, chat games with special goals and New Year countdowns. Read the room description: models usually explain the show goal and what happens when it is reached.',
        ] },
        { h: 'When more models are online', list: true, p: [
          'Evenings and weekends usually have more open rooms than mornings.',
          'Holiday schedules shift: some models take a break and others stream more. Save your favorites to get an alert when they go live.',
          'To find Spanish-speaking models, filter by category or language; the GatitasXXX home page has categories one click away.',
        ] },
        { h: 'Your budget in a spending season', list: true, p: [
          'December already brings plenty of expenses. Set an amount for cams before you start and keep it apart from gift or travel money.',
          'Be wary of "today only" token deals: buy the small pack and decide later.',
          'Watching public rooms is still free; you do not need to pay to enjoy seasonal shows.',
        ] },
        { h: 'Privacy in a full house', list: true, p: [
          'Use a private or incognito window and sign out when you finish, especially on shared computers or tablets.',
          'Turn off the site notifications on your phone if someone else can see your screen.',
          'Check that the charge name on your statement is discreet; reputable sites state it on their payment page.',
        ] },
        { h: 'Get started', p: [
          'The GatitasXXX home page has live models by category and free videos. If it is your first time, read our glossary and privacy guide too. For adults 18 and over only.',
        ] },
      ],
    },
  },
  {
    key: 'latinas',
    es: {
      path: '/guias/camaras-latinas-en-vivo/',
      title: 'Cámaras latinas en vivo: modelos que hablan español',
      seo: 'Cámaras latinas en vivo en español',
      description: 'Cómo encontrar modelos latinas en vivo que hablan español: categorías, horarios con más salas abiertas y consejos para chatear con respeto. Solo +18.',
      sections: [
        { p: ['Muchas personas prefieren las cámaras en vivo con modelos latinas porque pueden platicar en su idioma, entender las bromas del chat y sentirse en confianza. Las plataformas grandes tienen cientos de salas de México, Colombia, Venezuela, Argentina y otros países de la región, y la mayoría se pueden mirar gratis.'] },
        { h: 'Cómo encontrarlas', list: true, p: [
          'En la portada de GatitasXXX, en la sección En vivo, elige la categoría Latinas: verás solo salas abiertas en ese momento.',
          'Dentro de cada plataforma puedes filtrar por idioma o por país. Las salas suelen indicar en su descripción si la modelo habla español.',
          'Guarda tus salas favoritas para recibir aviso cuando la modelo se conecte.',
        ] },
        { h: 'Horarios con más salas abiertas', p: [
          'Las modelos de Colombia y México transmiten sobre todo por la tarde y la noche, hora del centro de México. Los fines de semana hay más salas que entre semana. Si entras temprano, prueba otras categorías y vuelve más tarde.',
        ] },
        { h: 'Cómo chatear con respeto', list: true, p: [
          'Saluda por su nombre y lee el menú de la sala antes de pedir algo.',
          'Respeta el «no»: cada modelo pone sus propias reglas.',
          'Nunca pidas datos personales ni contacto fuera de la plataforma.',
        ] },
        { h: 'Para empezar', p: [
          'Entra a la portada de GatitasXXX, abre la sección En vivo y elige Latinas. Mirar es gratis; registrarte o comprar tokens es opcional. Solo para mayores de 18 años.',
        ] },
      ],
      faq: [
        { q: '¿Las cámaras latinas en vivo son gratis?', a: 'Sí. Puedes mirar las salas públicas sin pagar. Los tokens solo se usan si quieres dejar propinas o entrar a un show privado.' },
        { q: '¿Las modelos hablan español?', a: 'Muchas sí. Busca la bandera de su país o la palabra «español» en la descripción de la sala, o usa el filtro de idioma de la plataforma.' },
        { q: '¿A qué hora hay más modelos latinas en línea?', a: 'Por la tarde y la noche, hora del centro de México, y en fines de semana.' },
        { q: '¿Es seguro?', a: 'GatitasXXX solo enlaza programas oficiales de plataformas que verifican la edad de todas sus modelos y usan pagos conocidos.' },
      ],
      related: ['gratis', 'etiqueta', 'privacidad'],
    },
    en: {
      path: '/en/guides/latina-live-cams/',
      title: 'Latina live cams: Spanish-speaking models online now',
      seo: 'Latina live cams',
      description: 'How to find Latina live cam models who speak Spanish: categories, peak hours with more open rooms and tips for chatting respectfully. 18+ only.',
      sections: [
        { p: ['Many viewers prefer live cams with Latina models for their warmth, humor and the chance to chat in Spanish. The big platforms have hundreds of rooms from Mexico, Colombia, Venezuela, Argentina and elsewhere in the region, and most can be watched for free.'] },
        { h: 'How to find them', list: true, p: [
          'On the GatitasXXX home page, in the Live section, pick the Latinas category: you will only see rooms that are open right now.',
          'Inside each platform you can filter by language or country. Room descriptions usually say whether the model speaks Spanish or English.',
          'Save your favorite rooms to get an alert when the model goes live.',
        ] },
        { h: 'Peak hours', p: [
          'Models from Colombia and Mexico mostly stream in the afternoon and evening, Mexico City time. Weekends have more rooms than weekdays. If you come early, try other categories and check back later.',
        ] },
        { h: 'Chat respectfully', list: true, p: [
          'Greet the model by name and read the room menu before asking for anything.',
          'Respect a "no": every model sets her own rules.',
          'Never ask for personal details or contact outside the platform.',
        ] },
        { h: 'Get started', p: [
          'Open the GatitasXXX home page, go to Live and choose Latinas. Watching is free; signing up or buying tokens is optional. For adults 18 and over only.',
        ] },
      ],
      faq: [
        { q: 'Are Latina live cams free?', a: 'Yes. Public rooms are free to watch. Tokens are only needed to tip or join a private show.' },
        { q: 'Do the models speak English?', a: 'Many do, and most speak Spanish. Check the room description or use the platform language filter.' },
        { q: 'When are most Latina models online?', a: 'Afternoons and evenings, Mexico City time, and on weekends.' },
        { q: 'Is it safe?', a: 'GatitasXXX only links to official programs from platforms that verify the age of every model and use well-known payment processors.' },
      ],
      related: ['gratis', 'etiqueta', 'privacidad'],
    },
  },
  {
    key: 'gratis',
    es: {
      path: '/guias/camaras-gratis-sin-registro/',
      title: 'Cámaras en vivo gratis y sin registro: qué puedes ver sin pagar',
      seo: 'Cámaras en vivo gratis y sin registro',
      description: 'Qué puedes ver gratis y sin crear cuenta en los sitios de cámaras en vivo para adultos, qué pide registro y cómo cuidar tu privacidad. Solo +18.',
      sections: [
        { p: ['Una de las dudas más comunes es si de verdad se pueden ver cámaras en vivo sin pagar y sin registrarse. La respuesta corta es que sí: las salas públicas están abiertas a cualquier persona adulta. Esta guía explica qué es gratis, qué pide una cuenta y cuándo se paga.'] },
        { h: 'Lo que puedes hacer sin cuenta', list: true, p: [
          'Mirar las salas públicas en vivo, con audio y video.',
          'Leer el chat y ver las metas de cada sala.',
          'Cambiar de sala y de categoría cuantas veces quieras.',
        ] },
        { h: 'Lo que pide una cuenta gratuita', list: true, p: [
          'Escribir en el chat y guardar salas favoritas.',
          'Recibir avisos cuando una modelo se conecta.',
          'Crear la cuenta no cuesta nada; usa un correo aparte y un apodo que no te identifique.',
        ] },
        { h: 'Cuándo se paga', p: [
          'Solo si compras tokens para dejar propinas o entrar a un show privado. Cada sala muestra sus precios antes, así que nunca se cobra nada por sorpresa. Fija un presupuesto y compra el paquete más pequeño la primera vez.',
        ] },
        { h: 'Para empezar', p: [
          'En la portada de GatitasXXX tienes modelos en vivo por categoría, listas para mirar gratis y sin registro. Solo para mayores de 18 años.',
        ] },
      ],
      faq: [
        { q: '¿Puedo ver cámaras en vivo sin registrarme?', a: 'Sí. Las salas públicas se pueden mirar sin cuenta. La cuenta gratuita solo hace falta para escribir en el chat o guardar favoritas.' },
        { q: '¿Me van a cobrar algo por mirar?', a: 'No. Solo pagas si decides comprar tokens. Nadie te pide tarjeta para mirar una sala pública.' },
        { q: '¿Qué es un token?', a: 'Es la moneda interna de la plataforma. Se compra por paquetes y sirve para propinas o shows privados.' },
        { q: '¿Cómo cuido mi privacidad?', a: 'Usa una ventana privada, un correo aparte y un apodo. Lee nuestra guía de privacidad para más consejos.' },
      ],
      related: ['celular', 'camaras', 'presupuesto', 'privacidad'],
    },
    en: {
      path: '/en/guides/free-live-cams-no-signup/',
      title: 'Free live cams with no sign-up: what you can watch without paying',
      seo: 'Free live cams, no sign-up',
      description: 'What you can watch for free and without an account on adult live cam sites, what needs a sign-up and how to protect your privacy. 18+ only.',
      sections: [
        { p: ['One of the most common questions is whether you can really watch live cams without paying or signing up. The short answer is yes: public rooms are open to any adult. This guide explains what is free, what needs an account and when you pay.'] },
        { h: 'What you can do without an account', list: true, p: [
          'Watch public live rooms with audio and video.',
          'Read the chat and see each room goal.',
          'Switch rooms and categories as often as you like.',
        ] },
        { h: 'What a free account adds', list: true, p: [
          'Typing in the chat and saving favorite rooms.',
          'Alerts when a model goes live.',
          'Creating an account costs nothing; use a separate email and a username that does not identify you.',
        ] },
        { h: 'When you pay', p: [
          'Only if you buy tokens to tip or to join a private show. Each room shows its prices up front, so nothing is ever charged by surprise. Set a budget and buy the smallest pack the first time.',
        ] },
        { h: 'Get started', p: [
          'The GatitasXXX home page has live models by category, ready to watch for free with no sign-up. For adults 18 and over only.',
        ] },
      ],
      faq: [
        { q: 'Can I watch live cams without signing up?', a: 'Yes. Public rooms can be watched without an account. A free account is only needed to chat or save favorites.' },
        { q: 'Will I be charged for watching?', a: 'No. You only pay if you choose to buy tokens. Nobody asks for a card to watch a public room.' },
        { q: 'What is a token?', a: 'It is the platform currency. You buy it in packs and use it for tips or private shows.' },
        { q: 'How do I protect my privacy?', a: 'Use a private window, a separate email and a username. Read our privacy guide for more tips.' },
      ],
      related: ['celular', 'camaras', 'presupuesto', 'privacidad'],
    },
  },
  {
    key: 'maduras',
    es: {
      path: '/guias/modelos-maduras-en-vivo/',
      title: 'Modelos maduras en vivo: cámaras con mujeres de más de 30 y 40',
      seo: 'Modelos maduras en vivo',
      description: 'Dónde ver modelos maduras en vivo, mujeres adultas de 30, 40 y más años, cómo filtrar por categoría y consejos para disfrutar con respeto. Solo +18.',
      sections: [
        { p: ['La categoría de modelos maduras reúne a mujeres adultas de más de 30 y 40 años que transmiten en vivo con experiencia, buena plática y mucha seguridad frente a la cámara. Es una de las categorías con público más fiel en los sitios de cámaras.'] },
        { h: 'Cómo encontrarlas', list: true, p: [
          'En la portada de GatitasXXX, en la sección En vivo, elige la categoría Maduras.',
          'En las plataformas también aparecen como «MILF» o «mature». Combina el filtro con el idioma si buscas modelos que hablen español.',
          'Guarda tus favoritas: muchas tienen horarios fijos y avisan cuando se conectan.',
        ] },
        { h: 'Qué esperar de la sala', p: [
          'Las salas de modelos maduras suelen ser más tranquilas y conversadas. Muchas tienen menú de propinas y metas claras en la descripción. Léelo antes de pedir algo y respeta sus reglas.',
        ] },
        { h: 'Presupuesto y privacidad', list: true, p: [
          'Mirar las salas públicas es gratis; los tokens son opcionales.',
          'Fija un límite antes de comprar y revisa el precio por minuto de los privados.',
          'Usa ventana privada y un correo aparte si compartes el equipo.',
        ] },
        { h: 'Para empezar', p: [
          'Abre la portada de GatitasXXX, ve a En vivo y elige Maduras. Todas las modelos son personas adultas verificadas por la plataforma. Solo para mayores de 18 años.',
        ] },
      ],
      faq: [
        { q: '¿Qué significa «modelos maduras»?', a: 'Es una categoría de mujeres adultas, por lo general de más de 30 o 40 años. En inglés se busca como «mature» o «MILF».' },
        { q: '¿Se pueden ver gratis?', a: 'Sí. Las salas públicas son gratis. Solo pagas si quieres dejar propinas o entrar a un privado.' },
        { q: '¿Hay modelos maduras que hablen español?', a: 'Sí. Combina la categoría con el filtro de idioma o busca la bandera de su país en la sala.' },
        { q: '¿Las modelos están verificadas?', a: 'Las plataformas que enlazamos verifican la edad e identidad de todas las personas que transmiten.' },
      ],
      related: ['latinas', 'gratis', 'seguros'],
    },
    en: {
      path: '/en/guides/mature-live-cams/',
      title: 'Mature live cams: models in their 30s, 40s and beyond',
      seo: 'Mature live cams',
      description: 'Where to watch mature live cam models, adult women in their 30s, 40s and beyond, how to filter by category and tips to enjoy respectfully. 18+ only.',
      sections: [
        { p: ['The mature category brings together adult women in their 30s, 40s and older who stream live with experience, great conversation and plenty of confidence on camera. It is one of the categories with the most loyal audience on cam sites.'] },
        { h: 'How to find them', list: true, p: [
          'On the GatitasXXX home page, in the Live section, pick the Mature category.',
          'On the platforms they also appear as "MILF" or "mature". Combine the filter with a language if you want Spanish- or English-speaking models.',
          'Save your favorites: many keep a fixed schedule and send an alert when they go live.',
        ] },
        { h: 'What to expect in the room', p: [
          'Mature rooms tend to be calmer and chattier. Many have a tip menu and clear goals in the description. Read it before asking for anything and respect the rules.',
        ] },
        { h: 'Budget and privacy', list: true, p: [
          'Watching public rooms is free; tokens are optional.',
          'Set a limit before buying and check the per-minute price of private shows.',
          'Use a private window and a separate email if you share the device.',
        ] },
        { h: 'Get started', p: [
          'Open the GatitasXXX home page, go to Live and choose Mature. Every model is an adult verified by the platform. For adults 18 and over only.',
        ] },
      ],
      faq: [
        { q: 'What does "mature" mean on cam sites?', a: 'It is a category of adult women, usually in their 30s or 40s and older. It is also searched as "MILF".' },
        { q: 'Can I watch for free?', a: 'Yes. Public rooms are free. You only pay to tip or join a private show.' },
        { q: 'Are there mature models who speak Spanish?', a: 'Yes. Combine the category with the language filter or look for the country flag in the room.' },
        { q: 'Are the models verified?', a: 'The platforms we link to verify the age and identity of everyone who streams.' },
      ],
      related: ['latinas', 'gratis', 'seguros'],
    },
  },
  {
    key: 'celular',
    es: {
      path: '/guias/camaras-en-vivo-en-el-celular/',
      title: 'Cámaras en vivo en el celular: cómo verlas sin instalar nada',
      seo: 'Cámaras en vivo en el celular, sin instalar',
      description: 'Cómo ver cámaras en vivo para adultos desde el celular: sin instalar apps, cuidando tus datos, tu batería y tu privacidad. Solo +18.',
      sections: [
        { p: ['Para ver cámaras en vivo en el celular no hace falta instalar nada: basta con el navegador que ya tienes, sea Chrome, Safari u otro. Esta guía explica cómo verlas bien en una pantalla chica, cuántos datos gastan y cómo evitar que alguien más se entere.'] },
        { h: 'Por qué conviene el navegador y no una app', list: true, p: [
          'Google Play no acepta aplicaciones de contenido sexual, así que desconfía de una «app oficial» de cámaras que encuentres ahí.',
          'No instales archivos APK que te ofrezca una ventana emergente o un chat: pueden traer programas maliciosos.',
          'En el navegador no queda un icono en la pantalla de inicio y puedes cerrar todo con un toque.',
        ] },
        { h: 'Cómo verlas mejor', list: true, p: [
          'Gira el teléfono: la mayoría de las salas se ven más grandes en horizontal.',
          'Si el video se corta, baja la calidad desde el engrane del reproductor.',
          'Usa audífonos. Muchas salas empiezan sin sonido y lo activas con un toque.',
          'Si la sala no carga, revisa si tienes un bloqueador de anuncios o el modo de ahorro de datos encendido.',
        ] },
        { h: 'Datos y batería', p: [
          'El video en alta definición puede gastar alrededor de 1 GB o más por hora; en calidad baja gasta bastante menos. Conéctate a tu Wi-Fi de casa si vas a ver un buen rato y evita las redes públicas. El video en vivo también consume batería, así que ten el cargador cerca.',
        ] },
        { h: 'Privacidad en el teléfono', list: true, p: [
          'Abre una pestaña de incógnito para que la visita no quede en el historial del navegador.',
          'No aceptes las notificaciones del sitio si otras personas ven tu pantalla.',
          'Niega el permiso de cámara, micrófono y ubicación: para mirar no se necesitan.',
          'Si creas una cuenta, usa un correo aparte y no dejes la contraseña guardada en un equipo compartido.',
        ] },
        { h: 'Para empezar', p: [
          'Abre gatitasxxx18.com en tu celular, confirma tu edad y baja a la sección En vivo. Mirar las salas públicas es gratis. Solo para mayores de 18 años.',
        ] },
      ],
      faq: [
        { q: '¿Necesito una app para ver cámaras en vivo?', a: 'No. Funcionan en el navegador del celular, tanto en Android como en iPhone.' },
        { q: '¿Cuántos datos gastan?', a: 'Depende de la calidad. En alta definición puede ser alrededor de 1 GB o más por hora. Con Wi-Fi no gastas datos de tu plan.' },
        { q: '¿La modelo puede verme a mí?', a: 'No, salvo que tú actives tu cámara en una función que lo permita y des permiso al navegador. Para mirar no hace falta.' },
        { q: '¿Queda registro en mi celular?', a: 'En una pestaña normal queda en el historial. En incógnito el navegador no lo guarda, aunque tu proveedor de internet o la red que uses sí pueden ver a qué sitio te conectas.' },
      ],
      related: ['gratis', 'privacidad', 'seguros'],
    },
    en: {
      path: '/en/guides/live-cams-on-your-phone/',
      title: 'Live cams on your phone: how to watch without installing anything',
      seo: 'Live cams on your phone, no app needed',
      description: 'How to watch adult live cams on your phone with no app to install, while looking after your data, battery and privacy. 18+ only.',
      sections: [
        { p: ['You do not need to install anything to watch live cams on your phone: the browser you already have, whether Chrome, Safari or another, is enough. This guide covers how to get a good picture on a small screen, how much data it uses and how to keep it private.'] },
        { h: 'Why the browser beats an app', list: true, p: [
          'Google Play does not accept apps with sexual content, so be wary of any "official" cam app you find there.',
          'Do not install APK files offered by a pop-up or a chat: they can carry malware.',
          'The browser leaves no icon on your home screen and you can close everything with one tap.',
        ] },
        { h: 'How to get a better picture', list: true, p: [
          'Turn the phone sideways: most rooms look bigger in landscape.',
          'If the video stutters, lower the quality from the gear icon in the player.',
          'Use headphones. Many rooms start muted and a tap turns the sound on.',
          'If a room does not load, check whether an ad blocker or data saver mode is on.',
        ] },
        { h: 'Data and battery', p: [
          'High-definition video can use around 1 GB or more per hour; low quality uses much less. Use your home Wi-Fi for longer sessions and avoid public networks. Live video also drains the battery, so keep a charger nearby.',
        ] },
        { h: 'Privacy on your phone', list: true, p: [
          'Open a private or incognito tab so the visit is not saved in the browser history.',
          'Do not accept site notifications if other people see your screen.',
          'Deny camera, microphone and location access: you do not need them to watch.',
          'If you create an account, use a separate email and do not save the password on a shared device.',
        ] },
        { h: 'Get started', p: [
          'Open gatitasxxx18.com on your phone, confirm your age and scroll to the Live section. Watching public rooms is free. For adults 18 and over only.',
        ] },
      ],
      faq: [
        { q: 'Do I need an app to watch live cams?', a: 'No. They work in the phone browser on both Android and iPhone.' },
        { q: 'How much data do they use?', a: 'It depends on the quality. High definition can use around 1 GB or more per hour. On Wi-Fi you do not use your mobile plan.' },
        { q: 'Can the model see me?', a: 'No, unless you turn on your own camera in a feature that allows it and give the browser permission. You do not need it to watch.' },
        { q: 'Is there a record on my phone?', a: 'A normal tab is saved in your history. In a private tab the browser does not save it, although your internet provider or the network you use can still see which site you connect to.' },
      ],
      related: ['gratis', 'privacidad', 'seguros'],
    },
  },
];

// Suma los idiomas de src/locales/ con la misma dirección que en inglés: /en/guides/x/ → /zh/guides/x/.
for (const [lang, l] of Object.entries(LOCALES)) {
  const path = (en) => en.path.replace(/^\/en\//, `/${lang}/`);
  GUIDES_INDEX[lang] = { path: path(GUIDES_INDEX.en), ...l.guidesIndex };
  for (const g of GUIDES) if (l.guides[g.key]) g[lang] = { path: path(g.en), ...l.guides[g.key] };
}
