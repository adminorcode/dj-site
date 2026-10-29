import { useRef, useState } from "react";
import SectionHeader from "./SectionHeader";
import { useReveal } from "../hooks/useReveal";
import { useTilt } from "../hooks/useTilt";
import { useParallax } from "../hooks/useParallax";

interface Track {
  id: number;
  title: string;
  genre: string;
  duration: string;
  bpm: string;
  // waveform heights (visualizer)
  wave: number[];
}

const TRACKS: Track[] = [
  {
    id: 1,
    title: "Cosmic Venom",
    genre: "Techno / Industrial",
    duration: "06:42",
    bpm: "138",
    wave: [12, 18, 8, 22, 30, 14, 26, 34, 20, 10, 28, 16, 24, 32, 12, 20, 36, 18, 26, 14, 30, 22, 10, 16, 28, 34, 18, 24, 12, 20],
  },
  {
    id: 2,
    title: "Nebula Drift",
    genre: "Progressive / Melodic",
    duration: "07:18",
    bpm: "126",
    wave: [8, 16, 24, 12, 20, 28, 14, 18, 26, 34, 16, 22, 10, 30, 18, 26, 12, 24, 32, 20, 14, 28, 34, 16, 22, 10, 26, 30, 18, 12],
  },
  {
    id: 3,
    title: "Acid Stinger",
    genre: "Acid / Rave",
    duration: "05:57",
    bpm: "142",
    wave: [30, 12, 26, 18, 34, 22, 14, 28, 10, 32, 20, 16, 26, 34, 24, 12, 30, 18, 22, 14, 28, 34, 20, 26, 16, 10, 24, 30, 18, 12],
  },
  {
    id: 4,
    title: "Event Horizon",
    genre: "Breaks / Bass",
    duration: "06:05",
    bpm: "134",
    wave: [16, 28, 12, 24, 34, 18, 26, 14, 30, 22, 10, 20, 32, 16, 28, 24, 12, 18, 34, 26, 14, 22, 30, 20, 10, 16, 28, 32, 18, 26],
  },
];

function Waveform({ wave, playing }: { wave: number[]; playing: boolean }) {
  return (
    <div className="flex h-14 items-center gap-[3px]">
      {wave.map((h, i) => (
        <span
          key={i}
          className="wave-bar w-[3px] rounded-full"
          style={{
            height: `${h * 2}px`,
            background: i % 6 === 0 ? "#aaff00" : "#00e5ff",
            boxShadow: i % 6 === 0 ? "0 0 6px rgba(170,255,0,0.7)" : "0 0 6px rgba(0,229,255,0.6)",
            animationDelay: `${i * 0.07}s`,
            animationPlayState: playing ? "running" : "paused",
            transform: playing ? undefined : "scaleY(0.3)",
          }}
        />
      ))}
    </div>
  );
}

function TrackRow({ track, index }: { track: Track; index: number }) {
  const tiltRef = useTilt<HTMLDivElement>(6);
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function toggle() {
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
    } else {
      // simulate playback (no real audio file); pulse the visualizer
      setPlaying(true);
    }
  }

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
      }`}
      style={{ transitionDelay: `${index * 0.08}s` }}
    >
      <div ref={tiltRef} className="tilt-card glass glass-inner flex items-center gap-5 rounded-md p-5">
        {/* play button with radiating pulse rings */}
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          {playing && (
            <>
              <span className="absolute inset-0 animate-ping rounded-full bg-cyan-300/30" />
              <span className="absolute inset-0 rounded-full border border-cyan-300/50" style={{ animation: "shock 1.4s ease-out infinite" }} />
            </>
          )}
          <button
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            data-cursor
            className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-cyan-300/60 bg-black/50 text-cyan-300 transition-all hover:bg-cyan-300 hover:text-black hover:shadow-[0_0_20px_rgba(0,229,255,0.7)]"
          >
            {playing ? (
              <span className="flex gap-1">
                <span className="h-4 w-1.5 bg-current" />
                <span className="h-4 w-1.5 bg-current" />
              </span>
            ) : (
              <span className="ml-0.5 text-lg">▶</span>
            )}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <h3 className="truncate font-[Orbitron] text-lg font-bold uppercase tracking-wide text-white">
              {track.title}
            </h3>
            <span className="shrink-0 font-mono text-xs text-star/40">{track.duration}</span>
          </div>
          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-star/50">
            <span className="text-acid">{track.genre}</span>
            <span className="text-star/20">•</span>
            <span>{track.bpm} BPM</span>
          </div>
          <Waveform wave={track.wave} playing={playing} />
        </div>
      </div>
    </div>
  );
}

export default function Mixes() {
  const noteRef = useParallax<HTMLDivElement>(0.08);

  return (
    <section id="mixes" className="relative mx-auto max-w-6xl px-5 py-28">
      <div ref={noteRef}>
        <SectionHeader index="03 /" title="Mixes" />
        <p className="-mt-8 mb-10 max-w-xl font-mono text-sm text-star/50">
          // Aural toxins broadcast from the outer reaches. Press play to feel the sting.
        </p>
      </div>
      <div className="grid gap-5">
        {TRACKS.map((t, i) => (
          <TrackRow key={t.id} track={t} index={i} />
        ))}
      </div>
    </section>
  );
}
