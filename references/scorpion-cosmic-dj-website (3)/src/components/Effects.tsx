import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { ScorpionIcon } from "./brand";

/* ----------------------------------------------------------------------------
 * Section tag — monospaced terminal label
 * -------------------------------------------------------------------------- */
export function SectionTag({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.35em] text-electric/80",
        className
      )}
    >
      <span className="h-px w-8 bg-electric/40" />
      <span>{children}</span>
      <span className="h-px w-8 bg-electric/40" />
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Glitch heading — chromatic-aberration reveal + occasional glitch frames
 * -------------------------------------------------------------------------- */
export function GlitchHeading({
  children,
  className = "",
  as: Comp = "h2",
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
}) {
  const text = typeof children === "string" ? children : undefined;
  return (
    <Comp
      className={cn(
        "relative inline-block font-display font-black uppercase leading-[0.95] tracking-tight",
        className
      )}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 text-electric"
        initial={{ x: 8, opacity: 0 }}
        whileInView={{ x: 0, opacity: 0.7 }}
        viewport={{ once: false, amount: 0.6 }}
        transition={{ duration: 0.55, delay: 0.18 }}
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 text-acid"
        initial={{ x: -8, opacity: 0 }}
        whileInView={{ x: 0, opacity: 0.7 }}
        viewport={{ once: false, amount: 0.6 }}
        transition={{ duration: 0.55, delay: 0.18 }}
      >
        {children}
      </motion.span>
      <motion.span
        className={cn("glitch relative text-star text-glow", text && "")}
        data-text={text}
        initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: false, amount: 0.6 }}
        transition={{ duration: 0.65 }}
      >
        {children}
      </motion.span>
    </Comp>
  );
}

/* ----------------------------------------------------------------------------
 * 3D tilt card with inner teal border glow
 * -------------------------------------------------------------------------- */
export function TiltCard({
  children,
  className = "",
  max = 9,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});

  const onMove = (e: ReactMouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setStyle({
      transform: `perspective(1000px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(0)`,
    });
  };
  const onLeave = () =>
    setStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg)",
    });

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ ...style, transition: "transform 0.16s ease-out" }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Loading screen — the scorpion announces your arrival
 * -------------------------------------------------------------------------- */
export function LoadingScreen() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const dur = 1900;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setPct(Math.floor(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-abyss"
      exit={{ opacity: 0, filter: "blur(8px)" }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
    >
      <div className="grid-overlay absolute inset-0 opacity-40" />
      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <ScorpionIcon className="h-28 w-28 text-electric scorpion-glow" />
        </motion.div>

        <motion.div
          className="mt-6 font-display text-2xl font-black tracking-[0.3em] text-star text-glow"
          initial={{ opacity: 0, letterSpacing: "0.6em" }}
          animate={{ opacity: 1, letterSpacing: "0.3em" }}
          transition={{ duration: 0.8 }}
        >
          SCORPION
        </motion.div>

        <div className="mt-8 h-px w-56 overflow-hidden bg-electric/15">
          <div
            className="h-full bg-gradient-to-r from-electric to-acid shadow-[0_0_12px_#00e5ff]"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.4em] text-electric/70">
          Entering the lair · {pct}%
        </div>
      </div>
    </motion.div>
  );
}
