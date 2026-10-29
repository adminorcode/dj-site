import { useEffect, useRef } from "react";

/**
 * Glowing cyan orb cursor with a segmented scorpion-tail light trail.
 * The trail segments follow with a delay, curving like a stinger.
 */
export default function CustomCursor() {
  const orbRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const orb = orbRef.current!;
    const trail = trailRef.current;
    const positions = trail.map(() => ({ x: 0, y: 0 }));
    let tx = 0;
    let ty = 0;
    let ox = 0;
    let oy = 0;
    let raf = 0;
    let hovered = false;

    function onMove(e: MouseEvent) {
      tx = e.clientX;
      ty = e.clientY;
      const el = e.target as HTMLElement;
      hovered = !!el.closest("a, button, [data-cursor]");
    }

    function loop() {
      ox += (tx - ox) * 0.35;
      oy += (ty - oy) * 0.35;
      orb.style.transform = `translate3d(${ox}px, ${oy}px, 0) translate(-50%, -50%) scale(${hovered ? 2.2 : 1})`;
      orb.style.opacity = hovered ? "0.85" : "1";

      positions.forEach((p, i) => {
        const prev = i === 0 ? { x: ox, y: oy } : positions[i - 1];
        const lag = 0.38;
        p.x += (prev.x - p.x) * lag;
        p.y += (prev.y - p.y) * lag;
        const el = trail[i];
        if (el) {
          const s = 1 - i / trail.length;
          el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${s})`;
          el.style.opacity = `${s * 0.55}`;
        }
      });
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={orbRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-4 w-4 rounded-full"
        style={{
          background: "radial-gradient(circle at 35% 35%, #e8f4f8, #00e5ff 55%, transparent 75%)",
          boxShadow: "0 0 12px 2px rgba(0,229,255,0.8), 0 0 30px 6px rgba(0,229,255,0.35)",
        }}
      />
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) trailRef.current[i] = el;
          }}
          className="pointer-events-none fixed left-0 top-0 z-[9998] rounded-full"
          style={{
            width: 10 - i * 0.9,
            height: 10 - i * 0.9,
            background: i % 2 === 0 ? "#aaff00" : "#00e5ff",
            boxShadow: `0 0 8px 1px ${i % 2 === 0 ? "rgba(170,255,0,0.7)" : "rgba(0,229,255,0.7)"}`,
          }}
        />
      ))}
    </>
  );
}
