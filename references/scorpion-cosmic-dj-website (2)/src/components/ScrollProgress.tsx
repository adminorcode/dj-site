import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ScorpionIcon } from "./brand";

/**
 * A scorpion that climbs the right edge of the viewport as you scroll down.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const spring = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });

  const top = useTransform(spring, [0, 1], ["88%", "7%"]);
  const fill = useTransform(spring, [0, 1], ["0%", "100%"]);

  return (
    <div className="pointer-events-none fixed right-3 top-[8%] bottom-[8%] z-40 hidden w-6 md:block">
      {/* track */}
      <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-electric/15" />
      <motion.div
        style={{ scaleY: fill }}
        className="absolute left-1/2 top-0 h-full w-px origin-top -translate-x-1/2 bg-gradient-to-b from-electric to-acid shadow-[0_0_10px_#00e5ff]"
      />

      {/* climbing scorpion */}
      <motion.div
        style={{ top }}
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="anim-bob">
          <ScorpionIcon className="h-7 w-7 rotate-90 text-electric scorpion-glow" />
        </div>
      </motion.div>
    </div>
  );
}
