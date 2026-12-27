import { SOCIAL } from '../config/site.js';
import { t } from '../i18n.js';
import { track } from '../lib/analytics.js';
import { socialLink } from '../lib/share.js';

// Invitación al canal de Telegram en la portada y al final de cada guía.
// No aparece si SOCIAL.telegram está vacío.
export default function TelegramInvite({ lang }) {
  const url = socialLink(SOCIAL.telegram, 't.me');
  if (!url) return null;
  const c = t(lang).channel;
  return <aside className="section-wrap channel" aria-label={c.label}>
    <div className="channel-card">
      <div><b>{c.title}</b><p>{c.text}</p></div>
      <a className="button button-primary" href={url} target="_blank" rel="me noopener noreferrer" onClick={() => track('join_channel', { method: 'telegram' })}>{c.btn}</a>
    </div>
  </aside>;
}
