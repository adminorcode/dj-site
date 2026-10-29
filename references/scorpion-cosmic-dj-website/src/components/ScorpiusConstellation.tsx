import { useEffect, useRef, useState } from "react";

interface Node {
  x: number;
  y: number;
}

/**
 * Scorpius constellation: animated constellation lines that connect
 * briefly then fade, drawn in the shape of a scorpion. Used as the
 * between-section divider. Connects when scrolled into view.
 */
const STARS: Node[] = [
  { x: 0, y: 45 }, // head
  { x: 4, y: 40 },
  { x: 9, y: 45 },
  { x: 11, y: 52 }, // pincer start
  { x: 16, y: 46 },
  { x: 18, y: 40 },
  { x: 14, y: 37 }, // claw
  { x: 22, y: 52 },
  { x: 30, y: 48 }, // body
  { x: 38, y: 52 },
  { x: 46, y: 50 },
  { x: 54, y: 52 },
  { x: 60, y: 48 },
  { x: 66, y: 42 }, // tail rises
  { x: 72, y: 36 },
  { x: 78, y: 42 },
  { x: 86, y: 38 },
  { x: 93, y: 30 }, // stinger tip
];

const LINES: [number, number][] = [
  [1, 0], [0, 2], [3, 2], [4, 3], [5, 4], [6, 5], [7, 4], [7, 8], [8, 9],
  [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17],
  // leg spurs
  [8, 18], [10, 19], [12, 20],
];

const EXTRA_LEGS: Node[] = [
  { x: 30, y: 60 },
  { x: 46, y: 61 },
  { x: 60, y: 58 },
];

export default function ScorpiusConstellation() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setDrawn(true);
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const allStars = [...STARS, ...EXTRA_LEGS];

  return (
    <div className="relative mx-auto my-10 flex h-40 w-full max-w-3xl items-center justify-center overflow-visible opacity-70">
      <svg
        ref={svgRef}
        viewBox="-6 20 106 48"
        className="h-32 w-full max-w-2xl"
        preserveAspectRatio="xMidYMid meet"
      >
        {LINES.map(([a, b], i) => {
          const p1 = allStars[a];
          const p2 = allStars[b];
          const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={i === LINES.length - 1 ? "#aaff00" : "#00e5ff"}
              strokeWidth="0.4"
              strokeOpacity={drawn ? 0.7 : 0}
              style={{
                strokeDasharray: len,
                strokeDashoffset: drawn ? 0 : len,
                transition: `stroke-dashoffset 1.4s ease ${i * 0.07}s, stroke-opacity 0.4s ease ${i * 0.07}s`,
                filter: drawn ? "drop-shadow(0 0 3px rgba(0,229,255,0.8))" : "none",
              }}
            />
          );
        })}
        {allStars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={i === allStars.length - 1 ? 1.8 : 1.1}
            fill={i >= STARS.length ? "#0d7a7a" : i === allStars.length - 1 ? "#aaff00" : "#e8f4f8"}
            opacity={drawn ? 1 : 0}
            style={{
              transition: `opacity 0.5s ease ${i * 0.05 + 0.3}s`,
              filter: i === allStars.length - 1 ? "drop-shadow(0 0 4px rgba(170,255,0,0.9))" : "drop-shadow(0 0 3px rgba(0,229,255,0.8))",
            }}
          />
        ))}
      </svg>
    </div>
  );
}
