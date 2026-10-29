import SectionHeader from "./SectionHeader";
import ScorpionIcon from "./ScorpionIcon";
import { useReveal } from "../hooks/useReveal";
import { useParallax } from "../hooks/useParallax";

const STATS = [
  { k: "120+", v: "Live Sets" },
  { k: "18", v: "Countries" },
  { k: "4.2M", v: "Streams" },
  { k: "∞", v: "Decibels" },
];

export default function About() {
  const { ref, visible } = useReveal<HTMLDivElement>(0.15);
  const imgRef = useParallax<HTMLDivElement>(0.18);

  return (
    <section id="about" className="relative mx-auto max-w-7xl px-5 py-28">
      {/* faint watermark scorpion */}
      <ScorpionIcon className="pointer-events-none absolute -right-10 top-10 h-72 w-72 opacity-[0.04]" />

      <SectionHeader index="01 /" title="About" />

      <div
        ref={ref}
        className={`grid items-center gap-12 transition-all duration-1000 lg:grid-cols-2 ${
          visible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
        }`}
      >
        {/* floating scorpion model */}
        <div className="order-2 flex justify-center lg:order-1">
          <div ref={imgRef} className="relative">
            <div className="animate-float">
              <div
                className="h-72 w-72 rounded-full sm:h-96 sm:w-96"
                style={{
                  backgroundImage: "url(/images/scorpion-3d.jpg)",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  mixBlendMode: "screen",
                  filter: "drop-shadow(0 0 40px rgba(0,229,255,0.4))",
                }}
              />
            </div>
            {/* rotating tech ring */}
            <div className="absolute inset-0 -z-10 animate-spin-slow rounded-full border border-dashed border-cyan-300/30" />
            <div className="absolute inset-6 -z-10 rounded-full border border-acid/20" />
            <ScorpionIcon className="absolute -left-4 bottom-4 h-10 w-10 opacity-60" glow />
          </div>
        </div>

        {/* bio glass panel */}
        <div className="order-1 lg:order-2">
          <div className="glass glass-inner rounded-md p-8 sm:p-10">
            <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-acid glow-acid">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-acid" />
              Signal Locked
            </div>
            <h3 className="mb-5 font-[Orbitron] text-2xl font-bold uppercase tracking-wide text-white">
              The Predator Of Deep Space Sound
            </h3>
            <p className="mb-4 leading-relaxed text-star/70">
              SCORPION emerged from the cold void between galaxies — a producer who distills
              nebula gas, solar flares and the slow crawl of starlight into bass-heavy,
              glitch-inflected techno. Every set is a stinger: sharp, sudden, and impossible to
              forget.
            </p>
            <p className="mb-6 leading-relaxed text-star/70">
              From abandoned airfields to underground catacombs and the decks of the world's
              loudest festivals, SCORPION moves through sound like a creature through darkness —
              patient, precise, and always watching.
            </p>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.v} className="text-center">
                  <div className="font-[Orbitron] text-2xl font-extrabold text-cyan-300 glow-cyan sm:text-3xl">
                    {s.k}
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-star/50">
                    {s.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
