import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { GlitchHeading, SectionTag } from "@/components/Effects";
import { SectionBlock } from "@/components/SectionBlock";

type Track = {
  id: string;
  title: string;
  genre: string;
  duration: string;
  seed: number;
};

const TRACKS: Track[] = [
  { id: "venom", title: "Venom // 001", genre: "Deep Space Techno", duration: "6:42", seed: 3 },
  { id: "stinger", title: "Stinger", genre: "Acid Bass", duration: "5:18", seed: 7 },
  { id: "nebula", title: "Nebula Drift", genre: "Ambient / Downtempo", duration: "4:55", seed: 11 },
  { id: "black-sun", title: "Black Sun", genre: "Hard Techno", duration: "7:03", seed: 13 },
  { id: "eclipse", title: "Eclipse", genre: "Melodic Techno", duration: "5:47", seed: 17 },
];

function makeBars(seed: number, count = 56) {
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    const v =
      Math.abs(Math.sin(seed * 13.7 + i * 0.6)) * 0.55 +
      Math.abs(Math.sin(seed * 3.1 + i * 1.7)) * 0.45;
    bars.push(Math.max(0.12, Math.min(1, v)));
  }
  return bars;
}

function Waveform({ seed, playing }: { seed: number; playing: boolean }) {
  const bars = useMemo(() => makeBars(seed), [seed]);
  return (
    <div className="flex h-10 w-full items-center gap-[2px]">
      {bars.map((b, i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] flex-none rounded-full bg-gradient-to-t from-nebula to-electric/80",
            playing &&
              "wave-bar bg-gradient-to-t from-electric to-acid shadow-[0_0_6px_rgba(0,229,255,0.55)]"
          )}
          style={{
            height: `${b * 100}%`,
            animationDelay: `${(i % 8) * 0.06}s`,
            animationDuration: `${0.7 + (i % 5) * 0.12}s`,
          }}
        />
      ))}
    </div>
  );
}

function PlayButton({
  playing,
  onClick,
}: {
  playing: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={playing ? "Pause" : "Play"}
      className="relative grid h-12 w-12 flex-none place-items-center rounded-full border border-electric/40 text-electric transition-colors hover:border-electric hover:text-star"
    >
      {playing && (
        <>
          <span className="pointer-events-none absolute inset-0 rounded-full border border-electric/50 ripple-ring" />
          <span className="pointer-events-none absolute inset-0 rounded-full border border-acid/40 ripple-ring [animation-delay:0.5s]" />
        </>
      )}
      <span className="absolute inset-0 rounded-full bg-electric/10" />
      {playing ? (
        <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="currentColor">
          <rect x="6" y="5" width="4" height="14" />
          <rect x="14" y="5" width="4" height="14" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="relative ml-0.5 h-5 w-5" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      )}
    </button>
  );
}

export function Mixes() {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <SectionBlock id="mixes" number="03" variant="abyss" accent="#00e5ff">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col items-center text-center">
          <SectionTag>[ 03 · Frequencies ]</SectionTag>
          <GlitchHeading className="mt-4 text-4xl sm:text-5xl md:text-6xl">
            Mixes
          </GlitchHeading>
          <p className="mt-5 max-w-md font-mono text-xs uppercase tracking-[0.25em] text-star/50">
            Live transmissions from the lair — press play and descend
          </p>
        </div>

        <ul className="mt-14 space-y-4">
          {TRACKS.map((t, i) => {
            const active = playing === t.id;
            return (
              <motion.li
                key={t.id}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55, delay: i * 0.08 }}
                className={cn(
                  "glass flex items-center gap-4 rounded-sm p-4 transition-[border-color,box-shadow] duration-300 hover:border-electric/40",
                  active && "border-electric/50 shadow-[0_0_40px_rgba(0,229,255,0.15)]"
                )}
              >
                <PlayButton
                  playing={active}
                  onClick={() => setPlaying(active ? null : t.id)}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="truncate font-display text-base font-bold uppercase tracking-wide text-star sm:text-lg">
                      {t.title}
                    </h3>
                    <span className="flex-none font-mono text-[11px] tracking-[0.2em] text-electric/70">
                      {t.duration}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-star/45">
                    {t.genre}
                  </p>
                  <div className="mt-3">
                    <Waveform seed={t.seed} playing={active} />
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-star/40"
        >
          Full archive on SoundCloud · Mixcloud · Spotify
        </motion.p>
      </div>
    </SectionBlock>
  );
}
