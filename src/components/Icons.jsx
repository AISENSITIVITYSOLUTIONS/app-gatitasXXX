export function PawMark({ className = '' }) {
  return <svg className={className} viewBox="0 0 42 42" aria-hidden="true">
    <path d="M21 22.1c-3.5 0-9.5 5.2-9.5 9.3 0 3.1 2.5 4.7 5.6 4.1 1.4-.3 2.6-.9 3.9-.9 1.3 0 2.6.6 4 .9 3.1.6 5.6-1 5.6-4.1 0-4.1-6.1-9.3-9.6-9.3Z" fill="currentColor"/>
    <ellipse cx="9.1" cy="17.7" rx="3.5" ry="4.7" transform="rotate(-24 9.1 17.7)" fill="currentColor"/>
    <ellipse cx="17.2" cy="11.3" rx="3.4" ry="4.6" transform="rotate(-8 17.2 11.3)" fill="currentColor"/>
    <ellipse cx="26.3" cy="11.4" rx="3.4" ry="4.6" transform="rotate(8 26.3 11.4)" fill="currentColor"/>
    <ellipse cx="34" cy="17.8" rx="3.5" ry="4.7" transform="rotate(24 34 17.8)" fill="currentColor"/>
  </svg>;
}

export function PlayIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.8c0-.8.9-1.3 1.6-.9l9.1 5.5a1.8 1.8 0 0 1 0 3.1l-9.1 5.5c-.7.4-1.6-.1-1.6-.9V5.8Z" fill="currentColor"/></svg>;
}

export function SparkIcon() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Zm6 12l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15Z" fill="currentColor"/></svg>;
}

export function ShareIcon() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>;
}

export function Brand({ className = '' }) {
  return <span className={`brand ${className}`}><span className="brand-symbol"><PawMark /></span><span>Gatit<span className="brand-at">@</span>s</span></span>;
}
