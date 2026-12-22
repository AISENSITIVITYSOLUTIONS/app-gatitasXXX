import { useEffect, useRef } from 'react';
import { langsFor, translatePath } from '../routes.js';
import { UI, t } from '../i18n.js';

// Selector de idioma: lleva a la misma página en otro idioma. En el aviso de edad se ven
// todos en fila; en la barra superior (`menu`) se abren en una lista para que quepan en el celular.
export default function LangSwitch({ lang, path, menu = false }) {
  const box = useRef(null);
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => {
      const el = box.current;
      if (!el?.open) return;
      if (e.type === 'keydown') { if (e.key === 'Escape') { el.open = false; el.querySelector('summary').focus(); } } else if (!el.contains(e.target)) el.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [menu]);

  const links = langsFor(path).map((l) => {
    const props = { lang: UI[l].htmlLang, title: UI[l].langName };
    const label = menu ? UI[l].langName : UI[l].short;
    return l === lang
      ? <span key={l} {...props} className="is-current" aria-current="true">{label}</span>
      : <a key={l} {...props} href={translatePath(path, l)} hrefLang={UI[l].htmlLang}>{label}</a>;
  });
  if (!menu) return <nav className="lang-switch" aria-label={t(lang).switchTo}>{links}</nav>;
  return <details className="lang-menu" ref={box}>
    <summary aria-label={`${t(lang).switchTo}: ${t(lang).langName}`}>{t(lang).short}</summary>
    <nav aria-label={t(lang).switchTo}>{links}</nav>
  </details>;
}
