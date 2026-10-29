import ScorpionIcon from "./ScorpionIcon";
import { cn } from "../utils/cn";

interface WordmarkProps {
  className?: string;
  size?: "sm" | "lg";
}

/**
 * SCORPION wordmark. The detailed scorpion icon replaces the letter "O".
 */
export default function Wordmark({ className = "", size = "lg" }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex select-none items-center font-[Orbitron] font-black uppercase leading-none tracking-[0.08em] text-white",
        size === "lg" ? "text-4xl sm:text-5xl md:text-6xl" : "text-xl",
        className
      )}
    >
      <span className="glow-cyan">SC</span>
      <span className="glow-cyan">RPI</span>
      <ScorpionIcon
        className={cn("mx-1 -translate-y-[0.06em]", size === "lg" ? "h-[0.8em] w-[0.8em]" : "h-[0.85em] w-[0.85em]")}
        glow
      />
      <span className="glow-acid">N</span>
    </span>
  );
}
