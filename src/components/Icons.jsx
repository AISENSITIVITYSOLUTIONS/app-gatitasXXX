export function SparkIcon() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Zm6 12l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15Z" fill="currentColor"/></svg>;
}

export function Brand({ className = '' }) {
  return <span className={`brand ${className}`}>
    <span className="brand-badge" aria-hidden="true">18+</span>
    <span>Gatitas<span className="brand-x">XXX</span></span>
  </span>;
}

export function UserIcon() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M4.8 19.5c1.2-3.4 4-5.2 7.2-5.2s6 1.8 7.2 5.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
}

export function RtaBadge({ title = 'Sitio etiquetado RTA: los controles parentales pueden bloquearlo' }) {
  return <a className="rta-badge" href="https://www.rtalabel.org/" target="_blank" rel="noopener noreferrer"
    title={title}>
    <b>RTA</b><span>Restricted<br/>To Adults</span>
  </a>;
}

// Enlace de socio que pide TubeProfit (Domains › Get bonus) en la portada. No cambies el
// texto ni la dirección: TubeProfit los comprueba tal cual.
export function PartnerLink() {
  return <span className="partner-link"><a href="http://www.tubeprofit.com">Porn Movies</a></span>;
}

export function MegaphoneIcon() {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10v4h3l9 4.5v-13L7 10H4Z" /><path d="M7.5 14.3 9 19.5h2.6l-1.2-3.7M19 9.5a3.6 3.6 0 0 1 0 5" /></svg>;
}
