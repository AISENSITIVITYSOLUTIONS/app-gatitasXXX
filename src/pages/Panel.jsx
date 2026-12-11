import { useCallback, useEffect, useMemo, useState } from 'react';
import { t } from '../i18n.js';
import { signInGoogle, signOutUser, useAuth } from '../lib/auth.js';
import { isAdmin, loadList, removeSubscriber, summarize, toCsv } from '../lib/subscribe.js';

// Panel privado de suscriptores: solo las cuentas de ADMINS (lib/subscribe.js y firestore.rules).
export default function Panel({ page, lang }) {
  const p = t(lang).panel;
  const { ready, user } = useAuth();
  const admin = isAdmin(user);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    loadList().then(setData).catch(() => setError(true));
  }, []);
  useEffect(() => { if (admin) load(); }, [admin, load]);
  const m = useMemo(() => (data ? summarize(data.subscribers, data.unsubscribes) : null), [data]);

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

  let body;
  if (!ready) body = <p>{p.loading}</p>;
  else if (!user) body = <p><button className="button button-primary" type="button" onClick={() => signInGoogle().catch(() => {})}>{p.login}</button></p>;
  else if (!admin) body = <p>{p.notAdmin(user.email)} <button className="link-plain" type="button" onClick={signOutUser}>{p.signOut}</button></p>;
  else if (error) body = <p className="auth-msg is-error">{p.error}</p>;
  else if (!m) body = <p>{p.loading}</p>;
  else {
    const max = Math.max(1, ...m.byDay.map((d) => d.subs));
    const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-MX', { dateStyle: 'medium', timeStyle: 'short' });
    const recent = [...data.subscribers].sort((a, b) => b.createdAt - a.createdAt).slice(0, 100);
    body = <>
      <div className="panel-actions">
        <button className="button button-quiet" type="button" onClick={load}>{p.refresh}</button>
        <button className="button button-primary" type="button" onClick={download} disabled={!m.total}>{p.csv}</button>
      </div>
      <div className="panel-kpis">
        {[['total', m.total], ['unique', m.unique], ['today', m.today], ['last7', m.last7], ['last30', m.last30], ['bajas30', m.bajas30]].map(([k, v]) =>
          <div key={k} className="panel-kpi"><b>{v}</b><span>{p[k]}</span></div>)}
      </div>
      <h2>{p.perDay}</h2>
      <div className="panel-bars" role="img" aria-label={p.perDay}>
        {m.byDay.map((d) => <div key={d.day} className="panel-bar" title={`${d.day}: ${d.subs}`}>
          <span style={{ height: `${(d.subs / max) * 100}%` }} /><small>{d.day.slice(8)}</small>
        </div>)}
      </div>
      <div className="panel-split">
        <div><h2>{p.bySource}</h2><table className="panel-table"><tbody>{m.bySource.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table></div>
        <div><h2>{p.byLang}</h2><table className="panel-table"><tbody>{m.byLang.map(([k, v]) => <tr key={k}><td>{k.toUpperCase()}</td><td>{v}</td></tr>)}</tbody></table></div>
      </div>
      <h2>{p.recent}</h2>
      {recent.length ? <div className="panel-scroll"><table className="panel-table">
        <thead><tr>{p.cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
        <tbody>{recent.map((r) => <tr key={r.id}><td>{r.email}</td><td>{r.lang}</td><td>{r.source}</td><td>{fmt.format(r.createdAt)}</td>
          <td><button className="link-plain" type="button" onClick={() => remove(r)}>{p.remove}</button></td></tr>)}</tbody>
      </table></div> : <p>{p.empty}</p>}
    </>;
  }
  return <main id="inicio" className="legal panel section-wrap" tabIndex={-1} lang={lang}>
    <span className="eyebrow">{user?.email || 'Admin'}</span>
    <h1>{page.title}</h1>
    <article className="legal-body">{body}</article>
  </main>;
}
