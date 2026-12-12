import { useState } from 'react';
import { t } from '../i18n.js';
import { track } from '../lib/analytics.js';
import { shareLinks, taggedUrl } from '../lib/share.js';

// Botones para compartir la página actual (X, Telegram, WhatsApp y copiar enlace).
export default function Share({ lang, path, text }) {
  const s = t(lang).share;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(taggedUrl(path, 'copy')); setCopied(true); setTimeout(() => setCopied(false), 2500); track('share', { method: 'copy', item_id: path }); } catch { /* sin portapapeles */ }
  };
  return <aside className="share section-wrap" aria-label={s.label}>
    <span className="share-title">{s.title}</span>
    <div className="share-row">
      {shareLinks(path, text || s.text).map((l) => <a key={l.id} className={`share-btn share-${l.id}`} href={l.href} target="_blank" rel="noopener noreferrer nofollow"
        onClick={() => track('share', { method: l.id, item_id: path })}>{l.label}</a>)}
      <button type="button" className="share-btn" onClick={copy}>{copied ? s.copied : s.copy}</button>
    </div>
  </aside>;
}
