import { getSafeThumbnailUrl } from '../lib/video.js';

// Secuencia lenta de portadas verticales que se desliza de forma continua.
// La segunda copia de la lista solo existe para que el bucle no tenga corte:
// queda oculta a lectores de pantalla y fuera del orden de tabulación.
function ReelCard({ item, index, isCopy, onPlay }) {
  const src = getSafeThumbnailUrl(item.thumbnailUrl) || getSafeThumbnailUrl(item.thumbnailFallback);
  return <li className="reel-item" aria-hidden={isCopy || undefined}>
    <button type="button" className="reel-card" onClick={() => onPlay(item.id)} tabIndex={isCopy ? -1 : 0}
      aria-label={isCopy ? undefined : 'Reproducir «' + item.title + '»'}>
      <span className="reel-cover">
        {src && <img src={src} alt="" loading={index < 5 && !isCopy ? 'eager' : 'lazy'} decoding="async" />}
        <span className="reel-index">{String(index + 1).padStart(2, '0')}</span>
      </span>
      <span className="reel-title">{item.title}</span>
      {item.author && <span className="reel-author">{item.author}</span>}
    </button>
  </li>;
}

export default function HeroReel({ items, onPlay }) {
  return <div className="hero-reel" aria-label="Secuencia de la selección">
    <span className="reel-eyebrow">Recorrido visual</span>
    <div className="reel-viewport">
      <ul className="reel-track">
        {items.map((item, i) => <ReelCard key={item.id} item={item} index={i} onPlay={onPlay} />)}
        {items.map((item, i) => <ReelCard key={'copia-' + item.id} item={item} index={i} isCopy onPlay={onPlay} />)}
      </ul>
    </div>
  </div>;
}
