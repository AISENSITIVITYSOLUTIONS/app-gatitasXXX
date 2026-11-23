import { useEffect, useRef, useState } from 'react';
import { SHARED_PREVIEW_POSTER, SHARED_PREVIEW_VIDEO } from '../config/media.js';
import { APPROVED_PROVIDERS } from '../config/providers.js';
import { getSafeEmbedUrl } from '../lib/video.js';

export default function PlayerModal({ playback, onClose }) {
  const dialog = useRef(null);
  const video = useRef(null);
  const closeButton = useRef(null);
  const [failed, setFailed] = useState(false);
  const presentation = playback.kind === 'presentation';
  const hasPresentationVideo = Boolean(SHARED_PREVIEW_VIDEO);
  const embedUrl = presentation ? null : getSafeEmbedUrl(playback.item?.embedUrl, playback.item?.provider);
  const provider = !presentation && embedUrl ? APPROVED_PROVIDERS[playback.item.provider] : null;
  const title = presentation ? 'Presentación del sitio' : playback.item?.title || 'Video';

  useEffect(() => {
    const previousFocus = document.activeElement;
    const media = video.current;
    dialog.current?.showModal();
    closeButton.current?.focus();
    return () => {
      media?.pause();
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return <dialog ref={dialog} className="player-dialog" aria-labelledby="player-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="player-modal">
      <button ref={closeButton} className="close-button" onClick={onClose} aria-label="Cerrar reproductor">×</button>
      {failed || (presentation && !hasPresentationVideo) || (!presentation && !embedUrl)
        ? <div className="player-unavailable" role="status"><p>{presentation ? 'La presentación no está disponible por el momento.' : 'Este enlace de video no está habilitado.'}</p></div>
        : presentation
          ? <video ref={video} className="modal-player" controls playsInline preload="none"
              poster={SHARED_PREVIEW_POSTER || undefined} aria-label="Presentación del sitio" onError={() => setFailed(true)}>
              <source src={SHARED_PREVIEW_VIDEO} type="video/mp4" onError={() => setFailed(true)} />
              Tu navegador no puede reproducir este video.
            </video>
          : <iframe className="modal-player" src={embedUrl} title={title}
              referrerPolicy={provider.referrerPolicy || 'no-referrer'}
              sandbox={provider.sandbox || 'allow-scripts'} allow={provider.allow || 'fullscreen'}
              allowFullScreen onError={() => setFailed(true)} />}
      <div className="modal-caption">
        <span className="eyebrow">{presentation ? 'Presentación del sitio' : 'Catálogo'}</span>
        <h2 id="player-title">{title}</h2>
        <p>{presentation ? 'Pulsa el control de reproducción para comenzar.' : 'La reproducción depende de la fuente del video.'}</p>
      </div>
    </section>
  </dialog>;
}
