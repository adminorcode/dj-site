import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/utils/cn";
import { Constellation, ScorpionIcon } from "./brand";

type Variant = "void" | "panel" | "abyss" | "graphite";

const VARIANTS: Record<Variant, { solid: string; bg: string }> = {
  void: {
    solid: "#05090e",
    bg: "linear-gradient(180deg, #05090e 0%, #04070b 100%)",
  },
  panel: {
    solid: "#0b1a24",
    bg: "linear-gradient(180deg, #0b1a24 0%, #081520 100%)",
  },
  abyss: {
    solid: "#03070a",
    bg: "linear-gradient(180deg, #03070a 0%, #020508 100%)",
  },
  graphite: {
    solid: "#09140f",
    bg: "linear-gradient(180deg, #09140f 0%, #071009 100%)",
  },
};

/**
 * A clearly-defined solid section block with layered scroll parallax:
 *  - crisp accent seams top & bottom
 *  - a constellation "medallion" marking the section boundary
 *  - big section-number watermark, scorpion watermark, constellation and glow
 *    orbs, all drifting at different speeds as you scroll.
 */
export function SectionBlock({
  id,
  number,
  variant = "void",
  accent = "#00e5ff",
  flip = false,
  children,
}: {
  id: string;
  number: string;
  variant?: Variant;
  accent?: string;
  flip?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const yNum = useTransform(scrollYProgress, [0, 1], [110, -110]);
  const yScorp = useTransform(scrollYProgress, [0, 1], [170, -170]);
  const yCons = useTransform(scrollYProgress, [0, 1], [-150, 150]);
  const yOrbA = useTransform(scrollYProgress, [0, 1], [220, -220]);
  const yOrbB = useTransform(scrollYProgress, [0, 1], [-190, 190]);
  const rot = useTransform(scrollYProgress, [0, 1], [-9, 9]);

  const v = VARIANTS[variant];

  return (
    <section
      id={id}
      ref={ref}
      className="section-anchor relative"
      style={{ background: v.bg }}
    >
      {/* clipped decorative layer — watermarks & orbs can bleed freely */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* interior accent tint */}
        <div
          className="absolute inset-x-0 top-0 h-80"
          style={{
            background: `radial-gradient(60% 100% at 50% 0%, ${accent}1c, transparent 70%)`,
          }}
        />
        {/* star dust + grid texture */}
        <div className="star-dust absolute inset-0 opacity-40" />
        <div className="grid-overlay absolute inset-0 opacity-40" />

        {/* big section number watermark (parallax) */}
        <motion.div
          style={{ y: yNum }}
          className={cn(
            "absolute top-8 select-none font-display font-black leading-none",
            flip ? "left-0" : "right-0"
          )}
        >
          <span
            className="block text-[clamp(6rem,20vw,16rem)]"
            style={{
              color: `${accent}0f`,
              WebkitTextStroke: `1.5px ${accent}3d`,
            }}
          >
            {number}
          </span>
        </motion.div>

        {/* scorpion watermark (parallax + slow rotation) */}
        <motion.div
          style={{ y: yScorp, rotate: rot }}
          className={cn(
            "absolute bottom-0 text-electric opacity-[0.05]",
            flip ? "right-[-8%]" : "left-[-8%]"
          )}
        >
          <ScorpionIcon className="h-[46vw] w-[46vw] max-h-[520px] max-w-[520px]" />
        </motion.div>

        {/* constellation watermark (parallax) */}
        <motion.div
          style={{ y: yCons }}
          className={cn(
            "absolute top-[22%] opacity-25",
            flip ? "left-[6%]" : "right-[6%]"
          )}
        >
          <Constellation
            className="h-44 w-44 md:h-56 md:w-56"
            color={accent}
            draw={false}
          />
        </motion.div>

        {/* glow orbs (parallax) */}
        <motion.div
          style={{ y: yOrbA, background: `${accent}14` }}
          className={cn(
            "absolute h-80 w-80 rounded-full blur-3xl",
            flip ? "right-[8%] top-[12%]" : "left-[8%] top-[12%]"
          )}
        />
        <motion.div
          style={{ y: yOrbB, background: `${accent}0d` }}
          className={cn(
            "absolute h-64 w-64 rounded-full blur-3xl",
            flip ? "left-[16%] bottom-[14%]" : "right-[16%] bottom-[14%]"
          )}
        />
      </div>

      {/* crisp accent seams */}
      <div
        className="absolute inset-x-0 top-0 z-20 h-[3px]"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
          opacity: 0.65,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 z-20 h-[3px]"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
          opacity: 0.3,
        }}
      />

      {/* constellation medallion straddling the boundary */}
      <div className="absolute left-1/2 top-0 z-30 -translate-x-1/2 -translate-y-1/2">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full"
          style={{
            background: v.solid,
            border: `1px solid ${accent}55`,
            boxShadow: `0 0 18px ${accent}55, inset 0 0 12px ${accent}22`,
          }}
        >
          <Constellation className="h-7 w-7" color={accent} draw />
        </div>
      </div>

      {/* content */}
      <div className="relative z-10 px-5 pb-28 pt-20 md:px-8 md:pb-36 md:pt-24">
        {children}
      </div>
    </section>
  );
}
