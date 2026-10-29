import { useEffect, useState } from "react";
import ScorpionIcon from "./ScorpionIcon";
import { useParallax } from "../hooks/useParallax";

const LETTERS = ["S", "C", "R", "P", "I", "O", "N"];

/**
 * Fullscreen hero: animated SCORPION logo (sting strike letter slam),
 * tagline in monospace, BOOK NOW CTA with ripple + glow.
 */
export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const starRef = useParallax<HTMLDivElement>(-0.35);
  const contentRef = useParallax<HTMLDivElement>(0.12);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 350);
    return () => clearTimeout(t);
  }, []);

  return (
    <section id="top" className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
      {/* nebula overlay image (medium parallax) */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: "url(/images/nebula.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.45,
        }}
      />
      {/* static vignette */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(5,10,14,0.85)_100%)]" />

      {/* star fast parallax layer */}
      <div ref={starRef} className="pointer-events-none absolute inset-0 -z-10 opacity-70">
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="twinkle absolute rounded-full"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              width: `${1 + (i % 3)}px`,
              height: `${1 + (i % 3)}px`,
              background: i % 5 === 0 ? "#aaff00" : "#e8f4f8",
              boxShadow: i % 5 === 0 ? "0 0 6px #aaff00" : "0 0 5px #00e5ff",
              animationDelay: `${(i * 0.4) % 3}s`,
            }}
          />
        ))}
      </div>

      <div ref={contentRef} className="flex flex-col items-center text-center">
        {/* Logo with sting strike effect */}
        <div className="flex flex-wrap items-center justify-center">
          {LETTERS.map((l, i) =>
            l === "O" ? (
              <span
                key={i}
                className="inline-block transition-all duration-700"
                style={{
                  transitionDelay: `${0.12 + i * 0.07}s`,
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "scale(1)" : "scale(0.4)",
                }}
              >
                <ScorpionIcon className="mx-1 h-[0.8em] w-[0.8em] text-5xl sm:h-20 sm:w-20 md:h-24 md:w-24" glow />
              </span>
            ) : (
              <span
                key={i}
                className="font-[Orbitron] text-5xl font-black uppercase leading-none text-white sm:text-7xl md:text-8xl"
                style={{
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "translateY(0) scale(1)" : "translateY(140px) scale(0.7)",
                  filter: mounted ? "blur(0)" : "blur(12px)",
                  transition: "all 0.7s cubic-bezier(0.16,1,0.3,1)",
                  transitionDelay: `${0.1 + i * 0.06}s`,
                  textShadow: "0 0 18px rgba(0,229,255,0.45), 0 0 40px rgba(0,229,255,0.2)",
                }}
              >
                <span className={l === "O" ? "" : i % 2 === 0 ? "text-white" : "text-cyan-100"}>{l}</span>
              </span>
            )
          )}
        </div>

        {/* shockwave underline that ripples after logo lands */}
        <div className={`mt-3 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent transition-all duration-1000 ${mounted ? "w-64 sm:w-96 opacity-90" : "w-0 opacity-0"}`} />

        {/* tagline */}
        <p
          className={`mt-6 font-mono text-sm uppercase tracking-[0.6em] text-cyan-300 glow-cyan transition-all duration-1000 sm:text-base md:text-lg ${mounted ? "opacity-100" : "opacity-0"}`}
          style={{ transitionDelay: "0.7s" }}
        >
          The Sting Of Sound
        </p>

        {/* CTA */}
        <div className="mt-12 flex flex-col items-center gap-6 sm:flex-row" style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.8s", transitionDelay: "1s" }}>
          <a
            href="#booking"
            className="shockwave group relative overflow-hidden rounded-sm bg-cyan-300 px-10 py-4 font-[Orbitron] text-sm font-extrabold uppercase tracking-[0.25em] text-black transition-all duration-300 hover:bg-white hover:shadow-[0_0_30px_rgba(0,229,255,0.8)]"
          >
            Book Now
          </a>
          <a
            href="#mixes"
            className="group font-mono text-sm uppercase tracking-[0.25em] text-star/60 transition-colors hover:text-acid hover:glow-acid"
          >
            ▸ Hear The Mixes
          </a>
        </div>
      </div>

      {/* scroll hint */}
      <div className="absolute bottom-8 flex flex-col items-center gap-2 opacity-60" style={{ opacity: mounted ? 0.6 : 0, transition: "opacity 1s", transitionDelay: "1.2s" }}>
        <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-star/50">Scroll</span>
        <div className="flex h-8 w-5 items-start justify-center rounded-full border border-cyan-300/40 p-1">
          <span className="h-2 w-1 animate-bounce rounded-full bg-cyan-300" />
        </div>
      </div>

    </section>
  );
}
