import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

initializeApp();
const db = getFirestore();

// Las API keys viven en Secret Manager; el workspace de Wan y su región en functions/.env
const WAN_API_KEY = defineSecret('WAN_API_KEY');
const MINIMAX_API_KEY = defineSecret('MINIMAX_API_KEY');
const WAN_WORKSPACE_ID = defineString('WAN_WORKSPACE_ID');
const WAN_REGION = defineString('WAN_REGION', { default: 'ap-southeast-1' });

const TIMEOUT_MS = 30000;
const ASPECTS = ['9:16', '16:9', '1:1'];
const FINAL_STATES = ['SUCCEEDED', 'FAILED', 'CANCELED', 'TIMEOUT'];
const DEFAULT_PROVIDER = 'minimax';

const timedFetch = (url, apiKey, init = {}) =>
  fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${apiKey}`, ...(init.headers || {}) },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

// ── Wan3.0 (Alibaba Model Studio) ─────────────────────────────────────────
const WAN_MODEL = 'wan3.0-video-prime';
const WAN_QUALITIES = { basica: '480P', media: '720P', premium: '1080P' };
const wanUrl = (path) =>
  `https://${WAN_WORKSPACE_ID.value()}.${WAN_REGION.value()}.maas.aliyuncs.com/api/v1${path}`;

const wan = {
  label: 'Wan3.0',
  async create({ startframeUrl, endframeUrl, prompt, quality, seconds, ratio }) {
    const res = await timedFetch(wanUrl('/services/aigc/video-generation/video-synthesis'), WAN_API_KEY.value(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-DashScope-Async': 'enable' },
      body: JSON.stringify({
        model: WAN_MODEL,
        input: {
          prompt,
          media: [
            { type: 'first_frame', url: startframeUrl },
            { type: 'last_frame', url: endframeUrl },
          ],
        },
        parameters: {
          resolution: WAN_QUALITIES[quality] || WAN_QUALITIES.media,
          ratio,
          duration: seconds,
          prompt_extend: true,
        },
      }),
    });
    const body = await res.json().catch(() => ({}));
    const taskId = body.output?.task_id;
    if (!res.ok || !taskId) throw new Error(body.message || `Wan3.0 respondió ${res.status}`);
    return { taskId, seconds };
  },
  async status(taskId) {
    const res = await timedFetch(wanUrl(`/tasks/${taskId}`), WAN_API_KEY.value());
    const body = await res.json().catch(() => ({}));
    const out = body.output || {};
    const raw = out.task_status || 'UNKNOWN';
    if (raw === 'SUCCEEDED') return { status: 'SUCCEEDED', videoUrl: out.video_url || null };
    if (['FAILED', 'CANCELED', 'UNKNOWN'].includes(raw)) {
      return { status: raw === 'CANCELED' ? 'CANCELED' : 'FAILED', error: out.message || out.code || raw };
    }
    return { status: raw === 'RUNNING' ? 'RUNNING' : 'PENDING' };
  },
};

// ── MiniMax (Hailuo H3) ───────────────────────────────────────────────────
// Docs: https://platform.minimax.io/docs/guides/video-generation
const MINIMAX_BASE = 'https://api.minimax.io/v2';
const MINIMAX_MODEL = 'MiniMax-H3';
const MINIMAX_QUALITIES = { basica: '768P', media: '768P', premium: '2K' };

const minimaxError = (body, status) =>
  body?.base_resp?.status_msg || body?.error?.message || body?.message || `MiniMax respondió ${status}`;

