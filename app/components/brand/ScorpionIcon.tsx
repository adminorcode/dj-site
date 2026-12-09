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

