import { useEffect, useRef } from 'react';

/**
 * Escena 3D del generador: un nudo de metal dorado con reflejos reales,
 * anillos orbitales finos y polvo de luz. Three.js se carga bajo demanda,
 * se pausa fuera de pantalla y respeta "reducir movimiento".
 */
export default function VgcStage({ active = false }) {
  const hostRef = useRef(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let disposed = false;
    let cleanup = () => {};

    import('three').then((THREE) => {
      import('three/examples/jsm/environments/RoomEnvironment.js').then(({ RoomEnvironment }) => {
        if (disposed) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;

        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
        camera.position.set(0, 0, 9);

        const rig = new THREE.Group();
        scene.add(rig);

        // Pieza central: nudo de metal pulido
        const knotGeo = new THREE.TorusKnotGeometry(1.05, 0.34, 320, 48, 2, 3);
        const knotMat = new THREE.MeshPhysicalMaterial({
          color: 0xd9a067,
          metalness: 1,
          roughness: 0.18,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          envMapIntensity: 1.3,
        });
        const knot = new THREE.Mesh(knotGeo, knotMat);
        rig.add(knot);

        // Anillos orbitales finos
        const ringMat = new THREE.MeshStandardMaterial({ color: 0xf4c99a, metalness: 1, roughness: 0.25, envMapIntensity: 1.1 });
        const rings = [2.15, 2.6].map((r, i) => {
          const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 12, 220), ringMat);
          m.rotation.set(Math.PI / 2.3 + i * 0.35, i * 0.6, 0);
          rig.add(m);
          return m;
        });

        // Polvo de luz
        const N = 420;
        const pos = new Float32Array(N * 3);
        for (let i = 0; i < N; i += 1) {
          const r = 2.6 + Math.random() * 4.5;
          const t = Math.random() * Math.PI * 2;
          const p = Math.acos(2 * Math.random() - 1);
          pos[i * 3] = r * Math.sin(p) * Math.cos(t) * 1.8;
          pos[i * 3 + 1] = r * Math.cos(p) * 0.7;
          pos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t) - 2;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const dustMat = new THREE.PointsMaterial({
          color: 0xf4c99a, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending,
        });
        const dust = new THREE.Points(dustGeo, dustMat);
        scene.add(dust);

        // Luz cálida que recorre la pieza
        const key = new THREE.PointLight(0xffb070, 30, 20);
        scene.add(key);

        // Tamaño
        const resize = () => {
          const w = host.clientWidth || 1;
          const h = host.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          // Pieza a la derecha en escritorio, centrada en móvil
          const wide = w > 640;
          rig.position.set(wide ? 2.4 : 1.7, wide ? 0.3 : 0.45, 0);
          rig.scale.setScalar(wide ? 0.88 : 0.55);
          camera.updateProjectionMatrix();
        };
        const ro = new ResizeObserver(resize);
        ro.observe(host);
        resize();

        // Paralaje con el puntero
        const target = { x: 0, y: 0 };
        const onMove = (e) => {
          const r = host.getBoundingClientRect();
          target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
          target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        };
        window.addEventListener('pointermove', onMove, { passive: true });

        // Pausa fuera de pantalla
        let visible = true;
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
        io.observe(host);

        const clock = new THREE.Clock();
        let speed = 1;
        let raf = 0;
        const frame = () => {
          raf = requestAnimationFrame(frame);
          if (!visible) return;
          const dt = Math.min(clock.getDelta(), 0.05);
          const t = clock.elapsedTime;
          speed += ((activeRef.current ? 4 : 1) - speed) * 0.04;

          knot.rotation.x += dt * 0.18 * speed;
          knot.rotation.y += dt * 0.26 * speed;
          rings[0].rotation.z += dt * 0.12 * speed;
          rings[1].rotation.z -= dt * 0.09 * speed;
          dust.rotation.y += dt * 0.02 * speed;

          rig.rotation.y += (target.x * 0.35 - rig.rotation.y) * 0.05;
          rig.rotation.x += (target.y * 0.2 - rig.rotation.x) * 0.05;
          knot.position.y = Math.sin(t * 0.8) * 0.08;

          key.position.set(Math.cos(t * 0.5) * 4 + rig.position.x, Math.sin(t * 0.7) * 2, 3);
          knotMat.emissive.setHex(0x3a1a08);
          knotMat.emissiveIntensity = activeRef.current ? 0.6 + Math.sin(t * 4) * 0.3 : 0;

          renderer.render(scene, camera);
        };
        if (reduce) renderer.render(scene, camera);
        else frame();

        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('pointermove', onMove);
          ro.disconnect();
          io.disconnect();
          [knotGeo, dustGeo, ...rings.map((m) => m.geometry)].forEach((g) => g.dispose());
          [knotMat, ringMat, dustMat].forEach((m) => m.dispose());
          envTex.dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      });
    });

    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={hostRef} className="vgc-stage-canvas" aria-hidden="true" />;
}
