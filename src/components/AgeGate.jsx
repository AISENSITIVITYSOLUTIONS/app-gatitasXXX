import { useEffect, useRef } from 'react';
import { Brand, PartnerLink } from './Icons.jsx';
import LangSwitch from './LangSwitch.jsx';
import { saveAgeConfirmation } from '../lib/age.js';
import { countVisit } from '../lib/hits.js';
import { guidesIn, legalPagesIn } from '../routes.js';
import { GUIDES_INDEX } from '../content/guides.js';
import { t } from '../i18n.js';

const TEASERS = ['labios', 'cerezas', 'antifaz', 'celular', 'cerradura', 'beso'];

// Puerta de edad: ocupa toda la pantalla y el resto del sitio no se monta hasta aceptar.
export default function AgeGate({ lang = 'es', path = '/', onConfirm }) {
  const ui = t(lang);
  const a = ui.age;
  const [terms, privacy] = legalPagesIn(lang);
  const enter = useRef(null);
  useEffect(() => { enter.current?.focus(); }, []);
  // Al entrar se cuenta la vista de la portada (el aviso ya se contó como «gate»).
  const accept = () => { saveAgeConfirmation(); onConfirm(); countVisit(); };
  return <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-title" aria-describedby="age-text">
    {/* Fondo: las imágenes de las publicaciones (nada explícito), difuminadas, para dar una idea de lo que hay dentro. */}
    <div className="age-collage" aria-hidden="true">
      {TEASERS.map((s) => <img key={s} src={`/s/${s}.jpg`} alt="" loading="lazy" decoding="async" />)}
    </div>
    <div className="age-card">
      <div className="age-top"><Brand /><LangSwitch lang={lang} path={path} /></div>
      <span className="age-mark" aria-hidden="true">18+</span>
      <h1 id="age-title">{a.title[0]} <em>{a.title[1]}</em></h1>
      {a.teaser && <p className="age-teaser">{a.teaser}</p>}
      {a.perks && <ul className="age-perks" aria-label={a.teaser}>{a.perks.map((x) => <li key={x}>{x}</li>)}</ul>}
      <div className="age-actions">
        <button ref={enter} type="button" className="button button-primary" onClick={accept}>{a.enter}</button>
        <a className="age-exit" href="https://www.google.com/" rel="noreferrer">{a.exit}</a>
      </div>
      <div id="age-text" className="age-legal">
        <p>{a.text} {a.confirm}</p>
        <ul>
          {a.items.map((item, i) => <li key={i}>{item.length === 3 ? <>{item[0]}<b>{item[1]}</b>{item[2]}</> : item[0]}</li>)}
          <li>{a.accept[0]}<a href={terms.path}>{a.accept[1]}</a>{a.accept[2]}<a href={privacy.path}>{a.accept[3]}</a>{a.accept[4]}</li>
        </ul>
      </div>
      <p className="age-foot">
        {a.foot[0]}<a href="https://www.rtalabel.org/" target="_blank" rel="noopener noreferrer">RTA</a>{a.foot[1]}
      </p>
      <nav className="age-guides" aria-label={ui.guides.nav}>
        <a href={GUIDES_INDEX[lang].path}>{ui.guides.nav}</a>
        {guidesIn(lang).map((g) => <a key={g.key} href={g.path}>{g.title}</a>)}
      </nav>
      <p className="age-partner">TubeProfit · <PartnerLink /></p>
    </div>
  </div>;
}
