import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { ScorpionIcon } from "@/components/brand";
import { GlitchHeading, SectionTag } from "@/components/Effects";
import { SectionBlock } from "@/components/SectionBlock";

const STATS: [string, string][] = [
  ["120+", "Live transmissions"],
  ["14M", "Cosmic streams"],
  ["48", "Cities stung"],
  ["01", "Predator"],
];

function FloatingScorpion() {
  return (
    <div className="relative flex items-center justify-center py-8">
      {/* orbital ring */}
      <div className="anim-spin-slow pointer-events-none absolute left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-electric/15" />
      <div className="anim-spin-slow pointer-events-none absolute left-1/2 top-1/2 h-[20rem] w-[20rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-electric/10 [animation-direction:reverse]" />

      <div className="anim-float">
        <div style={{ perspective: 1100 }}>
          <motion.div
            animate={{ rotateY: 360 }}
            transition={{ duration: 16, ease: "linear", repeat: Infinity }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative h-[20rem] w-[20rem] sm:h-[24rem] sm:w-[24rem]"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="absolute inset-0"
                style={{ transform: `translateZ(${(1 - i) * 30}px)` }}
              >
                <ScorpionIcon
                  className={cn(
                    "h-full w-full",
                    i === 0
                      ? "text-electric scorpion-glow"
                      : i === 1
                        ? "text-electric/50"
                        : "text-acid/40"
                  )}
                />
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* base glow */}
      <div className="pointer-events-none absolute -bottom-2 h-8 w-48 rounded-[100%] bg-electric/20 blur-lg" />
    </div>
  );
}

export function About() {
  return (
    <SectionBlock id="about" number="01" variant="void" accent="#00e5ff">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
        {/* scorpion */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="order-2 lg:order-1"
        >
          <FloatingScorpion />
        </motion.div>

        {/* text */}
        <div className="order-1 lg:order-2">
          <SectionTag>[ 01 · The Predator ]</SectionTag>
          <GlitchHeading className="mt-4 text-4xl sm:text-5xl md:text-6xl">
            About
          </GlitchHeading>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-8 max-w-xl space-y-5 text-base leading-relaxed text-star/70 md:text-lg"
          >
            <p>
              <span className="text-electric">SCORPION</span> is a sound
              alchemist from the outer rings — a predator of frequencies who
              hunts in the dark between the kick and the bassline. Raised on
              deep-space techno, acid bass and the cold pulse of the void, he
              builds sets that strike like a stinger:{" "}
              <span className="text-star">precise, venomous, unforgettable.</span>
            </p>
            <p>
              Every transmission is a descent into the lair — a nebula of
              sub-bass and static where the scorpion waits, watches, and
              strikes when the floor is at its hottest.
            </p>
          </motion.div>

          {/* stats */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATS.map(([value, label], i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="glass inner-border-glow rounded-sm p-4 text-center"
              >
                <div className="font-display text-2xl font-black text-electric text-glow">
                  {value}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-star/50">
                  {label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </SectionBlock>
  );
}
