import { useReveal } from "../hooks/useReveal";
import { cn } from "../utils/cn";

interface SectionHeaderProps {
  index: string;
  title: string;
  accent?: "cyan" | "acid";
}

/**
 * Glitch-reveal section header with teal chromatic aberration.
 */
export default function SectionHeader({ index, title, accent = "cyan" }: SectionHeaderProps) {
  const { ref, visible } = useReveal<HTMLDivElement>(0.3);

  return (
    <div
      ref={ref}
      className={cn(
        "mb-12 flex items-center gap-4 transition-all duration-700",
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      )}
    >
      <span
        className={cn(
          "font-mono text-sm tracking-[0.3em]",
          accent === "cyan" ? "text-cyan-300 glow-cyan" : "text-[#aaff00] glow-acid"
        )}
      >
        {index}
      </span>
      <div className="h-px w-10 bg-gradient-to-r from-cyan-400/60 to-transparent" />
      <h2
        data-text={title}
        className="glitch font-[Orbitron] text-3xl font-extrabold uppercase tracking-[0.12em] text-white sm:text-4xl md:text-5xl"
      >
        {title}
      </h2>
      <div className="hidden h-px flex-1 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent md:block" />
    </div>
  );
}
