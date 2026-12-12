import { OFFERS, offerView } from '../config/affiliates.js';
import { t } from '../i18n.js';

// Sitios de cámaras en vivo (las ofertas de tipo «cams»), con portada de diseño propio.
export default function CamStrip({ lang = 'es' }) {
  const ui = t(lang);
  const cams = OFFERS.filter((o) => o.kind === 'cams').map((o) => offerView(o, lang));
  return <ul className="cam-strip" aria-label={ui.cams.label}>
    {cams.map((o, i) => {
      const body = <>
        <span className={`cam-cover hue-${i % 6}`}>
          {o.image && <img src={o.image} alt="" loading="lazy" referrerPolicy="no-referrer" />}
          <span className="cam-live"><i /> {ui.cams.live}</span>
          <b>{o.name}</b>
        </span>
        <span className="cam-text"><span className="offer-tag">{o.tag}</span><span>{o.line}</span></span>
      </>;
      return <li key={o.id}>
        {o.href
          ? <a className="cam" href={o.href} target="_blank" rel="sponsored nofollow noopener" title={o.affiliate ? `${o.name} · ${ui.offerAd}` : o.name}>{body}<span className="cam-go">{ui.cams.enter} ↗</span></a>
          : <div className="cam is-disabled">{body}<span className="cam-go">{ui.offerSoon}</span></div>}
      </li>;
    })}
  </ul>;
}
