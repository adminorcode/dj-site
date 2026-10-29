import { cn } from "@/utils/cn";
import { motion } from "framer-motion";

/* ----------------------------------------------------------------------------
 * SCORPION ICON — detailed top-down scorpion, drawn to read clearly at any size.
 * Fills with `currentColor` so it can glow cyan, acid green, or stay monochrome.
 * -------------------------------------------------------------------------- */
export function ScorpionIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      {/* legs */}
      <g
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
        opacity="0.92"
      >
        <path d="M45 51 L36 36" />
        <path d="M51 49 L47 33" />
        <path d="M57 51 L57 36" />
        <path d="M63 55 L66 42" />
        <path d="M45 73 L36 88" />
        <path d="M51 75 L47 91" />
        <path d="M57 73 L57 88" />
        <path d="M63 71 L66 84" />
      </g>

      {/* claws (pedipalps) */}
      <path d="M47 49 L30 40 L36 43 L41 47 L37 51 L32 50 L47 55 Z" />
      <path d="M47 75 L30 84 L36 81 L41 77 L37 73 L32 74 L47 69 Z" />

      {/* cephalothorax */}
      <path d="M58 52 L47 48 L39 56 L39 68 L47 76 L58 72 Z" />

      {/* abdomen (mesosoma) */}
      <ellipse cx="66" cy="62" rx="13" ry="10.5" />

      {/* metasoma — tapered segmented tail */}
      <circle cx="78" cy="62" r="6.6" />
      <circle cx="87" cy="59" r="5.8" />
      <circle cx="94" cy="51" r="5.1" />
      <circle cx="98" cy="41" r="4.4" />
      <circle cx="97" cy="31" r="3.8" />
      <circle cx="91" cy="24" r="3.3" />

      {/* telson + venom aculeus (stinger) */}
      <circle cx="84" cy="18" r="3.6" />
      <path d="M82 16 C76 16 70 20 69.5 27 L73.5 28.5 C75 24 78 21 82 20 Z" />

      {/* body segmentation gaps */}
      <g stroke="#050a0e" strokeWidth="1" fill="none" opacity="0.55">
        <path d="M60 56 Q66 53 72 56" />
        <path d="M61 66 Q66 69 72 66" />
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------------------
 * WORDMARK — "SC" + scorpion (replacing the O) + "RPION"
 * -------------------------------------------------------------------------- */
export const SCORPION_LETTERS: ({ type: "letter"; ch: string } | { type: "icon" })[] =
  [
    { type: "letter", ch: "S" },
    { type: "letter", ch: "C" },
    { type: "icon" },
    { type: "letter", ch: "R" },
    { type: "letter", ch: "P" },
    { type: "letter", ch: "I" },
    { type: "letter", ch: "O" },
    { type: "letter", ch: "N" },
  ];

export function ScorpionLogo({
  className = "",
  scorpionClassName = "",
}: {
  className?: string;
  scorpionClassName?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-display font-black leading-none tracking-tight",
        className
      )}
    >
      {SCORPION_LETTERS.map((part, i) =>
        part.type === "icon" ? (
          <ScorpionIcon
            key={i}
            className={cn(
              "inline-block h-[1.05em] w-[1.05em] translate-y-[0.06em] text-electric scorpion-glow",
              scorpionClassName
            )}
          />
        ) : (
          <span key={i}>{part.ch}</span>
        )
      )}
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * SCORPIUS CONSTELLATION — the scorpion reduced to stars + connecting lines
 * -------------------------------------------------------------------------- */
export const SCORPIUS_POINTS: [number, number][] = [
  [26, 88], // lower claw tip
  [37, 79], // lower claw
  [43, 70], // head (lower)
  [41, 62], // head (center)
  [43, 54], // head (upper)
  [37, 46], // upper claw
  [25, 38], // upper claw tip
  [41, 62], // body bridge
  [56, 62], // thorax
  [71, 61], // abdomen
  [83, 57], // tail 1
  [91, 49], // tail 2
  [96, 39], // tail 3
  [94, 30], // tail 4
  [87, 23], // tail 5
  [79, 18], // telson
  [70, 27], // stinger tip
];

function scorpiusPath(points: [number, number][]) {
  return (
    points.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ") + " Z"
  );
}

export function Constellation({
  className = "",
  color = "#00e5ff",
  draw = true,
}: {
  className?: string;
  color?: string;
  draw?: boolean;
}) {
  const d = scorpiusPath(SCORPIUS_POINTS);
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      {draw ? (
        <motion.path
          d={d}
          stroke={color}
          strokeWidth="1.1"
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: [0, 1, 1], opacity: [0.85, 0.85, 0.22] }}
          viewport={{ once: false, amount: 0.8 }}
          transition={{ duration: 1.6, times: [0, 0.75, 1] }}
        />
      ) : (
        <path d={d} stroke={color} strokeWidth="1.1" opacity="0.22" />
      )}

      {SCORPIUS_POINTS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.1" fill="#e8f4f8" />
      ))}
      {SCORPIUS_POINTS.map(([x, y], i) => (
        <circle
          key={`g-${i}`}
          cx={x}
          cy={y}
          r="3.6"
          fill={color}
          opacity="0.28"
          style={{ animation: `twinkle ${2 + (i % 5) * 0.7}s ease-in-out ${i * 0.18}s infinite` }}
        />
      ))}
    </svg>
  );
}
