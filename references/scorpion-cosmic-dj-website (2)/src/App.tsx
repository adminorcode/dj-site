import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { NebulaBackground } from "./components/NebulaBackground";
import { StarField } from "./components/StarField";
import { CustomCursor } from "./components/CustomCursor";
import { ScrollProgress } from "./components/ScrollProgress";
import { LoadingScreen } from "./components/Effects";
import { SectionBlock } from "./components/SectionBlock";
import { Nav } from "./components/Nav";
import { ScorpionIcon, ScorpionLogo } from "./components/brand";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Events } from "./sections/Events";
import { Mixes } from "./sections/Mixes";
import { Gallery } from "./sections/Gallery";
import { Booking } from "./sections/Booking";

function Footer() {
  return (
    <footer className="relative z-10 border-t border-electric/10 px-5 py-14">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-7 text-center">
        <ScorpionLogo className="text-2xl" />
        <div className="flex flex-wrap justify-center gap-x-7 gap-y-3 font-mono text-[11px] uppercase tracking-[0.25em] text-star/50">
          <a href="#about" className="transition-colors hover:text-electric">SoundCloud</a>
          <a href="#about" className="transition-colors hover:text-electric">Spotify</a>
          <a href="#about" className="transition-colors hover:text-electric">Instagram</a>
          <a href="#about" className="transition-colors hover:text-electric">YouTube</a>
        </div>
        <ScorpionIcon className="h-12 w-12 text-electric/15" />
        <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-star/30">
          The sting of sound · © {new Date().getFullYear()} Scorpion
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 2200);
    return () => clearTimeout(t);
  }, []);

  // scroll-driven multi-layer parallax (stars fastest → nebula medium → content slowest)
  const { scrollY } = useScroll();
  const yNebula = useTransform(scrollY, [0, 3000], [0, -60]);
  const yStars = useTransform(scrollY, [0, 3000], [0, -120]);
  const nebulaY = useSpring(yNebula, { stiffness: 55, damping: 22 });
  const starsY = useSpring(yStars, { stiffness: 55, damping: 22 });

  return (
    <div className="relative min-h-screen">
      <AnimatePresence>{loading && <LoadingScreen key="loading" />}</AnimatePresence>

      <CustomCursor />
      <ScrollProgress />

      {/* deep-space background */}
      <div className="fixed inset-0 -z-20 overflow-hidden">
        <motion.div
          style={{ y: nebulaY }}
          className="absolute inset-0 scale-[1.3] will-change-transform"
        >
          <NebulaBackground className="h-full w-full" />
        </motion.div>
        <motion.div
          style={{ y: starsY }}
          className="absolute inset-0 scale-[1.3] will-change-transform"
        >
          <StarField className="h-full w-full" />
        </motion.div>
        {/* nebula texture bleed + vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_115%,rgba(13,122,122,0.28),transparent_55%)] mix-blend-screen" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(170,255,0,0.06),transparent_50%)] mix-blend-screen" />
      </div>

      {/* cinematic vignette above bg, below content */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,6,9,0.55)_100%)]" />

      <Nav />

      <main className="relative z-10">
        <Hero active={!loading} />
        <SectionBlock
          number="01"
          label="The Predator"
          color="#071416"
          motif="scorpion"
        >
          <About />
        </SectionBlock>
        <SectionBlock
          number="02"
          label="Transmissions"
          color="#03090d"
          accent="acid"
          motif="constellation"
        >
          <Events />
        </SectionBlock>
        <SectionBlock
          number="03"
          label="Frequencies"
          color="#07120d"
          motif="scorpion"
        >
          <Mixes />
        </SectionBlock>
        <SectionBlock
          number="04"
          label="Evidence"
          color="#041114"
          accent="acid"
          motif="constellation"
        >
          <Gallery />
        </SectionBlock>
        <SectionBlock
          number="05"
          label="Contact"
          color="#050a0e"
          motif="scorpion"
        >
          <Booking />
        </SectionBlock>
      </main>

      <Footer />
    </div>
  );
}