const minimax = {
  label: 'MiniMax',
  async create({ startframeUrl, endframeUrl, prompt, quality, seconds }) {
    // MiniMax-H3 acepta 4–15 s; la proporción sigue al fotograma inicial
    const duration = Math.min(15, Math.max(4, seconds));
    const res = await timedFetch(`${MINIMAX_BASE}/video_generation`, MINIMAX_API_KEY.value(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MINIMAX_MODEL,
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: startframeUrl }, role: 'first_frame' },
          { type: 'image_url', image_url: { url: endframeUrl }, role: 'last_frame' },
        ],
        duration,
        resolution: MINIMAX_QUALITIES[quality] || MINIMAX_QUALITIES.media,
      }),
    });
    const body = await res.json().catch(() => ({}));
    const code = body?.base_resp?.status_code;
    if (!res.ok || !body.task_id || (code !== undefined && code !== 0)) {
      throw new Error(minimaxError(body, res.status));
    }
    return { taskId: String(body.task_id), seconds: duration };
  },
  async status(taskId) {
    const res = await timedFetch(`${MINIMAX_BASE}/query/video_generation/${taskId}`, MINIMAX_API_KEY.value());
    const body = await res.json().catch(() => ({}));
    const task = body.task || {};
    const raw = String(task.status || '').toLowerCase();
    if (raw === 'succeeded') return { status: 'SUCCEEDED', videoUrl: task.content?.url || null };
    if (raw === 'failed') {
      const err = task.error;
      return { status: 'FAILED', error: (typeof err === 'string' ? err : err?.message) || minimaxError(body, res.status) };
    }
    if (raw === 'cancelled' || raw === 'canceled') return { status: 'CANCELED', error: 'Cancelado' };
    return { status: raw === 'queued' || !raw ? 'PENDING' : 'RUNNING' };
  },
};

const PROVIDERS = { wan, minimax };

// Crea la tarea en el proveedor elegido y registra el video en Firestore
export const generarVideo = onCall(
  { secrets: [WAN_API_KEY, MINIMAX_API_KEY], maxInstances: 5 },
  async (request) => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Inicia sesión para generar videos.');

    const {
      startframeUrl, endframeUrl, prompt, quality = 'media', duration = 5, aspect = '9:16',
      provider = DEFAULT_PROVIDER,
    } = request.data || {};
    if (!startframeUrl || !endframeUrl || !prompt?.trim()) {
      throw new HttpsError('invalid-argument', 'Faltan imágenes o el prompt.');
    }
    const api = PROVIDERS[provider];
    if (!api) throw new HttpsError('invalid-argument', 'Proveedor no válido.');

    const seconds = Number(duration);
    if (!Number.isInteger(seconds) || seconds < 2 || seconds > 30) {
      throw new HttpsError('invalid-argument', 'La duración debe ser de 2 a 30 segundos.');
    }
    const ratio = ASPECTS.includes(aspect) ? aspect : '9:16';

    let created;
    try {
      created = await api.create({ startframeUrl, endframeUrl, prompt, quality, seconds, ratio });
    } catch (err) {
      const msg = err?.name === 'TimeoutError' || err?.name === 'TypeError'
        ? `No se pudo conectar con ${api.label}. Intenta de nuevo.`
        : err.message;
      console.error(`[${provider}] create`, err);
      throw new HttpsError('internal', msg);
    }

    const ref = await db.collection('videos').add({
      userId: request.auth.uid,
      provider,
      taskId: created.taskId,
      status: 'PENDING',
      prompt,
      quality,
      duration: created.seconds,
      aspect: ratio,
      startframeUrl,
      endframeUrl,
      videoUrl: null,
      error: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { videoId: ref.id, status: 'PENDING' };
  }
);

// Consulta el estado de una tarea en su proveedor y actualiza Firestore
export const estadoVideo = onCall(
  { secrets: [WAN_API_KEY, MINIMAX_API_KEY], maxInstances: 10 },
  async (request) => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Inicia sesión.');

    const { videoId } = request.data || {};
    if (!videoId) throw new HttpsError('invalid-argument', 'Falta videoId.');

    const ref = db.collection('videos').doc(videoId);
    const snap = await ref.get();
    if (!snap.exists || snap.data().userId !== request.auth.uid) {
      throw new HttpsError('not-found', 'Video no encontrado.');
    }

    const data = snap.data();
    if (FINAL_STATES.includes(data.status)) {
      return { status: data.status, videoUrl: data.videoUrl, error: data.error };
    }

    // Videos creados antes de MiniMax no tienen 'provider': eran de Wan
    const api = PROVIDERS[data.provider || 'wan'];
    let result;
    try {
      result = await api.status(data.taskId);
    } catch (err) {
      console.error(`[${data.provider || 'wan'}] status`, err);
      return { status: data.status, videoUrl: null, error: null };
    }

    const update = { status: result.status, updatedAt: FieldValue.serverTimestamp() };
    if (result.videoUrl) update.videoUrl = result.videoUrl;
    if (result.error) update.error = result.error;
    await ref.update(update);

    return { status: result.status, videoUrl: result.videoUrl || null, error: result.error || null };
  }
);
