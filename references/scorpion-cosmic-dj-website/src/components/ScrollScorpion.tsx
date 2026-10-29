import { useEffect, useRef } from "react";
import ScorpionIcon from "./ScorpionIcon";

/**
 * A vertical progress rail fixed to the right side of the screen.
 * A small scorpion icon "walks" up the trail as the page scrolls.
 */
export default function ScrollScorpion() {
  const iconRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? window.scrollY / max : 0;
      if (fillRef.current) fillRef.current.style.height = `${pct * 100}%`;
      if (iconRef.current) {
        iconRef.current.style.top = `${pct * 100}%`;
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center md:flex">
      <div className="relative h-48 w-1 overflow-hidden rounded-full bg-white/10">
        <div
          ref={fillRef}
          className="absolute left-0 top-0 w-full rounded-full"
          style={{
            height: "0%",
            background: "linear-gradient(#aaff00, #00e5ff)",
            boxShadow: "0 0 10px rgba(0,229,255,0.7)",
          }}
        />
      </div>
      <div
        ref={iconRef}
        className="absolute -right-3 -translate-y-1/2 transition-none"
        style={{ filter: "drop-shadow(0 0 8px rgba(0,229,255,0.9))" }}
      >
        <ScorpionIcon className="h-7 w-7 -scale-x-100" />
      </div>
    </div>
  );
}
