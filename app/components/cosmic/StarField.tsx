'use client';

import { useEffect, useRef } from 'react';

// Adapted from the demo 3 StarField, with bounded rendering and cleanup.
export function StarField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0, height = 0, frame = 0, last = 0;
    let stars: { x: number; y: number; depth: number; phase: number }[] = [];
    const mouse = { x: 0, y: 0 };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1 : 1.5);
      width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = width * dpr; canvas.height = height * dpr; context.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.min(innerWidth < 768 ? 70 : 220, Math.floor(width * height / 6000)) }, () => ({ x: Math.random() * width, y: Math.random() * height, depth: .3 + Math.random() * .7, phase: Math.random() * 6.28 }));
    };
    const draw = (time: number) => {
      if (document.hidden || reduced.matches) return;
      if (time - last > 40) {
        context.clearRect(0, 0, width, height);
        for (const star of stars) {
          context.globalAlpha = .35 + .4 * (1 + Math.sin(time / 1200 + star.phase)) / 2;
          context.fillStyle = '#e8f4f8'; context.beginPath();
          context.arc(star.x + mouse.x * star.depth * 14, star.y + mouse.y * star.depth * 10, star.depth * 1.3, 0, Math.PI * 2); context.fill();
        }
        context.globalAlpha = 1; last = time;
      }
      frame = requestAnimationFrame(draw);
    };
    const update = () => { cancelAnimationFrame(frame); context.clearRect(0, 0, width, height); if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw); };
    const move = (event: MouseEvent) => { mouse.x = event.clientX / innerWidth * 2 - 1; mouse.y = event.clientY / innerHeight * 2 - 1; };
    resize(); update(); window.addEventListener('resize', resize); window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('visibilitychange', update); reduced.addEventListener('change', update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', move); document.removeEventListener('visibilitychange', update); reduced.removeEventListener('change', update); };
  }, []);
  return <canvas className="starCanvas" ref={ref} aria-hidden="true" />;
}
