import { SITE } from '../config/site.js';
import { HOME, guidesIn } from '../routes.js';
import { t } from '../i18n.js';
import { GUIDES, GUIDES_INDEX } from '../content/guides.js';

const FAQ_TITLE = { es: 'Preguntas frecuentes', en: 'Frequently asked questions' };
const RELATED_TITLE = { es: 'Sigue leyendo', en: 'Keep reading' };

// Guías de texto: se leen sin puerta de edad (no tienen material explícito).
export default function Guide({ page, lang = 'es' }) {
  const ui = t(lang);
  const g = ui.guides;
  const others = guidesIn(lang).filter((p) => p.key !== page.key);
  const data = page.key === 'index' ? null : GUIDES.find((x) => x.key === page.key)[lang];
  // Enlaces internos con texto descriptivo hacia guías relacionadas (ayuda al SEO).
  const related = (data?.related || []).map((k) => others.find((p) => p.key === k)).filter(Boolean);
  const body = page.key === 'index'
    ? <>
        <p>{GUIDES_INDEX[lang].lead}</p>
        <ul className="guide-list">
          {guidesIn(lang).map((p) => <li key={p.key}><a href={p.path}>{p.title}</a><span>{p.description}</span></li>)}
        </ul>
      </>
    : <>
        {data.sections.map((s, i) => <section key={i}>
          {s.h && <h2>{s.h}</h2>}
          {s.list ? <ul>{s.p.map((p, j) => <li key={j}>{p}</li>)}</ul> : s.p.map((p, j) => <p key={j}>{p}</p>)}
        </section>)}
        {data.faq && <section className="guide-faq">
          <h2>{FAQ_TITLE[lang] || FAQ_TITLE.en}</h2>
          {data.faq.map((f, i) => <div key={i}><h3>{f.q}</h3><p>{f.a}</p></div>)}
        </section>}
        {related.length > 0 && <section className="guide-related">
          <h2>{RELATED_TITLE[lang] || RELATED_TITLE.en}</h2>
          <ul>{related.map((p) => <li key={p.key}><a href={p.path}>{p.title}</a></li>)}</ul>
        </section>}
      </>;
  return <main id="inicio" className="legal guide section-wrap" tabIndex={-1} lang={lang}>
    <span className="eyebrow">{g.eyebrow}</span>
    <h1>{page.title}</h1>
    <article className="legal-body">{body}</article>
    <p className="guide-cta"><a className="button button-primary" href={HOME[lang]}>{g.cta(SITE.name)}</a></p>
    <nav className="legal-nav" aria-label={g.more}>
      {page.key !== 'index' && <a href={GUIDES_INDEX[lang].path}>{g.all}</a>}
      {page.key !== 'index' && others.map((p) => <a key={p.key} href={p.path}>{p.title}</a>)}
      <a href={HOME[lang]}>{ui.backHome}</a>
    </nav>
  </main>;
}
