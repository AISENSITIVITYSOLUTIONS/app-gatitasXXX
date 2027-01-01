import { OFFERS, VIDEO_SITES, offerView } from '../config/affiliates.js';
import { t } from '../i18n.js';

// Glifos propios por tipo de oferta, para las etiquetas sin portada (sin logotipos ni imágenes de terceros).
const GLYPH = {
  cams: <path d="M3.5 7.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 2 15V9a1.5 1.5 0 0 1 1.5-1.5Zm12.5 3 6-3.5v10l-6-3.5" />,
  dating: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />,
  ai: <path d="M12 3v3m0 12v3M3 12h3m12 0h3M7 7h10v10H7zM10 10h4v4h-4z" />,
  games: <path d="M7 9h10a4 4 0 0 1 0 8c-1.5 0-2.3-1-3-2h-4c-.7 1-1.5 2-3 2a4 4 0 0 1 0-8Zm1 2v3m-1.5-1.5h3M16 12h.01M17.5 14h.01" />,
  videos: <path d="M4 5h16v14H4zM10 9.5v5l4.5-2.5z" />,
};

const LISTS = { offers: OFFERS, videos: VIDEO_SITES };

// Etiquetas pequeñas: las 10 ofertas de «Más para adultos» o los sitios de «Videos».
export default function OfferGrid({ lang = 'es', list = 'offers' }) {
  const ui = t(lang);
  const items = LISTS[list] || OFFERS;
  return <div className={`offers offers-${list}`} data-reveal>
    <ul className="offer-grid" aria-label={list === 'videos' ? ui.videosLabel : ui.offersLabel}>
      {items.map((offer) => {
        const o = offerView(offer, lang);
        const body = <>
          <span className={`offer-cover kind-${o.kind}${o.official ? ' is-banner' : ''}`}>
            {o.image
              ? <img src={o.image} alt="" width="800" height="400" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              : <svg viewBox="0 0 24 24" aria-hidden="true">{GLYPH[o.kind]}</svg>}
            <span className={`offer-badge ${o.href ? '' : 'is-soon'}`}>{o.href ? <><span className="offer-open">{ui.offerOpen} </span>↗</> : ui.offerSoon}</span>
          </span>
          <span className="offer-text">
            <b>{o.name}</b>
            <span className="offer-tag">{o.tag}</span>
            <span className="offer-line">{o.line}</span>
          </span>
        </>;
        return <li key={o.id}>
          {o.href
            ? <a className="offer" href={o.href} target="_blank" rel="sponsored nofollow noopener" title={o.affiliate ? `${o.name} · ${ui.offerAd}` : o.name}>{body}</a>
            : <div className="offer is-disabled" aria-disabled="true">{body}</div>}
        </li>;
      })}
    </ul>
    <p className="offers-note">{ui.offersNote}</p>
  </div>;
}
