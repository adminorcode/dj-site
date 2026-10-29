import ScorpionIcon from "./ScorpionIcon";

/**
 * Intro loading screen: scorpion symbol pulsing over a star-field flash.
 * Fades out after mounting.
 */
export default function Loader({ done }: { done: boolean }) {
  return (
    <div
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#050a0e] transition-opacity duration-700"
      style={{ opacity: done ? 0 : 1, pointerEvents: done ? "none" : "auto" }}
    >
      <ScorpionIcon className="h-24 w-24" glow />
      <div className="mt-6 font-[Orbitron] text-sm font-bold uppercase tracking-[0.5em] text-cyan-300 glow-cyan">
        Scorpion
      </div>
      <div className="mt-4 h-px w-40 overflow-hidden bg-white/10">
        <div
          className="h-full w-full origin-left animate-[loader_1.6s_ease-in-out_infinite]"
          style={{ background: "linear-gradient(90deg, #00e5ff, #aaff00)" }}
        />
      </div>
      <style>{`
        @keyframes loader {
          0% { transform: scaleX(0); transform-origin: left; }
          50% { transform: scaleX(1); transform-origin: left; }
          51% { transform-origin: right; }
          100% { transform: scaleX(0); transform-origin: right; }
        }
      `}</style>
    </div>
  );
}
