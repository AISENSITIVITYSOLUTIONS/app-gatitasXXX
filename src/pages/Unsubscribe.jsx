import { useEffect, useState } from 'react';
import { SITE } from '../config/site.js';
import { HOME } from '../routes.js';
import { t } from '../i18n.js';
import { unsubscribe, validToken } from '../lib/subscribe.js';

// Baja del boletín con el enlace /baja/?t=TOKEN (o /en/unsubscribe/?t=TOKEN).
export default function Unsubscribe({ page, lang }) {
  const ui = t(lang);
  const u = ui.unsub;
  const [token, setToken] = useState(null);
  const [state, setState] = useState('idle');
  useEffect(() => { setToken(new URLSearchParams(location.search).get('t') || ''); }, []);

  const run = async () => {
    setState('working');
    try { const r = await unsubscribe(token, lang); setState(r.already ? 'already' : 'ok'); } catch { setState('error'); }
  };
  const mail = <b>{SITE.contactEmail}</b>;
  let body;
  if (token === null) body = null;
  else if (!validToken(token)) body = <p>{u.bad} {mail}.</p>;
  else if (state === 'idle') body = <><p>{u.ask}</p><p><button className="button button-primary" type="button" onClick={run}>{u.confirm}</button></p></>;
  else if (state === 'working') body = <p>{u.working}</p>;
  else if (state === 'ok') body = <p className="auth-msg is-ok">{u.ok}</p>;
  else if (state === 'already') body = <p>{u.already}</p>;
  else body = <p className="auth-msg is-error">{u.error} {mail}.</p>;

  return <main id="inicio" className="legal section-wrap" tabIndex={-1} lang={lang}>
    <span className="eyebrow">{SITE.name}</span>
    <h1>{page.title}</h1>
    <article className="legal-body">{body}</article>
    <nav className="legal-nav"><a href={HOME[lang]}>{ui.backHome}</a></nav>
  </main>;
}
