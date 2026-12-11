import { useState } from 'react';
import { PLANS, VEROTEL, paymentsOn, startCheckout } from '../config/plans.js';
import { idToken } from '../lib/auth.js';
import { t } from '../i18n.js';
import { track } from '../lib/analytics.js';
import { usePremium } from '../lib/premium.js';
import { openAuth } from '../components/AuthModal.jsx';
import Subscribe from '../components/Subscribe.jsx';

// /planes/ y /en/plans/: tres planes en pesos. El cobro lo hace Verotel en su propia página;
// el acceso se activa cuando llega su aviso (postback) y queda en subscriptions/{uid}.
export default function Plans({ page, lang }) {
  const ui = t(lang);
  const p = ui.plans;
  const { ready, user, access } = usePremium();
  const on = paymentsOn();
  const fmtDate = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-MX', { dateStyle: 'long' });
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState(false);
  const back = typeof location !== 'undefined' && new URLSearchParams(location.search).get('pago');

  return <main id="inicio" className="plans section-wrap" tabIndex={-1}>
    <span className="eyebrow"><span className="eyebrow-dot" /> {p.eyebrow}</span>
    <h1>{page.title}</h1>
    <p className="plans-lead">{p.lead}</p>
    <ul className="plans-perks">{p.perks.map((x) => <li key={x}>{x}</li>)}</ul>

    {back === 'ok' && <p className="auth-msg is-ok" role="status">{p.thanks}</p>}
    {back === 'no' && <p className="auth-msg is-error" role="status">{p.declined}</p>}
    {access.active && <p className="plans-active" role="status">{p.active(fmtDate.format(access.until))}</p>}
    {!on && <p className="plans-soon"><b>{ui.soonKicker}.</b> {p.soon}</p>}

    <div className="plans-grid">
      {PLANS.map((plan) => {
        const go = async () => {
          setBusy(plan.id); setErr(false);
          track('begin_checkout', { currency: 'MXN', value: plan.shown, items: [{ item_id: plan.id, item_name: plan[lang].name }] });
          try { location.href = await startCheckout(plan, await idToken()); } catch { setErr(true); setBusy(''); }
        };
        return <article key={plan.id} className={`plan-card${plan.best ? ' is-best' : ''}`}>
          {plan.best && <span className="plan-badge">{p.best}</span>}
          <h2>{plan[lang].name}</h2>
          <p className="plan-price"><b>${plan.shown}</b> <span>MXN</span></p>
          <p className="plan-per">{plan[lang].per}</p>
          {!on
            ? <button type="button" className="button button-quiet" disabled>{ui.soonKicker}</button>
            : !ready ? <button type="button" className="button button-quiet" disabled>…</button>
            : !user ? <button type="button" className="button button-primary" onClick={() => openAuth('signup')}>{p.signupFirst}</button>
            : <button type="button" className="button button-primary" onClick={go} disabled={Boolean(busy)}>{busy === plan.id ? '…' : access.active ? p.extend : p.buy}</button>}
        </article>;
      })}
    </div>

    {err && <p className="auth-msg is-error" role="alert">{p.error}</p>}
    <p className="plans-fine">{p.fine(VEROTEL.currency)}</p>
    {!on && <Subscribe lang={lang} source={page.path} />}
  </main>;
}
