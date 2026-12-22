import { useEffect, useRef, useState } from 'react';
import { LIVE_TAGS, liveUrls, tagText } from '../config/affiliates.js';
import { t } from '../i18n.js';

// Modelos en vivo: widget oficial Universal de Stripcash con botones de categoría.
// Si un bloqueador de anuncios oculta el widget, se muestra un aviso con el enlace directo.
export default function LiveCams({ slot, lang = 'es' }) {
  const ui = t(lang);
  const c = ui.cams;
  const [tag, setTag] = useState(LIVE_TAGS[0].tag);
  const [blocked, setBlocked] = useState(false);
  const frameRef = useRef(null);
  const { frame, link } = liveUrls(slot, tag);
  const current = LIVE_TAGS.find((x) => x.tag === tag) || LIVE_TAGS[0];
  const name = tagText(current, lang);

  // Los bloqueadores esconden el iframe (alto 0 o display:none) o lo quitan de la página.
  useEffect(() => {
    if (!frame) return undefined;
    const id = setTimeout(() => {
      const el = frameRef.current;
      const hidden = !el || !el.isConnected || el.offsetHeight === 0 || getComputedStyle(el).display === 'none';
      setBlocked(hidden);
    }, 2500);
    return () => clearTimeout(id);
  }, [frame]);

  if (!frame) return null;
  return <div className="live">
    <div className="wall-chips live-chips" role="group" aria-label={c.filter}>
      {LIVE_TAGS.map((x) => <button key={x.tag} type="button" className={x.tag === tag ? 'is-on' : ''} aria-pressed={x.tag === tag} onClick={() => setTag(x.tag)}>
        {x.tag === tag && <i className="live-dot" aria-hidden="true" />}{tagText(x, lang)}
      </button>)}
    </div>
    <div className="live-frame" style={{ '--slot-h': `${slot.height}px` }}>
      <iframe key={tag} ref={frameRef} src={frame} title={ui.slotFrameTitle(slot.network)} loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" />
      {blocked && <div className="live-blocked">
        <p>{c.blocked}</p>
        {link && <a className="button button-primary" href={link} target="_blank" rel="sponsored nofollow noopener">{c.open}</a>}
      </div>}
    </div>
    {link && <div className="live-more">
      <a className="button button-primary" href={link} target="_blank" rel="sponsored nofollow noopener">{tag === LIVE_TAGS[0].tag ? c.moreAll : c.more(name)}</a>
      <span className="slot-note">{ui.slotNote(slot.network)}</span>
    </div>}
  </div>;
}
