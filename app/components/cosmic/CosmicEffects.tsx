'use client';

import { useEffect, useRef } from 'react';

// The shader is adapted from references/scorpion-cosmic-dj-website (3).
export function CosmicEffects() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = root.current;
    if (!mount) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let dispose: (() => void) | undefined;
    let cancelled = false;
    let generation = 0;
    async function start() {
      if (!mount || motion.matches) return;
      const current = ++generation;
      try {
        const [THREE, shader] = await Promise.all([import('three'), import('./shaders')]);
        if (cancelled || motion.matches || current !== generation) return;
        const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 0.75 : 1.5));
        mount.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const uniforms = { uTime: { value: 0 }, uResolution: { value: new THREE.Vector2() }, uMouse: { value: new THREE.Vector2() } };
        const geometry = new THREE.PlaneGeometry(2, 2);
        const fragmentShader = window.innerWidth < 768 ? shader.FRAG.replace('i < 5', 'i < 3') : shader.FRAG;
        const material = new THREE.ShaderMaterial({ vertexShader: shader.VERT, fragmentShader, uniforms });
        scene.add(new THREE.Mesh(geometry, material));
        let frame = 0;
        let last = 0;
        let lost = false;
        const resize = () => {
          const nextShader = window.innerWidth < 768 ? shader.FRAG.replace('i < 5', 'i < 3') : shader.FRAG;
          if (material.fragmentShader !== nextShader) { material.fragmentShader = nextShader; material.needsUpdate = true; }
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 0.75 : 1.5));
          renderer.setSize(mount.clientWidth, mount.clientHeight);
          const size = renderer.getDrawingBufferSize(new THREE.Vector2());
          uniforms.uResolution.value.copy(size);
        };
        const mouse = (event: MouseEvent) => uniforms.uMouse.value.set(event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1);
        const loop = (time: number) => {
          if (document.hidden || lost) return;
          if (time - last >= 33) { uniforms.uTime.value = time / 1000; renderer.render(scene, camera); last = time; }
          frame = requestAnimationFrame(loop);
        };
        const visibility = () => { cancelAnimationFrame(frame); if (!document.hidden && !lost) frame = requestAnimationFrame(loop); };
        const contextLost = (event: Event) => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); renderer.domElement.style.display = 'none'; };
        const contextRestored = () => { lost = false; renderer.domElement.style.display = ''; visibility(); };
        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', mouse, { passive: true });
        document.addEventListener('visibilitychange', visibility);
        renderer.domElement.addEventListener('webglcontextlost', contextLost);
        renderer.domElement.addEventListener('webglcontextrestored', contextRestored);
        visibility();
        dispose = () => {
          cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', mouse);
          document.removeEventListener('visibilitychange', visibility);
          renderer.domElement.removeEventListener('webglcontextlost', contextLost); renderer.domElement.removeEventListener('webglcontextrestored', contextRestored);
          geometry.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove();
        };
      } catch { /* CSS nebula remains visible when WebGL fails. */ }
    }
    const change = () => { generation++; dispose?.(); dispose = undefined; if (!motion.matches) void start(); };
    motion.addEventListener('change', change);
    void start();
    return () => { cancelled = true; generation++; motion.removeEventListener('change', change); dispose?.(); };
  }, []);
  return <div className="cosmicEffects" ref={root} aria-hidden="true" />;
}
