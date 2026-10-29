import { useEffect, useState } from "react";
import ScorpionIcon from "./ScorpionIcon";
import { cn } from "../utils/cn";

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Mixes", href: "#mixes" },
  { label: "Gallery", href: "#gallery" },
  { label: "Booking", href: "#booking" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed left-0 right-0 top-0 z-50 transition-all duration-500",
        scrolled ? "bg-[#050a0e]/80 backdrop-blur-md shadow-[0_8px_30px_-12px_rgba(0,229,255,0.3)]" : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <a href="#top" className="flex items-center gap-2">
          <ScorpionIcon className="h-8 w-8" glow />
          <span className="font-[Orbitron] text-lg font-black uppercase tracking-[0.12em] text-white">
            Scorp<span className="text-cyan-300 glow-cyan">ion</span>
          </span>
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="group relative font-mono text-sm uppercase tracking-[0.18em] text-star/70 transition-colors hover:text-white"
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-cyan-300 transition-all duration-300 group-hover:w-full group-hover:shadow-[0_0_8px_rgba(0,229,255,0.8)]" />
              </a>
            </li>
          ))}
          <li>
            <a
              href="#booking"
              className="rounded-sm border border-cyan-300/50 px-4 py-2 font-mono text-sm uppercase tracking-[0.18em] text-cyan-300 transition-all hover:bg-cyan-300 hover:text-black hover:shadow-[0_0_18px_rgba(0,229,255,0.6)]"
            >
              Book Now
            </a>
          </li>
        </ul>

        <button
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span className={cn("h-0.5 w-6 bg-cyan-300 transition-all", open && "translate-y-2 rotate-45")} />
          <span className={cn("h-0.5 w-6 bg-cyan-300 transition-all", open && "opacity-0")} />
          <span className={cn("h-0.5 w-6 bg-cyan-300 transition-all", open && "-translate-y-2 -rotate-45")} />
        </button>
      </nav>

      {/* mobile menu */}
      <div
        className={cn(
          "overflow-hidden bg-[#050a0e]/95 backdrop-blur-md transition-all duration-300 md:hidden",
          open ? "max-h-96" : "max-h-0"
        )}
      >
        <ul className="flex flex-col gap-1 px-5 pb-6">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="block py-3 font-mono text-sm uppercase tracking-[0.2em] text-star/70 hover:text-cyan-300"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
