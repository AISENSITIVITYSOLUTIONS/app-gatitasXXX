// Entrada para el prerender (vite build --ssr): genera el HTML inicial de cada ruta.
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export const render = (path) => renderToString(<App path={path} />);
export { AFFILIATES } from './config/affiliates.js';
export { LEGAL_PAGES } from './routes.js';
export { SITE, RTA_LABEL } from './config/site.js';
