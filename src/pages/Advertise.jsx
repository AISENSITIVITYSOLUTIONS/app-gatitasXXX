import { SITE } from '../config/site.js';
import { SPONSOR_SPOTS } from '../config/sponsors.js';
import { HOME } from '../routes.js';
import { t } from '../i18n.js';

// Página «Anúnciate aquí»: qué se vende, qué no se acepta y cómo contratar.
export default function Advertise({ page, lang }) {
  const ui = t(lang);
  const a = ui.advertise;
  const mailto = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(a.subject)}&body=${encodeURIComponent(a.body)}`;
  return <main id="inicio" className="legal section-wrap" tabIndex={-1} lang={lang}>
    <span className="eyebrow">{SITE.name}</span>
    <h1>{page.title}</h1>
    <article className="legal-body">
      <p>{a.intro}</p>
      {a.sections(SPONSOR_SPOTS).map(([title, items]) => <section key={title}>
        <h2>{title}</h2>
        <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
      </section>)}
      <p><a className="button button-primary advertise-cta" href={mailto}>{a.cta}</a></p>
      <p>{a.orWrite} <b>{SITE.contactEmail}</b></p>
    </article>
    <nav className="legal-nav"><a href={HOME[lang]}>{ui.backHome}</a></nav>
  </main>;
}
