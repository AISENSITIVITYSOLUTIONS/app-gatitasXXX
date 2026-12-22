// Idiomas agregados a es/en. Cada archivo trae todos los textos del sitio en ese idioma.
// Para sumar otro: crea src/locales/xx.js (copia hi.js), pages/LegalXx.jsx, agrégalo aquí, en
// LANGS (routes.js), en BODIES_BY_LANG (Legal.jsx), en las rutas de hits.js y en firestore.rules.
import zh from './zh.js';
import hi from './hi.js';
import fr from './fr.js';

export const LOCALES = { zh, hi, fr };
