// Efectos visuales de gatitasXXX: aura de cursor, barra de progreso, revelado al
// desplazar, inclinación 3D con brillo, botones magnéticos, frases rotativas,
// cinta de texto, contadores, ruleta 3D de portadas y partículas en la portada.
// Todo respeta prefers-reduced-motion y se desactiva en pantallas táctiles cuando
// el efecto depende del puntero.
import { useEffect, useRef, useState } from 'react';
import { getSafeThumbnailUrl } from '../lib/video.js';

const canUseDOM = typeof window !== 'undefined';
export const prefersReducedMotion = () =>
  canUseDOM && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => canUseDOM && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

/* ---------- Aura que sigue al cursor + anillo que crece sobre elementos interactivos ---------- */
export function CursorAura() {
  const aura = useRef(null);
  const ring = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!finePointer() || prefersReducedMotion()) return;
    setOn(true);
    let x = innerWidth / 2, y = innerHeight / 2, ax = x, ay = y, rx = x, ry = y, raf;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      const hot = e.target.closest?.('a,button,[role="button"],.wheel-stage');
      ring.current?.classList.toggle('is-hot', !!hot);
    };
    const tick = () => {
      ax += (x - ax) * 0.08; ay += (y - ay) * 0.08;
      rx += (x - rx) * 0.22; ry += (y - ry) * 0.22;
      if (aura.current) aura.current.style.transform = `translate3d(${ax}px,${ay}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  if (!on) return null;
  return <>
    <div ref={aura} className="fx-aura" aria-hidden="true" />
    <div ref={ring} className="fx-ring" aria-hidden="true" />
  </>;
}

/* ---------- Barra de progreso de lectura ---------- */
export function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return <div className="fx-progress" aria-hidden="true"><span ref={bar} /></div>;
}

/* ---------- Revelado al desplazar, inclinación 3D y botones magnéticos (delegados) ---------- */
export function useGlobalEffects() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('fx-ready');
    const reduced = prefersReducedMotion();

    // Revelado: cualquier [data-reveal] y cada tarjeta del catálogo.
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    const scan = () => {
      document.querySelectorAll('[data-reveal]:not(.is-in),.vcard:not(.is-in)').forEach((el, i) => {
        if (el.dataset.fxObserved) return;
        el.dataset.fxObserved = '1';
        if (el.classList.contains('vcard')) el.style.setProperty('--fx-delay', `${(i % 10) * 45}ms`);
        if (reduced) el.classList.add('is-in'); else io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    if (reduced || !finePointer()) return () => { io.disconnect(); mo.disconnect(); };

    // Inclinación con brillo en tarjetas y botones magnéticos.
    let tilted = null, magnet = null;
    const onMove = (e) => {
      const frame = e.target.closest?.('.vcard:not(.is-playing) .vcard-frame, .reel-card');
      if (tilted && tilted !== frame) reset(tilted);
      tilted = frame;
      if (frame) {
        const r = frame.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        frame.style.setProperty('--rx', `${(0.5 - py) * 14}deg`);
        frame.style.setProperty('--ry', `${(px - 0.5) * 16}deg`);
        frame.style.setProperty('--gx', `${px * 100}%`);
        frame.style.setProperty('--gy', `${py * 100}%`);
        frame.classList.add('is-tilting');
      }
      const btn = e.target.closest?.('.button, .topbar-cta, .login-btn');
      if (magnet && magnet !== btn) magnet.style.translate = '';
      magnet = btn;
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      }
    };
    const reset = (el) => { el.classList.remove('is-tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };
    const onLeave = () => { if (tilted) reset(tilted); if (magnet) magnet.style.translate = ''; tilted = magnet = null; };
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      io.disconnect(); mo.disconnect();
      removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);
}

/* ---------- Frases rotativas con fundido y desenfoque ---------- */
export function RotatingTagline({ phrases, interval = 3200 }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => setI((n) => (n + 1) % phrases.length), interval);
    return () => clearInterval(id);
  }, [phrases.length, interval]);
  return <p className="fx-tagline" aria-live="off">
    {phrases.map((p, n) => <span key={p} className={n === i ? 'is-on' : ''} aria-hidden={n !== i}>{p}</span>)}
  </p>;
}

/* ---------- Cinta de texto infinita ---------- */
export function Marquee({ words, reverse = false }) {
  const row = words.map((w) => <span key={w}>{w}<i aria-hidden="true">✦</i></span>);
  return <div className={'fx-marquee' + (reverse ? ' is-reverse' : '')} role="presentation">
    <div className="fx-marquee-track">{row}<span aria-hidden="true" className="fx-marquee-copy">{row}</span></div>
  </div>;
}

/* ---------- Contador que sube al entrar en pantalla ---------- */
export function CountUp({ to, label, suffix = '' }) {
  const ref = useRef(null);
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    setValue(0);
    const el = ref.current;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - start) / dur);
        setValue(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <div className="fx-stat" ref={ref}>
    <b>{String(value).padStart(2, '0')}{suffix}</b><span>{label}</span>
  </div>;
}

/* ---------- Ruleta 3D de portadas: arrastra para girar, toca para reproducir ---------- */
export function CoverWheel({ items, onPlay }) {
  const stage = useRef(null);
  const ring = useRef(null);
  const state = useRef({ angle: 0, vel: 0, dragging: false, lastX: 0, moved: 0, idle: true, goal: null });
  const [front, setFront] = useState(0);
  const n = items.length;
  const step = 360 / Math.max(n, 1);

  useEffect(() => {
    if (!n) return;
    const s = state.current;
    const reduced = prefersReducedMotion();
    let raf;
    const tick = () => {
      if (!s.dragging) {
        if (s.idle && !reduced) { // giro lento en reposo
          s.goal = null;
          s.vel += (-0.06 - s.vel) * 0.02;
          s.angle += s.vel;
        } else {
          s.angle += s.vel;
          s.vel *= 0.92;
          // Al frenar, la portada más cercana queda de frente.
          if (Math.abs(s.vel) < 0.4) {
            const goal = s.goal ?? Math.round(s.angle / step) * step;
            s.angle += (goal - s.angle) * 0.14;
          }
        }
      }
      if (ring.current) ring.current.style.transform = `translateZ(calc(var(--wheel-r) * -1)) rotateY(${s.angle}deg)`;
      const idx = ((Math.round(-s.angle / step) % n) + n) % n;
      setFront((f) => (f === idx ? f : idx));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, step]);

  const down = (e) => {
    const s = state.current;
    s.dragging = true; s.idle = false; s.goal = null; s.lastX = e.clientX; s.moved = 0; s.vel = 0; s.pid = e.pointerId;
  };
  const move = (e) => {
    const s = state.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX; s.moved += Math.abs(dx);
    // Captura el puntero solo cuando ya es un arrastre, para no anular el clic en la portada.
    if (s.moved > 6 && !s.captured) { s.captured = true; try { stage.current.setPointerCapture(s.pid); } catch { /* opcional */ } }
    s.angle += dx * 0.35; s.vel = dx * 0.35;
  };
  const up = () => {
    const s = state.current;
    s.dragging = false; s.captured = false;
    setTimeout(() => { s.idle = true; }, 2500);
  };
  const nudge = (dir) => { const s = state.current; s.idle = false; s.vel = 0; s.goal = (Math.round((s.goal ?? s.angle) / step) - dir) * step; setTimeout(() => { s.idle = true; }, 2500); };

  if (!n) return null;
  return <div className="wheel">
    <div className="wheel-stage" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      style={{ '--wheel-n': n }} aria-roledescription="carrusel" aria-label="Ruleta de gatitos">
      <div className="wheel-ring" ref={ring}>
        {items.map((item, i) => {
          const src = getSafeThumbnailUrl(item.thumbnailUrl) || getSafeThumbnailUrl(item.thumbnailFallback);
          return <button key={item.id} type="button" className={'wheel-card' + (i === front ? ' is-front' : '')}
            style={{ transform: `rotateY(${i * step}deg) translateZ(var(--wheel-r))` }}
            tabIndex={i === front ? 0 : -1} aria-hidden={i !== front}
            aria-label={'Reproducir «' + item.title + '»'}
            onClick={() => { if (state.current.moved < 6) onPlay(item.id); }}>
            {src && <img src={src} alt="" loading="lazy" decoding="async" draggable="false" />}
            <span className="wheel-num">{String(i + 1).padStart(2, '0')}</span>
          </button>;
        })}
      </div>
    </div>
    <div className="wheel-caption">
      <button type="button" className="wheel-arrow" onClick={() => nudge(-1)} aria-label="Anterior">←</button>
      <div className="wheel-title" aria-live="polite">
        <span className="kicker">{items[front]?.category || 'Gatito'}</span>
        <strong>{items[front]?.title}</strong>
      </div>
      <button type="button" className="wheel-arrow" onClick={() => nudge(1)} aria-label="Siguiente">→</button>
    </div>
    <p className="wheel-hint">Arrastra para girar · toca la portada para verla</p>
  </div>;
}

/* ---------- Partículas doradas (bokeh y huellas) que reaccionan al puntero ---------- */
export function HeroParticles() {
  const canvas = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const c = canvas.current, ctx = c.getContext('2d');
    let w, h, dpr, raf, mx = -9999, my = -9999, visible = true;
    const parts = [];
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const count = w < 640 ? 26 : 54;
    for (let i = 0; i < count; i++) parts.push({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 0.25, vy: -0.1 - Math.random() * 0.35,
      a: 0.15 + Math.random() * 0.5, paw: Math.random() < 0.14, rot: Math.random() * Math.PI,
    });
    const paw = (p) => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.r * 1.6, p.r * 1.6);
      ctx.beginPath(); ctx.ellipse(0, 1.2, 1.6, 1.3, 0, 0, Math.PI * 2);
      for (const [tx, ty] of [[-1.7, -0.9], [-0.6, -1.9], [0.6, -1.9], [1.7, -0.9]]) { ctx.moveTo(tx + 0.55, ty); ctx.ellipse(tx, ty, 0.55, 0.7, 0, 0, Math.PI * 2); }
      ctx.fill(); ctx.restore();
    };
    const tick = () => {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        for (const p of parts) {
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 14000) { const f = (14000 - d2) / 14000; p.vx += (dx / 120) * f * 0.12; p.vy += (dy / 120) * f * 0.12; }
          p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy = p.vy * 0.985 - 0.004;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; p.vy = -0.1 - Math.random() * 0.35; }
          if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
          ctx.globalAlpha = p.a;
          if (p.paw) { ctx.fillStyle = '#e3a86f'; paw(p); }
          else {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
            g.addColorStop(0, 'rgba(244,201,154,1)'); g.addColorStop(1, 'rgba(244,201,154,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(c);
    addEventListener('resize', resize);
    addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); removeEventListener('pointermove', onMove); };
  }, []);
  return <canvas ref={canvas} className="fx-particles" aria-hidden="true" />;
}
