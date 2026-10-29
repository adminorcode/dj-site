import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  z: number; // depth 0..1 (closer = larger, more parallax)
  r: number;
  base: number;
  speed: number;
  phase: number;
  hue: number;
};

const COLORS = ["#00e5ff", "#aaff00", "#e8f4f8", "#e8f4f8"];

export function StarField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const stars: Star[] = [];
    const mouse = { x: 0, y: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      stars.length = 0;
      const count = Math.min(340, Math.floor((w * h) / 4000));
      for (let i = 0; i < count; i++) {
        const z = 0.25 + Math.random() * 0.75;
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: 0.4 + z * 1.5,
          base: 0.25 + Math.random() * 0.75,
          speed: 0.4 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          hue:
            Math.random() < 0.14
              ? Math.random() < 0.5
                ? 0
                : 1
              : Math.random() < 0.72
                ? 2
                : 3,
        });
      }
    };

    const onMouse = (e: MouseEvent) => {
      mouse.x = (e.clientX / w) * 2 - 1;
      mouse.y = (e.clientY / h) * 2 - 1;
    };
    const onResize = () => {
      resize();
      seed();
    };

    resize();
    seed();
    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("resize", onResize);

    let raf = 0;
    let t = 0;
    const loop = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      const px = mouse.x * 26;
      const py = mouse.y * 18;

      for (const s of stars) {
        const x = s.x + px * s.z;
        const y = s.y + py * s.z;
        if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;

        const tw = s.base * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = Math.max(0, Math.min(1, tw));
        ctx.fillStyle = COLORS[s.hue];
        ctx.beginPath();
        ctx.arc(x, y, s.r * (0.55 + 0.45 * s.z), 0, Math.PI * 2);
        ctx.fill();
      }

      // bright stars get a soft cross sparkle
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className={className} />;
}
