import { useCallback, useEffect, useMemo, useState } from 'react';
import { t } from '../i18n.js';
import { signInGoogle, signOutUser, useAuth } from '../lib/auth.js';
import { isAdmin, loadList, removeSubscriber, summarize, toCsv } from '../lib/subscribe.js';
import { DEFAULT_RECIPIENTS, affiliateStatus, guideList, loadHits, loadMembers, loadVisits, memberStats, saveRecipients } from '../lib/admin.js';
import { SITE } from '../config/site.js';
import { isOwn, markInternal } from '../lib/analytics.js';
import { approveOrder, loadOrders, loadSubscriptions, rejectOrder, revokeSubscription, safeProofImg } from '../lib/premium.js';
import { PLANS, PLANS_ENABLED, accessState, paymentsOn } from '../config/plans.js';

const TABS = ['resumen', 'visitas', 'subs', 'users', ...(PLANS_ENABLED ? ['pagos'] : []), 'guides', 'aff'];
const PROJECT = 'gatitasxxx-18-76d1d';

// Panel de admin (app instalable en /panel/): suscriptores, usuarios, guías y afiliados.
// Solo entran las cuentas de ADMINS (lib/subscribe.js y firestore.rules).
export default function Panel({ page, lang }) {
  const p = t(lang).panel;
  const { ready, user } = useAuth();
  const admin = isAdmin(user);
  const [tab, setTab] = useState('resumen');
  const [data, setData] = useState(null);
  const [members, setMembers] = useState(null);
  const [error, setError] = useState(false);
  const [installEvt, setInstallEvt] = useState(null);
  const [visits, setVisits] = useState(null);
  const [hits, setHits] = useState(null);
  const [subs, setSubs] = useState(null);
  const [orders, setOrders] = useState(null);
  const [proofView, setProofView] = useState('');
  const [mailList, setMailList] = useState('');
  const [mailNote, setMailNote] = useState('');

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/panel/sw.js', { scope: '/panel/' }).catch(() => {});
    const onPrompt = (e) => { e.preventDefault(); setInstallEvt(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    const h = location.hash.slice(1);
    if (TABS.includes(h)) setTab(h);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);
  const go = (k) => { setTab(k); history.replaceState(null, '', `#${k}`); };

  const load = useCallback(() => {
    setError(false);
    // Sin las cuentas del equipo (OWN_EMAILS) en los conteos.
    loadList().then((d) => setData({ ...d, subscribers: d.subscribers.filter((r) => !isOwn(r.email)) })).catch(() => setError(true));
    loadMembers().then((list) => setMembers(list.filter((r) => !isOwn(r.email)))).catch(() => setMembers([]));
    if (PLANS_ENABLED) {
      loadSubscriptions().then(setSubs).catch(() => setSubs([]));
      loadOrders().then(setOrders).catch(() => setOrders([]));
    }
    loadHits().then((h) => setHits(h || { none: true })).catch(() => setHits({ none: true }));
    loadVisits().then((v) => { setVisits(v || { data: null }); setMailList((v?.recipients || DEFAULT_RECIPIENTS).join('\n')); }).catch(() => setVisits({ data: null }));
  }, []);
  useEffect(() => { if (admin) { markInternal(); load(); } }, [admin, load]);
  const m = useMemo(() => (data ? summarize(data.subscribers, data.unsubscribes) : null), [data]);
  const u = useMemo(() => (members ? memberStats(members) : null), [members]);
  const aff = useMemo(() => affiliateStatus(), []);
  const guides = useMemo(() => guideList(), []);
  const fmt = useMemo(() => new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-MX', { dateStyle: 'medium', timeStyle: 'short' }), [lang]);

  const download = () => {
    const url = URL.createObjectURL(new Blob(['﻿' + toCsv(data.subscribers)], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `suscriptores-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click(); URL.revokeObjectURL(url);
  };
  const remove = async (row) => {
    if (!window.confirm(p.removeConfirm(row.email))) return;
    await removeSubscriber(row.id).catch(() => {});
    load();
  };
  const saveMail = async (e) => {
    e.preventDefault(); setMailNote('');
    try { await saveRecipients(mailList.split(/[\s,;]+/)); setMailNote(p.v.saved); } catch { setMailNote(p.error); }
  };
  const kpis = (list) => <div className="panel-kpis">{list.map(([label, v]) => <div key={label} className="panel-kpi"><b>{v ?? '…'}</b><span>{label}</span></div>)}</div>;

  let body;
  if (!ready) body = <p>{p.loading}</p>;
  else if (!user) body = <p><button className="button button-primary" type="button" onClick={() => signInGoogle().catch(() => {})}>{p.login}</button></p>;
  else if (!admin) body = <p>{p.notAdmin(user.email)} <button className="link-plain" type="button" onClick={signOutUser}>{p.signOut}</button></p>;
  else if (error) body = <p className="auth-msg is-error">{p.error}</p>;
  else if (!m) body = <p>{p.loading}</p>;
  else {
    const sections = {
      resumen: <>
        {kpis([[p.v.yUsers, visits?.data?.yesterday?.users ?? '—'], [p.v.w, visits?.data?.week?.users ?? '—'], [p.total, m.total], [p.last7, m.last7], [p.users, u?.total], [p.usersNew7, u?.new7], [p.guidesCount, guides.items.length], [p.affActive, `${aff.active}/${aff.total}`]])}
        <Bars title={p.perDay} days={m.byDay} />
        <h2>{p.quick}</h2>
        <div className="panel-links">
          <a href="https://analytics.google.com/analytics/web/" target="_blank" rel="noopener noreferrer">{p.analytics} ↗</a>
          <a href={SITE.url + '/'} target="_blank" rel="noopener noreferrer">{p.site} ↗</a>
          <a href={`https://console.firebase.google.com/project/${PROJECT}/overview`} target="_blank" rel="noopener noreferrer">{p.console} ↗</a>
          <a href={`https://console.firebase.google.com/project/${PROJECT}/firestore`} target="_blank" rel="noopener noreferrer">Firestore ↗</a>
          <a href={`https://search.google.com/search-console?resource_id=${encodeURIComponent(SITE.url + '/')}`} target="_blank" rel="noopener noreferrer">{p.search} ↗</a>
        </div>
      </>,
      visitas: (() => {
        const g = visits?.data;
        const v = p.v;
        const o = v.own;
        return <>
          <h2>{o.title}</h2>
          <p className="panel-note">{o.note}</p>
          {!hits ? <p>{p.loading}</p> : hits.none || !hits.month.views ? <p className="panel-note">{o.none}</p> : <>
            {kpis([[o.hToday, hits.today.humans ?? '—'], [o.hYesterday, hits.yesterday.humans ?? '—'], [o.hWeek, hits.week.humans ?? '—'], [o.today, hits.today.sessions], [o.yesterday, hits.yesterday.sessions], [o.week, hits.week.sessions], [o.month, hits.month.sessions], [o.views7, hits.week.views]])}
            <Bars title={o.perDay} days={hits.series.map((d) => ({ day: d.day, subs: d.sessions }))} />
            <Table head={o.cols} rows={[...hits.series].reverse().slice(0, 14).map((d) => [d.day, d.humans ?? '—', d.humans === null ? '—' : Math.max(0, d.sessions - d.humans), d.sessions, d.views, d.gate])} />
            <div className="panel-split">
              <div><h2>{o.hSources}</h2>{hits.humanSources.length ? <Table rows={hits.humanSources} /> : <p className="panel-note">{o.hNone}</p>}</div>
              <div><h2>{o.sources}</h2><Table rows={hits.sources} /></div>
            </div>
            <div className="panel-split">
              <div><h2>{o.clicks}</h2>{hits.clicks.length ? <Table rows={hits.clicks} /> : <p className="panel-note">{o.hNone}</p>}</div>
              <div><h2>{o.clickSources}</h2>{hits.clickSources.length ? <Table rows={hits.clickSources} /> : <p className="panel-note">{o.hNone}</p>}</div>
            </div>
            <div className="panel-split">
              <div><h2>{o.pages}</h2><Table rows={hits.pages} /></div>
              <div><h2>{o.devices}</h2><Table rows={hits.devices} /></div>
            </div>
          </>}
          <h2>{o.gaTitle}</h2>
          {!visits ? <p>{p.loading}</p> : !g ? <p className="panel-note">{v.none}</p> : <>
            {kpis([[v.yUsers, g.yesterday.users], [v.yViews, g.yesterday.views], [v.w, g.week.users], [v.m, g.month.users]])}
            <p className="panel-note">{v.updated}: {fmt.format(new Date(g.updatedAt))}</p>
            <Bars title={v.perDay} days={g.days.map((d) => ({ day: d.date, subs: d.users }))} />
            <Table head={v.cols} rows={[...g.days].reverse().slice(0, 14).map((d) => [d.date, d.users, d.newUsers, d.sessions, d.views])} />
            <div className="panel-split">
              <div><h2>{v.sources}</h2><Table rows={g.sources} /></div>
              <div><h2>{v.devices}</h2><Table rows={g.devices || []} /></div>
            </div>
            <div className="panel-split">
              <div><h2>{v.pages}</h2><Table rows={g.pages} /></div>
              <div><h2>{v.countries}</h2><Table rows={g.countries} /></div>
            </div>
          </>}
          <h2>{v.mail}</h2>
          <form className="panel-mail" onSubmit={saveMail}>
            <textarea rows={4} value={mailList} onChange={(e) => setMailList(e.target.value)} aria-label={v.mail} />
            <p className="panel-note">{v.mailHint}</p>
            <button className="button button-primary" type="submit">{v.save}</button> {mailNote && <span className="panel-note">{mailNote}</span>}
          </form>
        </>;
      })(),
      subs: <>
        <div className="panel-actions">
          <button className="button button-primary" type="button" onClick={download} disabled={!m.total}>{p.csv}</button>
        </div>
        {kpis([[p.total, m.total], [p.unique, m.unique], [p.today, m.today], [p.last7, m.last7], [p.last30, m.last30], [p.bajas30, m.bajas30]])}
        <Bars title={p.perDay} days={m.byDay} />
        <div className="panel-split">
          <div><h2>{p.bySource}</h2><Table rows={m.bySource.map(([k, v]) => [k, v])} /></div>
          <div><h2>{p.byLang}</h2><Table rows={m.byLang.map(([k, v]) => [k.toUpperCase(), v])} /></div>
        </div>
        <h2>{p.recent}</h2>
        {data.subscribers.length ? <Table head={p.cols} rows={[...data.subscribers].sort((a, b) => b.createdAt - a.createdAt).slice(0, 200).map((r) =>
          [r.email, r.lang, r.source, fmt.format(r.createdAt), <button key="x" className="link-plain" type="button" onClick={() => remove(r)}>{p.remove}</button>])} /> : <p>{p.empty}</p>}
      </>,
      users: <>
        {kpis([[p.users, u?.total], [p.usersNew7, u?.new7], [p.usersNew30, u?.new30], [p.usersActive7, u?.active7], [p.usersGoogle, u?.google], [p.usersFacebook, u?.facebook]])}
        <p className="panel-note">{p.usersNote}</p>
        {members?.length ? <Table head={p.usersCols.slice(0, 4)} rows={[...members].sort((a, b) => b.createdAt - a.createdAt).map((r) =>
          [r.email, r.provider === 'google' ? 'Google' : r.provider === 'facebook' ? 'Facebook' : (lang === 'en' ? 'Email' : 'Correo'), fmt.format(r.createdAt), fmt.format(r.lastLogin)])} /> : <p>{members ? p.usersEmpty : p.loading}</p>}
      </>,
      pagos: (() => {
        const y = p.pay;
        const list = subs || [];
        const all = orders || [];
        const pending = all.filter((o) => o.status === 'pending');
        const done = all.filter((o) => o.status !== 'pending').slice(0, 50);
        const approved = all.filter((o) => o.status === 'approved');
        const name = (id) => PLANS.find((x) => x.id === id)?.[lang]?.name || id || '—';
        const act = (fn) => async () => { try { await fn(); } catch { window.alert(p.error); } load(); };
        const orderRow = (o, actions) => [o.createdAt ? fmt.format(o.createdAt) : '—', o.email, `${name(o.plan)} · $${o.amount}`, o.method.toUpperCase(), o.ref, o.proof || '—',
          safeProofImg(o.proofImg) ? <button key="v" className="link-plain" type="button" onClick={() => setProofView(o.proofImg)}>{y.see}</button> : '—',
          actions ? <span key="a" className="panel-row-actions">
            <button className="button button-primary" type="button" onClick={act(() => window.confirm(y.approveConfirm(o.email, o.amount, o.ref)) && approveOrder(o))}>{y.approve}</button>
            <button className="link-danger" type="button" onClick={act(() => { const note = window.prompt(y.rejectNote, ''); return note !== null && rejectOrder(o, note); })}>{y.reject}</button>
          </span> : <span key="s" className={o.status === 'approved' ? 'panel-ok' : 'panel-pending'}>{y.st[o.status]}</span>];
        return <>
          <p className={paymentsOn() ? 'panel-ok' : 'panel-pending'}>{paymentsOn() ? y.on : y.off}</p>
          {kpis([[y.pending, orders ? pending.length : null], [y.active, subs ? list.filter((r) => accessState(r).active).length : null], [y.total, orders ? approved.length : null], [y.revenue, orders ? approved.reduce((a, o) => a + (o.amount || 0), 0) : null]])}
          <h2>{y.ordersTitle}</h2>
          {!orders ? <p>{p.loading}</p> : pending.length
            ? <Table head={y.ocols} rows={[...pending].sort((a, b) => Boolean(b.sentAt) - Boolean(a.sentAt)).map((o) => orderRow(o, true))} />
            : <p>{y.noOrders}</p>}
          {proofView && <div className="panel-proof" role="dialog" onClick={() => setProofView('')}><img src={safeProofImg(proofView)} alt={y.see} /></div>}
          <h2>{y.subsTitle}</h2>
          {!subs ? <p>{p.loading}</p> : list.length ? <Table head={y.cols} rows={[...list].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).map((r) =>
            [r.email || r.id, name(r.plan), accessState(r).active ? y.st.approved : (r.status || '—'), r.activeUntil ? fmt.format(r.activeUntil) : '—', r.payments || 0,
              accessState(r).active ? <button key="r" className="link-danger" type="button" onClick={act(() => window.confirm(y.revokeConfirm(r.email)) && revokeSubscription(r.id))}>{y.revoke}</button> : ''])} /> : <p>{y.empty}</p>}
          {done.length > 0 && <><h2>{y.history}</h2><Table head={y.ocols} rows={done.map((o) => orderRow(o, false))} /></>}
        </>;
      })(),
      guides: <>
        {kpis([[p.guidesCount, guides.items.length], [p.guidesUpdated, guides.updated]])}
        <Table head={['ES', 'EN']} rows={guides.items.map((g) => [
          <a key="es" href={g.es.path} target="_blank" rel="noopener noreferrer">{g.es.title}</a>,
          <a key="en" href={g.en.path} target="_blank" rel="noopener noreferrer">{g.en.title}</a>])} wrap />
      </>,
      aff: <>
        {kpis([[p.affActive, `${aff.active}/${aff.total}`]])}
        <p className="panel-note">{p.affNote}</p>
        <Table head={p.affCols} rows={aff.rows.map((r) => [r.group, r.name, r.program,
          <span key="s" className={r.active ? 'panel-ok' : 'panel-pending'}>{r.active ? p.affOk : p.affPending}</span>])} />
      </>,
    };
    body = <>
      <nav className="panel-tabs" role="tablist">
        {TABS.map((k) => { const n = k === 'pagos' ? (orders || []).filter((o) => o.status === 'pending' && o.sentAt).length : 0;
          return <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => go(k)}>{p.tabs[k]}{n > 0 && <span className="panel-count">{n}</span>}</button>; })}
      </nav>
      <div className="panel-actions">
        <button className="button button-quiet" type="button" onClick={load}>{p.refresh}</button>
        {installEvt && <button className="button button-quiet" type="button" onClick={() => { installEvt.prompt(); setInstallEvt(null); }}>{p.install}</button>}
      </div>
      {sections[tab]}
      {!installEvt && <p className="panel-note">{p.installHint}</p>}
    </>;
  }
  return <main id="inicio" className="legal panel section-wrap" tabIndex={-1} lang={lang}>
    <span className="eyebrow">{user?.email || 'Admin'}{admin && <> · <button className="link-plain" type="button" onClick={signOutUser}>{p.signOut}</button></>}</span>
    <h1>{page.title}</h1>
    <article className="legal-body">{body}</article>
  </main>;
}

function Bars({ title, days }) {
  const max = Math.max(1, ...days.map((d) => d.subs));
  return <>
    <h2>{title}</h2>
    <div className="panel-bars" role="img" aria-label={title}>
      {days.map((d) => <div key={d.day} className="panel-bar" title={`${d.day}: ${d.subs}`}>
        <span style={{ height: `${(d.subs / max) * 100}%` }} /><small>{d.day.slice(8)}</small>
      </div>)}
    </div>
  </>;
}

function Table({ head, rows, wrap = false }) {
  return <div className="panel-scroll"><table className={`panel-table${wrap ? ' is-wrap' : ''}`}>
    {head && <thead><tr>{head.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>}
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table></div>;
}
