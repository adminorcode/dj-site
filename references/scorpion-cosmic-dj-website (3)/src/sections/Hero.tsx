import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MouseEvent as ReactMouseEvent } from "react";
import { SCORPION_LETTERS, ScorpionIcon } from "@/components/brand";

const letterVariants = {
  hidden: {
    y: "-1.1em",
    opacity: 0,
    rotateX: -65,
    filter: "blur(8px)",
  },
  show: (i: number) => ({
    y: 0,
    opacity: 1,
    rotateX: 0,
    filter: "blur(0px)",
    transition: {
      type: "spring" as const,
      stiffness: 340,
      damping: 22,
      delay: 0.28 + i * 0.06,
    },
  }),
};

const iconVariants = {
  hidden: { scale: 0, opacity: 0, rotate: -40 },
  show: {
    scale: 1,
    opacity: 1,
    rotate: 0,
    transition: {
      type: "spring" as const,
      stiffness: 240,
      damping: 14,
      delay: 0.28 + 2 * 0.06,
    },
  },
};

export function Hero({ active }: { active: boolean }) {
  // content (slowest) mouse parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const contentX = useTransform(sx, [-1, 1], [-14, 14]);
  const contentY = useTransform(sy, [-1, 1], [-10, 10]);

  const onMouseMove = (e: ReactMouseEvent) => {
    mx.set((e.clientX / window.innerWidth) * 2 - 1);
    my.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  return (
    <section
      id="top"
      onMouseMove={onMouseMove}
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-5"
    >
      {/* localized glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,229,255,0.14),transparent_65%)]" />
        <ScorpionIcon className="absolute left-1/2 top-1/2 h-[86vmin] w-[86vmin] -translate-x-1/2 -translate-y-1/2 text-electric opacity-[0.04]" />
      </div>

      <motion.div
        style={{ x: contentX, y: contentY }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        {/* eyebrow */}
        <motion.p
          className="mb-6 font-mono text-[11px] uppercase tracking-[0.5em] text-electric/80 md:text-xs"
          initial={{ opacity: 0 }}
          animate={active ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          Interstellar frequencies · Deep-space techno
        </motion.p>

        {/* logo */}
        <div className="relative">
          {/* shockwave on land */}
          <motion.span
            aria-hidden
            className="absolute left-1/2 top-1/2 h-[110%] w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-electric/50"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={active ? { scale: 1.5, opacity: 0 } : {}}
            transition={{ duration: 1, delay: 0.72, ease: "easeOut" }}
          />
          <motion.span
            aria-hidden
            className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric"
            initial={{ scale: 0, opacity: 1 }}
            animate={active ? { scale: 14, opacity: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.72, ease: "easeOut" }}
          />

          <h1
            className="flex items-baseline font-display font-black leading-none tracking-tight text-star"
            style={{ fontSize: "clamp(2.6rem, 9.5vw, 8rem)" }}
          >
            {SCORPION_LETTERS.map((part, i) =>
              part.type === "icon" ? (
                <motion.span
                  key={i}
                  variants={iconVariants}
                  initial="hidden"
                  animate={active ? "show" : "hidden"}
                  className="mx-[0.02em]"
                >
                  <ScorpionIcon className="h-[1.04em] w-[1.04em] translate-y-[0.04em] text-electric scorpion-glow" />
                </motion.span>
              ) : (
                <motion.span
                  key={i}
                  custom={i}
                  variants={letterVariants}
                  initial="hidden"
                  animate={active ? "show" : "hidden"}
                  className="text-glow"
                >
                  {part.ch}
                </motion.span>
              )
            )}
          </h1>
        </div>

        {/* tagline */}
        <motion.p
          className="mt-5 font-mono text-sm uppercase tracking-[0.55em] text-acid text-glow-acid md:text-lg"
          initial={{ opacity: 0, letterSpacing: "0.8em" }}
          animate={active ? { opacity: 1, letterSpacing: "0.55em" } : {}}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          The sting of sound
        </motion.p>

        {/* CTA */}
        <motion.div
          className="mt-10"
          initial={{ opacity: 0, y: 20 }}
          animate={active ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1.15 }}
        >
          <BookNowButton />
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <motion.a
        href="#about"
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-electric/70"
        initial={{ opacity: 0 }}
        animate={active ? { opacity: 1 } : {}}
        transition={{ delay: 1.6, duration: 0.8 }}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.4em]">
          Descend
        </span>
        <span className="relative h-8 w-px overflow-hidden bg-electric/20">
          <motion.span
            className="absolute left-0 top-0 h-3 w-px bg-electric"
            animate={{ y: [0, 28] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.a>

      {/* fade into the first solid block */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-[#04070b]" />
    </section>
  );
}

export function BookNowButton({ className = "" }: { className?: string }) {
  return (
    <a
      href="#contact"
      className={`group relative inline-flex items-center gap-3 overflow-hidden rounded-sm border border-electric/50 bg-electric/10 px-9 py-4 font-display text-sm font-bold uppercase tracking-[0.25em] text-electric transition-all hover:bg-electric/20 hover:text-star ${className}`}
    >
      {/* persistent glow pulse rings */}
      <span className="pointer-events-none absolute inset-0 rounded-sm border border-electric/40 ripple-ring" />
      <span className="pointer-events-none absolute inset-0 rounded-sm border border-acid/30 ripple-ring [animation-delay:0.6s]" />

      <ScorpionIcon className="h-4 w-4 text-electric group-hover:text-acid" />
      Book Now
      <span className="text-acid transition-transform group-hover:translate-x-1">
        →
      </span>

      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-electric/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
    </a>
  );
}
