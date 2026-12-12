import { useEffect, useId, useState } from 'react';
import { legalPagesIn } from '../routes.js';
import { t } from '../i18n.js';
import { track } from '../lib/analytics.js';
import { savedSubscription, subscribe, unsubscribePath, validEmail } from '../lib/subscribe.js';

// Caja de suscripción al boletín. `source` = página donde se registró (para las métricas).
export default function Subscribe({ lang, source }) {
  const s = t(lang).sub;
  const privacy = legalPagesIn(lang).find((p) => p.key === 'privacidad');
  const id = useId();
  const [email, setEmail] = useState('');
  const [ok, setOk] = useState(false);
  const [trap, setTrap] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [saved, setSaved] = useState(null);
  useEffect(() => { setSaved(savedSubscription()); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (trap) return; // campo trampa: solo lo llenan los robots
    if (!validEmail(email)) { setMsg({ error: true, text: s.invalid }); return; }
    if (!ok) { setMsg({ error: true, text: s.mustAccept }); return; }
    setBusy(true); setMsg(null);
    try {
      setSaved(await subscribe({ email, lang, source }));
      track('generate_lead', { method: 'newsletter', page: source });
      setMsg({ error: false, text: s.done });
      setEmail(''); setOk(false);
    } catch { setMsg({ error: true, text: s.error }); } finally { setBusy(false); }
  };

  return <section id="boletin" className="subscribe section-wrap" aria-labelledby={`${id}-t`}>
    <div className="subscribe-card">
      <div className="subscribe-copy">
        <span className="eyebrow">{s.eyebrow}</span>
        <h2 id={`${id}-t`}>{s.title[0]} <em>{s.title[1]}</em></h2>
        <p>{s.text}</p>
      </div>
      {saved && !msg
        ? <p className="subscribe-saved">{s.already(saved.email)} <a href={`${unsubscribePath(lang)}?t=${saved.token}`}>{s.leave}</a></p>
        : <form className="subscribe-form" onSubmit={submit} noValidate>
            <label className="sr-only" htmlFor={`${id}-e`}>{s.email}</label>
            <div className="subscribe-row">
              <input id={`${id}-e`} type="email" inputMode="email" autoComplete="email" required maxLength={254}
                placeholder={s.email} value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className="button button-primary" type="submit" disabled={busy}>{s.btn}</button>
            </div>
            <input className="subscribe-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
            <label className="subscribe-consent">
              <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
              <span>{s.consent[0]}<a href={privacy.path}>{s.consent[1]}</a>{s.consent[2]}</span>
            </label>
            {msg && <p className={`auth-msg ${msg.error ? 'is-error' : 'is-ok'}`} role="status">{msg.text}{!msg.error && saved && <> <a href={`${unsubscribePath(lang)}?t=${saved.token}`}>{s.leave}</a></>}</p>}
          </form>}
    </div>
  </section>;
}
