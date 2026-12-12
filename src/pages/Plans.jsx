import { useCallback, useEffect, useState } from 'react';
import { BANK, PLANS, fmtCard, fmtClabe, payMethods, paymentsOn, planById } from '../config/plans.js';
import { t } from '../i18n.js';
import { track } from '../lib/analytics.js';
import { cancelOrder, compressImage, createOrder, myOrders, sendProof, usePremium } from '../lib/premium.js';
import { openAuth } from '../components/AuthModal.jsx';
import Subscribe from '../components/Subscribe.jsx';

// /planes/ y /en/plans/: tres planes en pesos que se pagan por transferencia SPEI o depósito
// en OXXO a la cuenta de BANK. Cada compra es una orden con un código único que va en el
// concepto; el cliente sube su comprobante y el admin la aprueba en /panel/ (pestaña Pagos).
export default function Plans({ page, lang }) {
  const ui = t(lang);
  const p = ui.plans;
  const { ready, user, access } = usePremium();
  const methods = payMethods();
  const on = paymentsOn();
  const fmtDate = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-MX', { dateStyle: 'long' });
  const [orders, setOrders] = useState(null);
  const [picked, setPicked] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const reload = useCallback(() => {
    if (!user) { setOrders(null); return; }
    myOrders(user.uid).then(setOrders).catch(() => setOrders([]));
  }, [user]);
  useEffect(() => { reload(); }, [reload]);

  const start = async (method) => {
    const plan = planById(picked);
    setBusy(true); setErr('');
    track('begin_checkout', { currency: 'MXN', value: plan.amount, payment_type: method, items: [{ item_id: plan.id, item_name: plan[lang].name }] });
    try {
      const order = await createOrder(user, plan.id, method);
      setOrders((list) => [order, ...(list || [])]);
      setPicked('');
      setTimeout(() => document.getElementById(`orden-${order.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch { setErr(p.error); }
    setBusy(false);
  };

  const open = (orders || []).filter((o) => o.status !== 'approved' || (o.reviewedAt && Date.now() - o.reviewedAt < 7 * 86400000));

  return <main id="inicio" className="plans section-wrap" tabIndex={-1}>
    <span className="eyebrow"><span className="eyebrow-dot" /> {p.eyebrow}</span>
    <h1>{page.title}</h1>
    <p className="plans-lead">{p.lead}</p>
    <ul className="plans-perks">{p.perks.map((x) => <li key={x}>{x}</li>)}</ul>

    {access.active && <p className="plans-active" role="status">{p.active(fmtDate.format(access.until))}</p>}
    {!on && <p className="plans-soon"><b>{ui.soonKicker}.</b> {p.soon}</p>}

    <div className="plans-grid">
      {PLANS.map((plan) => <article key={plan.id} className={`plan-card${plan.best ? ' is-best' : ''}${picked === plan.id ? ' is-picked' : ''}`}>
        {plan.best && <span className="plan-badge">{p.best}</span>}
        <h2>{plan[lang].name}</h2>
        <p className="plan-price"><b>${plan.amount}</b> <span>MXN</span></p>
        <p className="plan-per">{plan[lang].per}</p>
        {!on
          ? <button type="button" className="button button-quiet" disabled>{ui.soonKicker}</button>
          : !ready ? <button type="button" className="button button-quiet" disabled>…</button>
          : !user ? <button type="button" className="button button-primary" onClick={() => openAuth('signup')}>{p.signupFirst}</button>
          : <button type="button" className="button button-primary" onClick={() => { setPicked(plan.id); setErr(''); }} aria-pressed={picked === plan.id}>{access.active ? p.extend : p.buy}</button>}
      </article>)}
    </div>

    {picked && user && <section className="pay-box" aria-live="polite">
      <h2>{p.howTitle(planById(picked)[lang].name, planById(picked).amount)}</h2>
      <div className="pay-methods">
        {methods.includes('spei') && <button type="button" className="pay-method" onClick={() => start('spei')} disabled={busy}>
          <b>{p.spei.title}</b><span>{p.spei.short}</span></button>}
        {methods.includes('oxxo') && <button type="button" className="pay-method" onClick={() => start('oxxo')} disabled={busy}>
          <b>{p.oxxo.title}</b><span>{p.oxxo.short}</span></button>}
      </div>
      <button type="button" className="link-plain" onClick={() => setPicked('')}>{p.cancel}</button>
    </section>}
    {err && <p className="auth-msg is-error" role="alert">{err}</p>}

    {user && open.length > 0 && <section className="pay-orders">
      <h2>{p.yours}</h2>
      {open.map((o) => <Order key={o.id} order={o} lang={lang} onChange={reload} />)}
    </section>}

    <p className="plans-fine">{p.fine}</p>
    {!on && <Subscribe lang={lang} source={page.path} />}
  </main>;
}

function Copy({ text, label, lang }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* sin permiso */ }
  };
  return <button type="button" className="copy-btn" onClick={copy} aria-label={`${t(lang).plans.copy} ${label}`}>{done ? t(lang).plans.copied : t(lang).plans.copy}</button>;
}

function Row({ label, value, copy, lang }) {
  return <div className="pay-row"><dt>{label}</dt><dd><b>{value}</b>{copy && <Copy text={copy} label={label} lang={lang} />}</dd></div>;
}

function Order({ order, lang, onChange }) {
  const p = t(lang).plans;
  const plan = planById(order.plan);
  const [proof, setProof] = useState(order.proof || '');
  const [img, setImg] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const sent = Boolean(order.sentAt);
  const amount = `$${order.amount}.00 MXN`;

  const pickFile = async (e) => {
    setNote('');
    const file = e.target.files?.[0];
    if (!file) { setImg(''); return; }
    try { setImg(await compressImage(file)); } catch { setImg(''); setNote(p.imgError); }
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!proof.trim() && !img) { setNote(p.needProof); return; }
    setBusy(true); setNote('');
    try {
      await sendProof(order.id, { proof, proofImg: img });
      track('add_payment_info', { currency: 'MXN', value: order.amount, payment_type: order.method });
      onChange();
    } catch { setNote(p.error); }
    setBusy(false);
  };
  const cancel = async () => { if (window.confirm(p.cancelConfirm)) { await cancelOrder(order.id).catch(() => {}); onChange(); } };

  return <article className={`pay-order is-${order.status}`} id={`orden-${order.id}`}>
    <header>
      <b>{plan?.[lang].name || order.plan} · {amount}</b>
      <span className="pay-status">{order.status === 'approved' ? p.st.approved : order.status === 'rejected' ? p.st.rejected : sent ? p.st.review : p.st.waiting}</span>
    </header>
    {order.status === 'rejected' && <p className="auth-msg is-error">{p.rejectedText}{order.note ? ` ${order.note}` : ''}</p>}
    {order.status === 'approved' && <p className="auth-msg is-ok">{p.approvedText}</p>}
    {order.status === 'pending' && <>
      {order.method === 'spei'
        ? <><p>{p.spei.steps}</p><dl className="pay-data">
          <Row label={p.amount} value={amount} copy={String(order.amount)} lang={lang} />
          <Row label="CLABE" value={fmtClabe(BANK.clabe)} copy={BANK.clabe.replace(/\D/g, '')} lang={lang} />
          <Row label={p.bank} value={BANK.bank} lang={lang} />
          <Row label={p.holder} value={BANK.holder} copy={BANK.holder} lang={lang} />
          <Row label={p.concept} value={order.ref} copy={order.ref} lang={lang} />
        </dl></>
        : <><p>{p.oxxo.steps}</p><dl className="pay-data">
          <Row label={p.amount} value={amount} lang={lang} />
          <Row label={p.card} value={fmtCard(BANK.card)} copy={BANK.card.replace(/\D/g, '')} lang={lang} />
          <Row label={p.bank} value={BANK.cardBank || BANK.bank} lang={lang} />
          <Row label={p.holder} value={BANK.holder} lang={lang} />
          <Row label={p.code} value={order.ref} copy={order.ref} lang={lang} />
        </dl></>}
      {sent
        ? <p className="pay-sent">{p.sentText}</p>
        : <form className="pay-proof" onSubmit={submit}>
          <label>{order.method === 'spei' ? p.proofSpei : p.proofOxxo}
            <input type="text" value={proof} maxLength={80} onChange={(e) => setProof(e.target.value)} autoComplete="off" /></label>
          <label>{p.photo}<input type="file" accept="image/*" onChange={pickFile} /></label>
          {img && <img className="pay-thumb" src={img} alt={p.photo} />}
          <div className="pay-actions">
            <button className="button button-primary" type="submit" disabled={busy}>{busy ? '…' : p.send}</button>
            <button className="link-plain" type="button" onClick={cancel}>{p.cancelOrder}</button>
          </div>
        </form>}
    </>}
    {note && <p className="auth-msg is-error" role="alert">{note}</p>}
  </article>;
}
