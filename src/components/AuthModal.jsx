import { useCallback, useEffect, useRef, useState } from 'react';
import { AUTH, authConfigured } from '../config/firebase.js';
import { errorKey, resetPassword, signIn, signInFacebook, signInGoogle, signUp, useAuth } from '../lib/auth.js';
import { activateInvite, resetInvite, showInviteBubble } from '../lib/invite.js';
import { legalPagesIn } from '../routes.js';
import { t } from '../i18n.js';
import { Brand } from './Icons.jsx';

// Ventana de registro / inicio de sesión. Se abre desde cualquier parte con openAuth().
// Con `reason` (quiso ver algo con candado) también enciende los botones de la barra.
let opener = null;
export function openAuth(mode = 'signup', reason = '') {
  if (reason) activateInvite();
  opener?.({ mode, reason });
}

export default function AuthHost({ lang }) {
  const [req, setReq] = useState(null);
  useEffect(() => { opener = setReq; return () => { opener = null; }; }, []);
  const { user } = useAuth();
  useEffect(() => { if (user && req) setReq(null); }, [user, req]);
  useEffect(() => { if (user) resetInvite(); }, [user]);
  const close = useCallback(() => { setReq(null); showInviteBubble(); }, []);
  if (!req) return null;
  return <AuthModal lang={lang} initial={req.mode} reason={req.reason} onClose={close} />;
}

function AuthModal({ lang, initial, reason, onClose }) {
  const ui = t(lang);
  const a = ui.auth;
  const [terms, privacy] = legalPagesIn(lang);
  const [mode, setMode] = useState(initial);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const first = useRef(null);
  const ready = authConfigured();

  useEffect(() => {
    first.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('modal-open'); };
  }, [onClose]);
  useEffect(() => { setMsg(null); }, [mode]);

  const run = async (fn) => {
    setBusy(true); setMsg(null);
    try { await fn(); } catch (error) { setMsg({ error: true, text: a.errors[errorKey(error)] }); } finally { setBusy(false); }
  };
  const submit = (e) => {
    e.preventDefault();
    if (mode === 'signup' && !adult) { setMsg({ error: true, text: a.mustAccept }); return; }
    if (mode === 'reset') return run(async () => { await resetPassword(email); setMsg({ error: false, text: a.resetSent }); });
    return run(() => (mode === 'signup' ? signUp(email, password) : signIn(email, password)));
  };
  const social = (fn) => () => {
    if (mode === 'signup' && !adult) { setMsg({ error: true, text: a.mustAccept }); return; }
    run(fn);
  };
  const title = mode === 'signup' ? a.signupTitle : mode === 'login' ? a.loginTitle : a.resetTitle;

  return <div className="auth-backdrop" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div className="auth-top"><Brand /><button type="button" className="login-close" aria-label={ui.close} onClick={onClose}>×</button></div>
      <h2 id="auth-title">{title}</h2>
      {reason && mode !== 'reset' && <p className="auth-reason">{reason}</p>}
      {!ready
        ? <p className="auth-msg">{a.soon}</p>
        : <form onSubmit={submit} noValidate>
          <label className="field"><span>{a.email}</span>
            <input ref={first} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          {mode !== 'reset' && <label className="field"><span>{a.password}</span>
            <input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required
              placeholder={mode === 'signup' ? a.passwordHint : ''} value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
          {mode === 'signup' && <label className="check">
            <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
            <span>{a.adult[0]}<a href={terms.path} target="_blank" rel="noopener">{a.adult[1]}</a>{a.adult[2]}<a href={privacy.path} target="_blank" rel="noopener">{a.adult[3]}</a>{a.adult[4]}</span>
          </label>}
          {msg && <p className={`auth-msg ${msg.error ? 'is-error' : 'is-ok'}`} role={msg.error ? 'alert' : 'status'}>{msg.text}</p>}
          <button type="submit" className="button button-primary auth-submit" disabled={busy}>
            {mode === 'signup' ? a.signupBtn : mode === 'login' ? a.loginBtn : a.resetBtn}
          </button>
          {mode !== 'reset' && (AUTH.google || AUTH.facebook) && <>
            <div className="auth-or"><span>{a.or}</span></div>
            {AUTH.google && <button type="button" className="button button-quiet auth-google" onClick={social(signInGoogle)} disabled={busy}>
              <GoogleMark /> {a.google}
            </button>}
            {AUTH.facebook && <button type="button" className="button button-quiet auth-google auth-facebook" onClick={social(signInFacebook)} disabled={busy}>
              <FacebookMark /> {a.facebook}
            </button>}
          </>}
        </form>}
      <div className="auth-switch">
        {mode === 'signup' && <p>{a.toLogin} <button type="button" onClick={() => setMode('login')}>{a.toLoginLink}</button></p>}
        {mode === 'login' && <>
          <p>{a.toSignup} <button type="button" onClick={() => setMode('signup')}>{a.toSignupLink}</button></p>
          {ready && <p><button type="button" onClick={() => setMode('reset')}>{a.forgot}</button></p>}
        </>}
        {mode === 'reset' && <p><button type="button" onClick={() => setMode('login')}>{a.back}</button></p>}
      </div>
    </div>
  </div>;
}

function GoogleMark() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12Z"/>
  </svg>;
}

function FacebookMark() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z"/>
  </svg>;
}
