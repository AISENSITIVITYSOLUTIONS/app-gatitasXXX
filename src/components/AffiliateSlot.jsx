import { slotMode, slotText } from '../config/affiliates.js';
import { t } from '../i18n.js';
import { SparkIcon } from './Icons.jsx';
import OfferGrid from './OfferGrid.jsx';
import VideoWall from './VideoWall.jsx';
import XvideosWall from './XvideosWall.jsx';
import LiveCams from './LiveCams.jsx';
import { usePremium } from '../lib/premium.js';

// Un espacio de afiliado: widget (iframe) o código aislado, más un botón de enlace.
// Si el espacio tiene `offers`, muestra también las 10 etiquetas de ofertas.
export default function AffiliateSlot({ slot, lang = 'es' }) {
  const ui = t(lang);
  const text = slotText(slot, lang);
  const mode = slotMode(slot);
  const { link, sandboxed, empty } = mode;
  // Premium = sin banners: se ocultan los widgets y códigos de anuncio (los enlaces y videos se quedan).
  const { access } = usePremium();
  const frame = access.active || slot.offers === 'cams' ? '' : mode.frame;
  // Videos y cámaras van arriba con un encabezado corto: el contenido manda.
  const compact = slot.offers === 'videos' || slot.offers === 'cams';
  return <section className={`slot section-wrap ${compact ? 'is-compact' : ''}`} id={slot.anchor} aria-labelledby={`${slot.id}-title`}>
    <div className="section-heading" {...(compact ? {} : { 'data-reveal': true })}>
      <div>
        <span className="eyebrow">{text.eyebrow}</span>
        <h2 id={`${slot.id}-title`}>{text.title[0]}<br/><em>{text.title[1]}</em></h2>
      </div>
      <p>{text.description}</p>
    </div>
    {slot.offers === 'videos' ? <><VideoWall lang={lang} /><XvideosWall lang={lang} /></>
      : slot.offers === 'cams' ? <LiveCams slot={slot} lang={lang} />
      : slot.offers && <OfferGrid lang={lang} list={slot.offers} />}
    {frame && <div className={`slot-frame ${compact ? 'is-live' : ''}`} {...(compact ? {} : { 'data-reveal': true })} style={{ '--slot-h': `${slot.height}px` }}>
      <iframe
        src={frame}
        title={ui.slotFrameTitle(slot.network)}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox={sandboxed
          ? 'allow-scripts allow-popups allow-popups-to-escape-sandbox'
          : 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms'}
      />
    </div>}
    {link && slot.offers !== 'cams' && <div className="slot-cta" data-reveal>
      <a className="button button-primary" href={link} target="_blank" rel="sponsored nofollow noopener">{text.cta} <SparkIcon /></a>
      <span className="slot-note">{ui.slotNote(slot.network)}</span>
    </div>}
    {empty && !slot.offers && <div className="slot-empty" data-reveal>
      <span className="kicker">{ui.soonKicker}</span>
      <p>{ui.soonText}</p>
    </div>}
  </section>;
}
