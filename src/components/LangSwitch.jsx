import { langsFor, translatePath } from '../routes.js';
import { UI, t } from '../i18n.js';

// Selector de idioma: lleva a la misma página en otro idioma. Todos los idiomas quedan siempre
// a la vista, en fila; en el celular la barra superior los pone en su propio renglón.
export default function LangSwitch({ lang, path }) {
  return <nav className="lang-switch" aria-label={t(lang).switchTo}>
    {langsFor(path).map((l) => {
      const props = { lang: UI[l].htmlLang, title: UI[l].langName };
      return l === lang
        ? <span key={l} {...props} className="is-current" aria-current="true">{UI[l].short}</span>
        : <a key={l} {...props} href={translatePath(path, l)} hrefLang={UI[l].htmlLang}>{UI[l].short}</a>;
    })}
  </nav>;
}
