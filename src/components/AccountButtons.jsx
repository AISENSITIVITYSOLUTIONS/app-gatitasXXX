import { useEffect, useId, useRef, useState } from 'react';
import { deleteAccount, errorKey, signOutUser, useAuth } from '../lib/auth.js';
import { t } from '../i18n.js';
import { UserIcon } from './Icons.jsx';
import { openAuth } from './AuthModal.jsx';
import { plansPath } from '../routes.js';
import { hideInviteBubble, useInvite } from '../lib/invite.js';
import { usePremium } from '../lib/premium.js';

// «Iniciar sesión» y «Regístrate» abren la ventana de cuentas de GatitasXXX.
// Se encienden cuando alguien sin cuenta quiere ver contenido con candado (lib/invite.js).
// Con la sesión iniciada se ve «Mi cuenta» con cerrar sesión y eliminar la cuenta.
export default function AccountButtons({ lang }) {
  const ui = t(lang);
  const a = ui.auth;
  const { user } = useAuth();
  const { access } = usePremium();
  const invite = useInvite();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState('');
  const box = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) { setConfirm(false); setNote(''); return; }
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  useEffect(() => {
    if (!invite.bubble) return;
    const id = setTimeout(hideInviteBubble, 12000);
    return () => clearTimeout(id);
  }, [invite.bubble]);

  if (!user) return <div className={`account ${invite.active ? 'is-inviting' : invite.hint ? 'is-hinting' : ''}`}>
    <button type="button" className="login-btn" aria-label={ui.login} onClick={() => openAuth('login')}>
      <UserIcon /><span className="login-label">{ui.login}</span>
    </button>
    <button type="button" className="signup-btn" onClick={() => openAuth('signup')}>{ui.signup}</button>
    {invite.bubble && <div className="invite-bubble" role="status">
      <button type="button" className="invite-go" onClick={() => openAuth('signup', a.videosReason)}>{a.videosReason}</button>
      <button type="button" className="invite-x" aria-label={ui.close} onClick={hideInviteBubble}>×</button>
    </div>}
  </div>;

  const remove = async () => {
    try { await deleteAccount(); setOpen(false); } catch (error) { setNote(a.errors[errorKey(error)]); }
  };
  return <div className="account" ref={box}>
    <button type="button" className="login-btn is-in" aria-label={a.account} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
      <UserIcon /><span className="login-label">{a.account}</span>
      {access.active && <span className="premium-badge">{ui.plans.badge}</span>}
    </button>
    {open && <div className="login-panel" id={panelId} role="dialog" aria-label={a.account}>
      <div className="login-head"><b>{a.account}</b>
        <button type="button" className="login-close" aria-label={ui.close} onClick={() => setOpen(false)}>×</button></div>
      <p className="account-email">{user.email || user.name}</p>
      {plansPath(lang) && <p><a className="link-plain" href={plansPath(lang)}>{ui.plans.eyebrow} →</a></p>}
      <div className="account-actions">
        <button type="button" className="button button-quiet" onClick={() => { signOutUser(); setOpen(false); }}>{a.signOut}</button>
        {!confirm
          ? <button type="button" className="link-danger" onClick={() => setConfirm(true)}>{a.del}</button>
          : <div className="danger-box"><p>{a.delConfirm}</p>
            <div><button type="button" className="link-danger" onClick={remove}>{a.delYes}</button>
              <button type="button" className="link-plain" onClick={() => setConfirm(false)}>{a.delNo}</button></div></div>}
        {note && <p className="auth-msg is-error" role="alert">{note}</p>}
      </div>
    </div>}
  </div>;
}
