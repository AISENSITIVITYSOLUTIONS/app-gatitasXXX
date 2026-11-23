import { APPROVED_PROVIDERS } from '../config/providers.js';

// Monta el iframe del proveedor solo después de un clic explícito del usuario.
// El parámetro autoplay se añade aquí, tras validar la URL, porque responde a esa acción.
export default function InlinePlayer({ item, embedUrl }) {
  const provider = APPROVED_PROVIDERS[item.provider];
  const src = embedUrl + (embedUrl.includes('?') ? '&' : '?') + 'autoplay=1';
  return <iframe className="inline-player" src={src} title={item.title}
    referrerPolicy={provider.referrerPolicy || 'no-referrer'}
    sandbox={provider.sandbox || 'allow-scripts'} allow={provider.allow || 'fullscreen'} allowFullScreen />;
}
