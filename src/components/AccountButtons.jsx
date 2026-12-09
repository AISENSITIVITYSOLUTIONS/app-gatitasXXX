import { useEffect, useId, useRef, useState } from 'react';
import { ACCOUNT, loginTargets, signupTarget } from '../config/affiliates.js';
import { HOME } from '../routes.js';
import { t } from '../i18n.js';
import { UserIcon } from './Icons.jsx';

// «Iniciar sesión» y «Regístrate». GatitasXXX no tiene cuentas propias: el primero abre
// un menú con los sitios socios donde el visitante puede entrar a su cuenta, y el
// segundo lleva al registro gratuito de un socio con el enlace de afiliado.
export default function AccountButtons({ lang }) {
  const ui = t(lang);
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const trigger = useRef(null);
  const panelId = useId();
  const sites = loginTargets();
  const signup = signupTarget();
  const signupHref = signup.external ? signup.href : `${HOME[lang]}${signup.href}`;
  const external = signup.external ? { target: '_blank', rel: 'sponsored nofollow noopener' } : {};

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return <div className="account" ref={box}>
    <button ref={trigger} type="button" className="login-btn" aria-expanded={open} aria-controls={panelId}
      onClick={() => setOpen((v) => !v)}>
      <UserIcon /><span className="login-label">{ui.login}</span>
    </button>
    <a className="signup-btn" href={signupHref} {...external}
      title={signup.external ? ui.signupNote(ACCOUNT.signupNetwork) : undefined}>{ui.signup}</a>
    {open && <div className="login-panel" id={panelId} role="dialog" aria-label={ui.loginTitle}>
      <div className="login-head">
        <b>{ui.loginTitle}</b>
        <button type="button" className="login-close" aria-label={ui.close} onClick={() => setOpen(false)}>×</button>
      </div>
      <p>{sites.length ? ui.loginIntro : ui.loginEmpty}</p>
      {sites.length > 0 && <ul className="login-sites">
        {sites.map((s) => <li key={s.id}>
          <a href={s.href} target="_blank" rel="sponsored nofollow noopener">{s.name}<span aria-hidden="true">↗</span></a>
        </li>)}
      </ul>}
      <p className="login-foot">{ui.loginNoAccount} <a href={signupHref} {...external}>{ui.loginSignup} →</a></p>
    </div>}
  </div>;
}
