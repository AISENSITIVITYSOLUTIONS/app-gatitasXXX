import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import ImageUploadForm from '../components/ImageUploadForm.jsx';
import VideoPlayer from '../components/VideoPlayer.jsx';
import VgcStage from '../components/VgcStage.jsx';
import { watchUserVideos, pollVideo, videoState, videoDate } from '../services/videoGeneration.js';
import '../styles/vg-compact.css';

const RES = { basica: '480p', media: '720p', premium: '1080p' };
const ICON = { done: '✓', pending: '…', error: '!' };

export default function VideoGenerator() {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [busy, setBusy] = useState(false);

  // Lista en vivo: el estado de cada video se actualiza solo
  useEffect(() => {
    if (!user?.uid) return undefined;
    setLoading(true);
    return watchUserVideos(
      user.uid,
      (list) => { setVideos(list); setLoading(false); setListError(null); },
      (err) => { setListError(err.message); setLoading(false); }
    );
  }, [user?.uid]);

  // Retoma el sondeo de videos pendientes (p. ej. tras recargar la página)
  useEffect(() => {
    videos.filter((v) => videoState(v.status) === 'pending').forEach((v) => pollVideo(v.id));
  }, [videos]);

  const selected = videos.find((v) => v.id === selectedId) || null;

  return (
    <section className="vgc" aria-label="Generador de videos con IA">
      <div className={'vgc-stage' + (busy ? ' is-busy' : '')}>
        <VgcStage active={busy} />
        <div className="vgc-stage-copy">
          <span className="vgc-kicker">✦ Generador IA</span>
          <h2 className="vgc-title">De una imagen a otra,<br /><em>en movimiento.</em></h2>
          <span className="vgc-hint">Inicio → Final · describe · ↑</span>
        </div>
      </div>

      <ImageUploadForm
        userId={user?.uid}
        onImagesUpdate={() => {}}
        onBusyChange={setBusy}
        onVideoGenerated={(v) => setSelectedId(v.videoId)}
      />

      <div className="vgc-list">
        <span className="vgc-list-title">Tus videos · {videos.length}</span>
        {loading ? <span className="vgc-empty">Cargando…</span>
          : listError ? <span className="vgc-empty is-error">{listError}</span>
          : videos.length === 0 ? <span className="vgc-empty">Aún no hay videos</span>
          : videos.map((v) => {
            const state = videoState(v.status);
            const date = videoDate(v.createdAt);
            return (
              <button type="button" key={v.id} className={'vgc-row is-' + state} onClick={() => setSelectedId(v.id)}>
                <span className="vgc-dot">{ICON[state]}</span>
                <span className="vgc-row-text">{v.prompt}</span>
                <span className="vgc-row-meta">{RES[v.quality] || ''}{date ? ' · ' + date.toLocaleDateString('es-MX') : ''}</span>
              </button>
            );
          })}
      </div>

      {selectedId && (
        <VideoPlayer
          video={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </section>
  );
}
