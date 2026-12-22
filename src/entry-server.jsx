// Entrada para el prerender (vite build --ssr): genera el HTML inicial de cada ruta.
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export const render = (path) => renderToString(<App path={path} />);
export { AFFILIATES, VIDEO_SITES } from './config/affiliates.js';
export { ALL_PATHS, UTILITY_PATHS, langFromPath, legalPageFor, guidePageFor, utilityPageFor, translatePath, langsFor, LANGS } from './routes.js';
export { GUIDES_UPDATED } from './content/guides.js';
export { UI } from './i18n.js';
export { SITE, RTA_LABEL } from './config/site.js';
