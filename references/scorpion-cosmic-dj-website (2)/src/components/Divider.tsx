import { Constellation } from "./brand";

/**
 * Animated Scorpius constellation divider between sections — the lines draw
 * themselves when scrolled into view, then settle to a faint glow.
 */
export function ConstellationDivider() {
  return (
    <div
      className="relative mx-auto flex max-w-3xl items-center justify-center gap-5 px-6 py-3"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-electric/25" />
      <div className="flex flex-col items-center gap-1">
        <Constellation className="h-16 w-16 sm:h-20 sm:w-20" />
        <span className="font-mono text-[8px] uppercase tracking-[0.5em] text-electric/40">
          Scorpius
        </span>
      </div>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-electric/25" />
    </div>
  );
}
