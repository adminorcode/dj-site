import { useEffect, useRef } from "react";

/**
 * Custom cursor: a glowing cyan orb that leaves a curling "scorpion tail"
 * light trail behind it. Hovering an interactive element flares it acid-green.
 */
export function CustomCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!finePointer) return;

    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const mouse = { x: -100, y: -100 };
    const head = { x: -100, y: -100 };
    const trail: { x: number; y: number }[] = [];
    let hovering = false;
    let raf = 0;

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

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onOver = (e: MouseEvent) => {
      const el = e.target as Element | null;
      hovering = !!el?.closest(
        'a, button, [role="button"], input, textarea, select, label, [data-cursor]'
      );
    };

    resize();
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      head.x += (mouse.x - head.x) * 0.32;
      head.y += (mouse.y - head.y) * 0.32;

      trail.unshift({ x: head.x, y: head.y });
      if (trail.length > 22) trail.pop();

      // tail light trail
      for (let i = 1; i < trail.length; i++) {
        const p = trail[i];
        const k = 1 - i / trail.length;
        ctx.globalAlpha = 0.45 * k;
        ctx.fillStyle = i % 2 === 0 ? "#00e5ff" : "#0d7a7a";
        ctx.beginPath();
        ctx.arc(p.x, p.y, (hovering ? 4 : 3) * k + 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // head orb glow
      const hr = hovering ? 15 : 8;
      const grad = ctx.createRadialGradient(
        head.x,
        head.y,
        0,
        head.x,
        head.y,
        hr * 2.4
      );
      grad.addColorStop(0, hovering ? "rgba(170,255,0,0.9)" : "rgba(0,229,255,0.9)");
      grad.addColorStop(0.35, "rgba(0,229,255,0.28)");
      grad.addColorStop(1, "rgba(0,229,255,0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(head.x, head.y, hr * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // crisp core
      ctx.fillStyle = hovering ? "#aaff00" : "#e8f4f8";
      ctx.beginPath();
      ctx.arc(head.x, head.y, hovering ? 3.4 : 2.4, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 z-[9999] mix-blend-screen"
      aria-hidden="true"
    />
  );
}
