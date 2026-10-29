interface ScorpionIconProps {
  className?: string;
  glow?: boolean;
}

/**
 * Detailed scorpion icon used as the central brand symbol.
 * Replaces the "O" in the wordmark, recurs as watermark/divider/icons.
 */
export default function ScorpionIcon({ className = "", glow = false }: ScorpionIconProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${glow ? "animate-pulse-glow" : ""}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="scorp-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00e5ff" />
          <stop offset="55%" stopColor="#0d7a7a" />
          <stop offset="100%" stopColor="#aaff00" />
        </linearGradient>
        <linearGradient id="scorp-sting" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#aaff00" />
          <stop offset="100%" stopColor="#00e5ff" />
        </linearGradient>
      </defs>

      {/* claws / pedipalps — left */}
      <path
        d="M32 26 C22 18 12 16 6 20 C10 26 18 28 26 30 Z"
        fill="url(#scorp-body)"
        opacity="0.95"
      />
      <path d="M12 18 L4 14 C2 18 4 22 9 23" stroke="#00e5ff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* claws — right */}
      <path
        d="M68 26 C78 18 88 16 94 20 C90 26 82 28 74 30 Z"
        fill="url(#scorp-body)"
        opacity="0.95"
      />
      <path d="M88 18 L96 14 C98 18 96 22 91 23" stroke="#00e5ff" strokeWidth="2.4" fill="none" strokeLinecap="round" />

      {/* body segments (prosoma) */}
      <path d="M30 32 C44 28 56 28 70 32 C66 40 34 40 30 32 Z" fill="url(#scorp-body)" />

      {/* mesosoma segments */}
      <ellipse cx="50" cy="42" rx="17" ry="9" fill="url(#scorp-body)" opacity="0.9" />
      <ellipse cx="50" cy="48" rx="14" ry="8" fill="url(#scorp-body)" opacity="0.75" />
      <ellipse cx="50" cy="53" rx="11" ry="7" fill="url(#scorp-body)" opacity="0.6" />

      {/* legs left */}
      <path d="M34 38 L20 34 M34 40 L18 42 M36 46 L22 52" stroke="#0d7a7a" strokeWidth="2" strokeLinecap="round" />
      {/* legs right */}
      <path d="M66 38 L80 34 M66 40 L82 42 M64 46 L78 52" stroke="#0d7a7a" strokeWidth="2" strokeLinecap="round" />

      {/* tail (metasoma) curving to sting */}
      <path
        d="M50 58 C50 68 62 70 68 74 C76 78 78 84 74 90 C70 96 60 94 60 88"
        stroke="url(#scorp-sting)"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />

      {/* stinger */}
      <path d="M60 88 C56 94 50 98 50 90 C50 84 58 84 60 88 Z" fill="#aaff00" />

      {/* eyes */}
      <circle cx="44" cy="34" r="2.2" fill="#e8f4f8" />
      <circle cx="56" cy="34" r="2.2" fill="#e8f4f8" />
      <circle cx="44" cy="34" r="3.4" fill="none" stroke="#00e5ff" strokeWidth="0.6" opacity="0.6" />
      <circle cx="56" cy="34" r="3.4" fill="none" stroke="#00e5ff" strokeWidth="0.6" opacity="0.6" />
    </svg>
  );
}
