import { APPROVED_PROVIDERS } from '../config/providers.js';

export function getSafeEmbedUrl(rawUrl, providerId, providers = APPROVED_PROVIDERS) {
  if (typeof rawUrl !== 'string' || !rawUrl || typeof providerId !== 'string') return null;
  const provider = Object.hasOwn(providers, providerId) ? providers[providerId] : null;
  if (!provider || !Array.isArray(provider.allowedHosts)) return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) return null;
    if (!provider.allowedHosts.includes(url.hostname)) return null;
    const pattern = provider.embedPathPattern;
    if (typeof pattern !== 'string' || !pattern.startsWith('^') || !pattern.endsWith('$')) return null;
    if (!new RegExp(pattern).test(url.pathname)) return null;
    const allowedQueryParams = provider.allowedQueryParams || [];
    for (const [key, value] of url.searchParams) {
      if (!allowedQueryParams.includes(key)) return null;
      if (/^(autoplay|autostart)$/i.test(key) && !/^(0|false|no)$/i.test(value)) return null;
    }
    return url.toString();
  } catch { return null; }
}

export function getSafeThumbnailUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl || rawUrl.includes('\\')) return null;
  if (rawUrl.startsWith('/') && !rawUrl.startsWith('//')) return rawUrl;
  try {
    const url = new URL(rawUrl);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url.toString() : null;
  } catch { return null; }
}

export function isPublishedItem(item) {
  return Boolean(item && item.status === 'published' && typeof item.id === 'string' && item.id.trim()
    && typeof item.title === 'string' && item.title.trim() && getSafeEmbedUrl(item.embedUrl, item.provider));
}
