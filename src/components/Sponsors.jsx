import { useEffect, useState } from 'react';
import { activeSponsors } from '../config/sponsors.js';
import { advertisePath } from '../routes.js';
import { usePremium } from '../lib/premium.js';
import { t } from '../i18n.js';

// Franja de patrocinadores directos de la portada. Sin anunciantes vigentes solo queda la
// invitación «Anúnciate aquí». Premium = sin banners: no se muestra nada.
export default function Sponsors({ lang = 'es' }) {
  const s = t(lang).sponsors;
  const { access } = usePremium();
  // La vigencia se calcula en el navegador: el HTML generado al compilar no caduca.
  const [items, setItems] = useState([]);
  useEffect(() => { setItems(activeSponsors()); }, []);
  if (access.active) return null;
  return <aside className="sponsors section-wrap" aria-label={s.label}>
    {items.length > 0 && <ul className="sponsor-list">
      {items.map((it) => <li key={it.id}>
        <a href={it.url} target="_blank" rel="sponsored nofollow noopener">
          {it.image && <img src={it.image} alt="" width="600" height="300" loading="lazy" />}
          <span className="sponsor-tag">{s.tag}</span>
          <b>{it.name}</b>
          <span>{(it[lang] || (lang !== 'es' && it.en) || it.es)?.line}</span>
        </a>
      </li>)}
    </ul>}
    <p className="sponsor-invite">{s.invite} <a href={advertisePath(lang)}>{s.nav} →</a></p>
  </aside>;
}
