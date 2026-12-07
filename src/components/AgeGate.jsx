import { useEffect, useRef } from 'react';
import { Brand } from './Icons.jsx';
import { saveAgeConfirmation } from '../lib/age.js';

// Puerta de edad: ocupa toda la pantalla y el resto del sitio no se monta hasta aceptar.
export default function AgeGate({ onConfirm }) {
  const enter = useRef(null);
  useEffect(() => { enter.current?.focus(); }, []);
  const accept = () => { saveAgeConfirmation(); onConfirm(); };
  return <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-title" aria-describedby="age-text">
    <div className="age-card">
      <Brand />
      <span className="age-mark" aria-hidden="true">18+</span>
      <h1 id="age-title">Solo para <em>adultos.</em></h1>
      <div id="age-text">
        <p>Este sitio contiene material sexualmente explícito, solo para personas mayores de edad.</p>
        <p>Al entrar confirmas que:</p>
        <ul>
          <li>tienes <b>18 años o más</b>, o la mayoría de edad que marque la ley de tu lugar si es mayor;</li>
          <li>ver material para adultos es legal donde te encuentras y no te ofende;</li>
          <li>no permitirás que menores de edad accedan a este sitio desde tu dispositivo;</li>
          <li>aceptas los <a href="/terminos/">Términos de uso</a> y el <a href="/privacidad/">Aviso de privacidad</a>.</li>
        </ul>
      </div>
      <div className="age-actions">
        <button ref={enter} type="button" className="button button-primary" onClick={accept}>Soy mayor de edad · Entrar</button>
        <a className="button button-quiet" href="https://www.google.com/" rel="noreferrer">Salir</a>
      </div>
      <p className="age-foot">
        ¿Hay menores en tu casa? Activa un control parental; este sitio está etiquetado
        con <a href="https://www.rtalabel.org/" target="_blank" rel="noopener noreferrer">RTA</a> para que se bloquee automáticamente.
      </p>
    </div>
  </div>;
}
