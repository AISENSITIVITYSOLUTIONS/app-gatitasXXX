import { slotMode } from '../config/affiliates.js';
import { SparkIcon } from './Icons.jsx';

// Un espacio de afiliado: widget (iframe) o código aislado, más un botón de enlace.
export default function AffiliateSlot({ slot }) {
  const { link, frame, sandboxed, empty } = slotMode(slot);
  return <section className="slot section-wrap" id={slot.anchor} aria-labelledby={`${slot.id}-title`}>
    <div className="section-heading" data-reveal>
      <div>
        <span className="eyebrow">{slot.eyebrow}</span>
        <h2 id={`${slot.id}-title`}>{slot.title[0]}<br/><em>{slot.title[1]}</em></h2>
      </div>
      <p>{slot.description}</p>
    </div>
    {frame && <div className="slot-frame" data-reveal style={{ '--slot-h': `${slot.height}px` }}>
      <iframe
        src={frame}
        title={`${slot.network}: contenido de afiliado`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox={sandboxed
          ? 'allow-scripts allow-popups allow-popups-to-escape-sandbox'
          : 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms'}
      />
    </div>}
    {link && <div className="slot-cta" data-reveal>
      <a className="button button-primary" href={link} target="_blank" rel="sponsored nofollow noopener">{slot.cta} <SparkIcon /></a>
      <span className="slot-note">Abre {slot.network} en una pestaña nueva · Enlace de afiliado</span>
    </div>}
    {empty && <div className="slot-empty" data-reveal>
      <span className="kicker">Muy pronto</span>
      <p>Estamos preparando esta sección.</p>
    </div>}
  </section>;
}
