import { useEffect, useRef, useState } from 'react';

const POLICY = 'strict-origin-when-cross-origin';
// Con ahorro de datos o conexión lenta se queda la miniatura ligera.
const saver = () => { const c = navigator.connection; return !!c && (c.saveData || /2g|3g/.test(c.effectiveType || '')); };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Imagen de un video. Carga primero la miniatura de 320x240 y, cuando se acerca a la pantalla,
// pone encima el cuadro original en HD: se ve nítida y solo se descarga lo que se mira.
// Con `show` pasa los cuadros en HD del video como avance (`every` ms cada uno).
// Con `first` se pide antes que las demás: es lo primero que se ve.
export default function VideoImage({ video, eager, first, show, every }) {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  const [sharp, setSharp] = useState(false);
  const [seen, setSeen] = useState(false);
  const [slides, setSlides] = useState([]);

  useEffect(() => {
    const el = box.current;
    if (saver()) return undefined;
    // En pantallas normales la de 320x240 ya sobra para los lugares chicos.
    const load = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      load.disconnect();
      if (el.clientWidth * devicePixelRatio > 330) setNear(true);
    }, { rootMargin: '300px' });
    const view = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    load.observe(el);
    view.observe(el);
    return () => { load.disconnect(); view.disconnect(); };
  }, []);

  const on = show && seen;
  useEffect(() => {
    if (!on || saver() || calm()) { setSlides([]); return undefined; }
    let alive = true, timer, n = 0;
    // El siguiente cuadro entra cuando ya terminó de cargar, nunca a medias.
    const next = () => {
      n = (n + 1) % video.frames.length;
      const src = video.frames[n];
      const img = new Image();
      const start = Date.now();
      img.referrerPolicy = POLICY;
      const then = (ok) => {
        if (!alive) return;
        timer = setTimeout(() => {
          if (ok && !document.hidden) setSlides((s) => [...s.filter((x) => x !== src).slice(-1), src]);
          next();
        }, Math.max(0, every - (Date.now() - start)));
      };
      img.onload = () => then(true);
      img.onerror = () => then(false);
      img.src = src;
    };
    next();
    return () => { alive = false; clearTimeout(timer); };
  }, [on, every, video.thumbBig]);

  return <span ref={box} className={`wall-pic ${on ? 'is-live' : ''}`}>
    <img src={video.thumb} alt="" decoding="async" loading={eager ? 'eager' : 'lazy'} referrerPolicy={POLICY} />
    {near && <img className={`is-hd ${sharp ? 'is-in' : ''}`} src={video.thumbBig} alt="" decoding="async" fetchPriority={first ? 'high' : 'auto'} referrerPolicy={POLICY} onLoad={() => setSharp(true)} />}
    {slides.map((src) => <img key={src} className="is-slide" src={src} alt="" referrerPolicy={POLICY} />)}
  </span>;
}
