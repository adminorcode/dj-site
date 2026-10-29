import { useRef, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Constellation, ScorpionIcon } from "./brand";

type SectionBlockProps = {
  children: ReactNode;
  number: string;
  label: string;
  color: string;
  accent?: "cyan" | "acid";
  motif?: "scorpion" | "constellation";
};

/**
 * Opaque chapter block with its own scroll-driven visual plane. This keeps
 * the long page readable while preserving depth below the content.
 */
export function SectionBlock({
  children,
  number,
  label,
  color,
  accent = "cyan",
  motif = "scorpion",
}: SectionBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [-110, 110]);
  const rawRotate = useTransform(scrollYProgress, [0, 1], [-8, 10]);
  const reverseY = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const y = useSpring(rawY, { stiffness: 55, damping: 24 });
  const rotate = useSpring(rawRotate, { stiffness: 55, damping: 24 });
  const accentColor = accent === "acid" ? "#aaff00" : "#00e5ff";

  return (
    <div
      ref={ref}
      className="relative isolate overflow-hidden border-t border-white/5"
      style={{ backgroundColor: color }}
    >
      {/* A sharp illuminated seam makes every chapter boundary unmistakable. */}
      <div
        className="absolute inset-x-0 top-0 z-20 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentColor} 24%, ${accentColor} 76%, transparent)`,
          boxShadow: `0 0 22px ${accentColor}55`,
        }}
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-overlay absolute inset-0 opacity-[0.22]" />
        <motion.div
          style={{ y, rotate, color: accentColor }}
          className="absolute -right-[12rem] top-1/2 h-[45rem] w-[45rem] -translate-y-1/2 opacity-[0.055] will-change-transform md:-right-24"
        >
          {motif === "scorpion" ? (
            <ScorpionIcon className="h-full w-full" />
          ) : (
            <Constellation
              className="h-full w-full"
              color={accentColor}
              draw={false}
            />
          )}
        </motion.div>

        {/* Slow counter-moving orbital line adds a second parallax depth. */}
        <motion.div
          style={{ y: reverseY, borderColor: accentColor }}
          className="absolute -left-40 top-1/3 h-[32rem] w-[32rem] rounded-full border border-dashed opacity-[0.08]"
        />
      </div>

      {/* Compact chapter marker, separate from the section's main heading. */}
      <div className="pointer-events-none absolute left-5 top-8 z-20 hidden items-center gap-3 xl:flex">
        <span
          className="font-display text-sm font-black"
          style={{ color: accentColor }}
        >
          {number}
        </span>
        <span className="h-px w-10 bg-white/20" />
        <span className="font-mono text-[9px] uppercase tracking-[0.35em] text-star/35">
          {label}
        </span>
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}