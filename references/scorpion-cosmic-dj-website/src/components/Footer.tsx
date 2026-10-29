import ScorpionIcon from "./ScorpionIcon";

const SOCIALS = ["Instagram", "SoundCloud", "YouTube", "Bandcamp", "Resident Advisor"];

export default function Footer() {
  return (
    <footer className="relative border-t border-cyan-300/10 bg-black/30 px-5 py-14">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="flex flex-col items-center md:items-start">
            <div className="flex items-center gap-2">
              <ScorpionIcon className="h-8 w-8" glow />
              <span className="font-[Orbitron] text-xl font-black uppercase tracking-[0.12em] text-white">
                Scorp<span className="text-acid glow-acid">ion</span>
              </span>
            </div>
            <p className="mt-3 max-w-xs text-center font-mono text-xs leading-relaxed text-star/50 md:text-left">
              The Sting Of Sound. Deep space techno &amp; cosmic breaks. The scorpion is always watching.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {SOCIALS.map((s) => (
              <a
                key={s}
                href="#top"
                className="font-mono text-xs uppercase tracking-[0.2em] text-star/50 transition-colors hover:text-acid hover:glow-acid"
              >
                {s}
              </a>
            ))}
          </div>

          <div className="text-center font-mono text-xs text-star/40 md:text-right">
            <div className="mb-1 uppercase tracking-[0.3em] text-cyan-300/70">Contact</div>
            <div>book@scorpion.sound</div>
            <div className="mt-1">+49 30 000 000</div>
          </div>
        </div>

        <div className="stinger-line mt-10" />

        <div className="mt-6 flex flex-col items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-star/30 sm:flex-row">
          <span>© 2026 Scorpion. All rights reserved.</span>
          <span className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-acid" />
            Transmitting from deep space
          </span>
        </div>
      </div>
    </footer>
  );
}
