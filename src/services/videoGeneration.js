import { getFirestore, collection, query, where, onSnapshot } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getApp } from 'firebase/app';

import { authEnabled } from './auth.js';

const db = authEnabled ? getFirestore() : null;

// Las llamadas a los proveedores de video pasan por Cloud Functions: las API keys nunca llegan al navegador
const callables = () => {
  const functions = getFunctions(getApp(), 'us-central1');
  return {
    generarVideo: httpsCallable(functions, 'generarVideo'),
    estadoVideo: httpsCallable(functions, 'estadoVideo'),
  };
};

const FINAL_STATES = ['SUCCEEDED', 'FAILED', 'CANCELED', 'TIMEOUT'];

// 'done' | 'error' | 'pending'
export const videoState = (status) => {
  if (status === 'SUCCEEDED') return 'done';
  if (FINAL_STATES.includes(status)) return 'error';
  return 'pending';
};

const toMillis = (t) => (t?.toMillis ? t.toMillis() : t ? new Date(t).getTime() : 0);
export const videoDate = (t) => (t?.toDate ? t.toDate() : t ? new Date(t) : null);

// Consulta el estado cada 15 s hasta que termine (máx. 2 h). Un solo sondeo por video.
const polling = new Set();
export const pollVideo = async (videoId, maxAttempts = 480) => {
  if (!videoId || polling.has(videoId)) return;
  polling.add(videoId);
  const { estadoVideo } = callables();
  try {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 15000));
      try {
        const { data } = await estadoVideo({ videoId });
        if (FINAL_STATES.includes(data.status)) return;
      } catch (error) {
        console.error('Poll error:', error);
      }
    }
  } finally {
    polling.delete(videoId);
  }
};

// Crear video: la función crea la tarea en el proveedor (MiniMax o Wan3.0) y devuelve el videoId
export const generateVideo = async (userId, startframeUrl, endframeUrl, prompt, quality, duration = 5, aspect = '9:16', provider = 'minimax') => {
  try {
    const { generarVideo } = callables();
    const { data } = await generarVideo({
      startframeUrl,
      endframeUrl,
      prompt,
      quality,
      duration: parseInt(duration, 10),
      aspect,
      provider,
    });

    pollVideo(data.videoId);

    return { success: true, videoId: data.videoId, status: data.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Escucha en vivo los videos del usuario (sin orderBy: no requiere índice compuesto)
export const watchUserVideos = (userId, onChange, onError) => {
  const q = query(collection(db, 'videos'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const videos = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      onChange(videos);
    },
    (error) => onError?.(error)
  );
};
