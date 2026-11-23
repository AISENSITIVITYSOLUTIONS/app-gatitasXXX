import { useState } from 'react';
import { uploadImage } from '../services/storage.js';
import { generateVideo } from '../services/videoGeneration.js';
import { fitFrame } from '../lib/fitFrame.js';

const PROVIDERS = [
  { id: 'minimax', label: 'MiniMax' },
  { id: 'wan', label: 'Wan' },
];

const QUALITIES = [
  { id: 'basica', label: '480p' },
  { id: 'media', label: '720p' },
  { id: 'premium', label: '1080p' },
];

const ASPECTS = [
  { id: '9:16', label: '9:16' },
  { id: '16:9', label: '16:9' },
  { id: '1:1', label: '1:1' },
];

const DURATIONS = [
  { id: '3', label: '3 s' },
  { id: '5', label: '5 s' },
  { id: '10', label: '10 s' },
];

function FrameSlot({ label, frame, onPick, onClear, disabled }) {
  return (
    <label className={'vgc-slot' + (frame ? ' has-img' : '')} title={label}>
      {frame ? <img src={frame.preview} alt={label} /> : <span>{label}</span>}
      {frame && !disabled && (
        <button type="button" className="vgc-x" onClick={(e) => { e.preventDefault(); onClear(); }} aria-label={`Quitar ${label}`}>×</button>
      )}
      <input type="file" accept="image/*" hidden disabled={disabled} onChange={onPick} />
    </label>
  );
}

export default function ImageUploadForm({ userId, onImagesUpdate, onVideoGenerated, onBusyChange }) {
  const [frames, setFrames] = useState({ startframe: null, endframe: null });
  const [prompt, setPrompt] = useState('');
  const [quality, setQuality] = useState('media');
  const [duration, setDuration] = useState('5');
  const [aspect, setAspect] = useState('9:16');
  const [provider, setProvider] = useState('minimax');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  const pick = (type) => (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return setStatus({ error: true, text: 'Imagen no válida' });
    if (file.size > 10 * 1024 * 1024) return setStatus({ error: true, text: 'Máx. 10 MB' });
    const reader = new FileReader();
    reader.onload = (ev) => {
      setFrames((f) => ({ ...f, [type]: { file, preview: ev.target.result } }));
      setStatus(null);
    };
    reader.readAsDataURL(file);
  };

  const ready = frames.startframe && frames.endframe && prompt.trim() && !busy;

  const generate = async () => {
    if (!ready) return;
    setBusy(true);
    onBusyChange?.(true);
    try {
      setStatus({ text: 'Preparando imágenes…' });
      const [startFile, endFile] = await Promise.all([
        fitFrame(frames.startframe.file, aspect),
        fitFrame(frames.endframe.file, aspect),
      ]);
      setStatus({ text: 'Subiendo imágenes…' });
      const [s, e] = await Promise.all([
        uploadImage(userId, 'startframe', startFile),
        uploadImage(userId, 'endframe', endFile),
      ]);
      if (!s.success) throw new Error(s.error);
      if (!e.success) throw new Error(e.error);
      const uploaded = {
        startframe: { url: s.url, path: s.path },
        endframe: { url: e.url, path: e.path },
      };
      onImagesUpdate?.(uploaded);

      setStatus({ text: 'Generando video…' });
      const result = await generateVideo(userId, s.url, e.url, prompt, quality, parseInt(duration, 10), aspect, provider);
      if (!result.success) throw new Error(result.error);

      onVideoGenerated?.({ videoId: result.videoId, prompt, quality, startframeUrl: s.url, endframeUrl: e.url });
      setStatus({ text: 'Video en cola ✓' });
      setFrames({ startframe: null, endframe: null });
      setPrompt('');
    } catch (err) {
      setStatus({ error: true, text: err.message || 'Error' });
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  };

  return (
    <div className="vgc-bar">
      <FrameSlot label="Inicio" frame={frames.startframe} disabled={busy}
        onPick={pick('startframe')} onClear={() => setFrames((f) => ({ ...f, startframe: null }))} />
      <span className="vgc-arrow" aria-hidden="true">→</span>
      <FrameSlot label="Final" frame={frames.endframe} disabled={busy}
        onPick={pick('endframe')} onClear={() => setFrames((f) => ({ ...f, endframe: null }))} />
      <textarea
        className="vgc-prompt"
        rows={1}
        placeholder="Describe la escena…"
        value={prompt}
        disabled={busy}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); generate(); } }}
      />
      <select className="vgc-dur" value={provider} disabled={busy} onChange={(e) => setProvider(e.target.value)} aria-label="Modelo">
        {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
      </select>
      <select className="vgc-dur" value={aspect} disabled={busy} onChange={(e) => setAspect(e.target.value)} aria-label="Formato">
        {ASPECTS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
      </select>
      <select className="vgc-dur" value={duration} disabled={busy} onChange={(e) => setDuration(e.target.value)} aria-label="Duración">
        {DURATIONS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
      </select>
      <select className="vgc-q" value={quality} disabled={busy} onChange={(e) => setQuality(e.target.value)} aria-label="Calidad">
        {QUALITIES.map((q) => <option key={q.id} value={q.id}>{q.label}</option>)}
      </select>
      <button type="button" className="vgc-go" disabled={!ready} onClick={generate} aria-label="Generar video">
        {busy ? '…' : '↑'}
      </button>
      {status && <div className={'vgc-status' + (status.error ? ' is-error' : '')}>{status.text}</div>}
    </div>
  );
}
