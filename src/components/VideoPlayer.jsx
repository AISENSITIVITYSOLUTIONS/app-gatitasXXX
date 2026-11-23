import { useEffect } from 'react';
import { videoState, videoDate } from '../services/videoGeneration.js';

const RES = { basica: '480p', media: '720p', premium: '1080p' };
const PROVIDER = { minimax: 'MiniMax', wan: 'Wan3.0' };
const LABEL = { done: 'Listo', pending: 'Generando…', error: 'Error' };

export default function VideoPlayer({ video, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const state = video ? videoState(video.status) : 'pending';
  const date = video ? videoDate(video.createdAt) : null;
  const meta = video ? [
    PROVIDER[video.provider || 'wan'],
    RES[video.quality],
    video.duration ? `${video.duration} s` : null,
    date ? date.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : null,
  ].filter(Boolean).join(' · ') : '';

  return (
    <div className="vgc-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="vgc-modal-box" role="dialog" aria-modal="true" aria-label="Tu video">
        <button type="button" className="vgc-modal-x" onClick={onClose} aria-label="Cerrar">×</button>

        <div className="vgc-modal-media">
          {state === 'done' && video?.videoUrl ? (
            <video className="vgc-modal-video" src={video.videoUrl} controls autoPlay loop playsInline />
          ) : state === 'error' ? (
            <p className="vgc-modal-msg is-error">{video?.error || 'No se pudo generar el video.'}</p>
          ) : (
            <div className="vgc-modal-wait">
              <span className="vgc-spinner" aria-hidden="true" />
              <p className="vgc-modal-msg">Generando tu video… suele tardar unos minutos.</p>
              <p className="vgc-modal-sub">Puedes cerrar esta ventana: aparecerá en "Tus videos".</p>
            </div>
          )}
        </div>

        <div className="vgc-modal-info">
          <span className={'vgc-badge is-' + state}>{LABEL[state]}</span>
          {video?.prompt && <p className="vgc-modal-prompt">{video.prompt}</p>}
          {meta && <p className="vgc-modal-meta">{meta}</p>}
          {state === 'done' && video?.videoUrl && (
            <a className="vgc-modal-dl" href={video.videoUrl} target="_blank" rel="noopener noreferrer" download>Descargar</a>
          )}
        </div>
      </div>
    </div>
  );
}
