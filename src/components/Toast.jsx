import { useEffect } from 'react';

// Aviso flotante breve. Se cierra solo a los 7 s o con el botón.
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 7000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);
  return <div className="toast" role="status" aria-live="polite">
    <p>{toast.message}</p>
    {toast.detail && <code className="toast-detail">{toast.detail}</code>}
    {toast.actions?.length > 0 && <div className="toast-actions">
      {toast.actions.map((action) => action.onClick
        ? <button key={action.label} type="button" className="toast-action-btn" onClick={action.onClick}>{action.label}</button>
        : <a key={action.label} href={action.href} target="_blank" rel="noopener noreferrer">{action.label} <span aria-hidden="true">↗</span></a>
      )}
    </div>}
    <button type="button" className="toast-close" onClick={onClose} aria-label="Cerrar aviso">×</button>
  </div>;
}
