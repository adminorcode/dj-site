import { motion } from "framer-motion";
import { GlitchHeading, SectionTag } from "@/components/Effects";
import { ScorpionIcon } from "@/components/brand";
import { SectionBlock } from "@/components/SectionBlock";

type Shot = { id: string; w: number; h: number; caption: string };

const SHOTS: Shot[] = [
  { id: "9005456", w: 900, h: 620, caption: "Neon Void — Berlin" },
  { id: "18159819", w: 640, h: 960, caption: "Scorpius Rising — Tokyo" },
  { id: "36670198", w: 900, h: 640, caption: "Laser Lair" },
  { id: "26447524", w: 640, h: 960, caption: "The Crowd Stung" },
  { id: "4306898", w: 900, h: 620, caption: "Deep Frequency" },
  { id: "10063057", w: 640, h: 900, caption: "The Drop" },
  { id: "9005483", w: 900, h: 620, caption: "In the Booth" },
  { id: "35777518", w: 640, h: 900, caption: "Festival Transmission" },
  { id: "5610119", w: 900, h: 620, caption: "Silhouette" },
];

const shotUrl = (s: Shot) =>
  `https://images.pexels.com/photos/${s.id}/pexels-photo-${s.id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=${s.w}&h=${s.h}`;

export function Gallery() {
  return (
    <SectionBlock id="gallery" number="04" variant="graphite" accent="#aaff00" flip>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center text-center">
          <SectionTag>[ 04 · Evidence ]</SectionTag>
          <GlitchHeading className="mt-4 text-4xl sm:text-5xl md:text-6xl">
            Gallery
          </GlitchHeading>
        </div>

        <div className="mt-14 columns-2 gap-4 md:columns-3">
          {SHOTS.map((s, i) => (
            <motion.figure
              key={s.id}
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: (i % 3) * 0.1 }}
              className="group relative mb-4 break-inside-avoid overflow-hidden rounded-sm border border-electric/10 bg-abyss"
            >
              <img
                src={shotUrl(s)}
                alt={s.caption}
                loading="lazy"
                className="block w-full transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* sting-swipe beam */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -inset-y-10 left-0 w-1/4 -skew-x-12 -translate-x-[420%] bg-gradient-to-r from-transparent via-electric/50 to-acid/60 blur-[2px] transition-transform duration-700 ease-out group-hover:translate-x-[520%]" />
              </div>

              {/* caption */}
              <figcaption className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-abyss via-abyss/40 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-acid">
                  <ScorpionIcon className="h-3.5 w-3.5" />
                  {s.caption}
                </span>
              </figcaption>

              {/* corner brackets */}
              <span className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l border-t border-electric/0 transition-colors duration-300 group-hover:border-electric/70" />
              <span className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b border-r border-acid/0 transition-colors duration-300 group-hover:border-acid/70" />
            </motion.figure>
          ))}
        </div>
      </div>
    </SectionBlock>
  );
}
