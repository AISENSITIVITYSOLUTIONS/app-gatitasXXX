import { LANGS, translatePath } from '../routes.js';
import { UI, t } from '../i18n.js';

// Selector ES | EN: lleva a la misma página en el otro idioma.
export default function LangSwitch({ lang, path, className = '' }) {
  return <nav className={`lang-switch ${className}`} aria-label={t(lang).switchTo}>
    {LANGS.map((l) => l === lang
      ? <span key={l} className="is-current" aria-current="true" lang={l} title={UI[l].langName}>{UI[l].short}</span>
      : <a key={l} href={translatePath(path, l)} hrefLang={l} lang={l} title={UI[l].langName}>{UI[l].short}</a>)}
  </nav>;
}
