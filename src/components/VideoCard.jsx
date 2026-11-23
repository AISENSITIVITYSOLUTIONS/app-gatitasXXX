import { useState } from 'react';
import { getSafeEmbedUrl, getSafeThumbnailUrl } from '../lib/video.js';
import { APPROVED_PROVIDERS } from '../config/providers.js';
import { PlayIcon, ShareIcon } from './Icons.jsx';
import { SHARED_PREVIEW_VIDEO } from '../config/media.js';
import InlinePlayer from './InlinePlayer.jsx';

export default function VideoCard({ item, index, playing, isNew, highlighted, onPlay, onStop, onShare }) {
  const [thumbSrc, setThumbSrc] = useState(() => getSafeThumbnailUrl(item?.thumbnailUrl));
  const embedUrl = item ? getSafeEmbedUrl(item.embedUrl, item.provider) : null;
  const number = String(index + 1).padStart(2, '0');

  if (!item) return <article className="vcard vcard-pending" aria-label={'Espacio ' + number + ', contenido pendiente'}>
    <div className="vcard-frame">
      {SHARED_PREVIEW_VIDEO
        ? <video className="sample-video" src={SHARED_PREVIEW_VIDEO} muted autoPlay loop playsInline preload="metadata" aria-hidden="true" />
        : <div className="pending-art" aria-hidden="true"><span>G@</span></div>}
      <span className="vcard-shade" />
      <span className="vcard-index">{number}</span>
      <div className="pending-copy"><span className="kicker">Muestra</span><h3>Próximamente</h3></div>
    </div>
  </article>;

  const providerLabel = APPROVED_PROVIDERS[item.provider]?.label || 'Video';
  return <article className={'vcard' + (playing ? ' is-playing' : '') + (highlighted ? ' is-highlighted' : '')} id={'video-' + item.id}>
    <div className="vcard-frame">
      {playing && embedUrl
        ? <InlinePlayer item={item} embedUrl={embedUrl} />
        : <button className="vcard-poster" onClick={() => onPlay(item.id)} disabled={!embedUrl}
            aria-label={'Reproducir «' + item.title + '»'}>
            {thumbSrc
              ? <img src={thumbSrc} alt="" loading={index < 3 ? 'eager' : 'lazy'} decoding="async"
                  onError={() => setThumbSrc(src => src !== item.thumbnailFallback ? getSafeThumbnailUrl(item.thumbnailFallback) : null)} />
              : <div className="pending-art" aria-hidden="true"><span>G@</span></div>}
            <span className="vcard-shade" />
            <span className="vcard-index">{number}</span>
            {item.category && <span className="vcard-chip">{item.category}</span>}
            {isNew && <span className="vcard-new">Nuevo</span>}
            <span className="vcard-play"><PlayIcon /></span>
            <span className="vcard-meta">
              <span className="kicker">{item.featured ? 'Destacado' : providerLabel + ' · Short'}</span>
              <strong>{item.title}</strong>
              {item.author && <span className="vcard-channel">{item.author}</span>}
              {item.description && <small>{item.description}</small>}
            </span>
          </button>}
    </div>
    <div className="vcard-foot">
      <span className="vcard-author">{item.author ? 'Por ' + item.author : providerLabel}</span>
      {onShare && <button type="button" className="vcard-share" onClick={() => onShare(item)} aria-label={'Compartir «' + item.title + '»'}><ShareIcon /></button>}
      {playing
        ? <button className="vcard-link" onClick={onStop}>Cerrar <span aria-hidden="true">×</span></button>
        : item.sourceUrl && <a className="vcard-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={'Ver «' + item.title + '» en ' + providerLabel}>{providerLabel} <span aria-hidden="true">↗</span></a>}
    </div>
  </article>;
}
