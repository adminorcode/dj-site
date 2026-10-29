import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number; // depth 0..1
  r: number;
  twinkle: number;
  phase: number;
  hue: "cyan" | "acid" | "white";
}

interface Nebula {
  x: number;
  y: number;
  r: number;
  hue: "teal" | "green";
  vx: number;
  vy: number;
  alpha: number;
}

/**
 * Fixed full-screen canvas. Renders:
 *  - drifting nebula gas clouds (slow, parallax to scroll)
 *  - twinkling star particles that react to mouse (parallax depth)
 *  - occasional shooting "stings"
 */
export default function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const scroll = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let w = 0;
    let h = 0;

    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    const stars: Star[] = [];
    const nebulas: Nebula[] = [];
    const stingers: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

    const hues = {
      cyan: "#00e5ff",
      acid: "#aaff00",
      white: "#e8f4f8",
      teal: "#0d7a7a",
    };

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * DPR;
      canvas.height = h * DPR;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function build() {
      stars.length = 0;
      const count = Math.min(260, Math.floor((w * h) / 5200));
      for (let i = 0; i < count; i++) {
        const roll = Math.random();
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          z: Math.random(),
          r: 0.4 + Math.random() * 1.6,
          twinkle: 0.6 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
          hue: roll > 0.82 ? "acid" : roll > 0.55 ? "cyan" : "white",
        });
      }

      nebulas.length = 0;
      const nCount = 7;
      for (let i = 0; i < nCount; i++) {
        const roll = Math.random();
        nebulas.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 180 + Math.random() * 380,
          hue: roll > 0.55 ? "teal" : "green",
          vx: (Math.random() - 0.5) * 0.06,
          vy: (Math.random() - 0.5) * 0.05,
          alpha: 0.05 + Math.random() * 0.1,
        });
      }
    }

    function drawNebula(n: Nebula) {
      const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      const c = n.hue === "teal" ? "0,122,122" : "0,229,255";
      grd.addColorStop(0, `rgba(${c},${n.alpha})`);
      grd.addColorStop(0.5, `rgba(${c},${n.alpha * 0.5})`);
      grd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    function loop(t: number) {
      // easing mouse
      mouse.current.x += (mouse.current.tx - mouse.current.x) * 0.06;
      mouse.current.y += (mouse.current.ty - mouse.current.y) * 0.06;
      const mx = mouse.current.x;
      const my = mouse.current.y;

      ctx.clearRect(0, 0, w, h);

      // nebula clouds (medium parallax)
      for (const n of nebulas) {
        const par = 0.5;
        const ox = (mx - w / 2) * 0.02 + scroll.current * 0.12;
        const oy = (my - h / 2) * 0.02 + Math.sin(scroll.current * 0.002 + n.y) * 20;
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -n.r) n.x = w + n.r;
        if (n.x > w + n.r) n.x = -n.r;
        if (n.y < -n.r) n.y = h + n.r;
        if (n.y > h + n.r) n.y = -n.r;
        drawNebula({ ...n, x: n.x + ox * par, y: n.y + oy * par });
      }

      // stars (fastest parallax, depth by z)
      for (const s of stars) {
        const par = s.z * 1.4 + 0.2; // depth factor
        const px = (s.x - mx * par * 0.25 - scroll.current * s.z * 0.35) % w;
        const py = (s.y - my * par * 0.2 - scroll.current * s.z * 0.15) % h;
        const x = px < 0 ? px + w : px;
        const y = py < 0 ? py + h : py;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.001 * s.twinkle + s.phase));
        ctx.globalAlpha = tw * (0.4 + s.z * 0.6);
        ctx.fillStyle = hues[s.hue];
        ctx.beginPath();
        ctx.arc(x, y, s.r * (0.5 + s.z), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // occasional stinger (shooting star)
      if (Math.random() < 0.004) {
        stingers.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.4,
          vx: -(3 + Math.random() * 5),
          vy: 2 + Math.random() * 3,
          life: 1,
        });
      }
      for (let i = stingers.length - 1; i >= 0; i--) {
        const st = stingers[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.02;
        if (st.life <= 0) {
          stingers.splice(i, 1);
          continue;
        }
        const grd = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 8, st.y - st.vy * 8);
        grd.addColorStop(0, `rgba(0,229,255,${st.life})`);
        grd.addColorStop(1, "rgba(0,229,255,0)");
        ctx.strokeStyle = grd;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
        ctx.stroke();
      }

      raf = requestAnimationFrame(loop);
    }

    function onMouse(e: MouseEvent) {
      mouse.current.tx = e.clientX;
      mouse.current.ty = e.clientY;
    }
    function onScroll() {
      scroll.current = window.scrollY;
    }

    resize();
    build();
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", () => {
      resize();
      build();
    });
    window.addEventListener("mousemove", onMouse);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}
