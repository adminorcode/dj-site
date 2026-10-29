import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/utils/cn";
import { ScorpionLogo } from "./brand";

const LINKS: [string, string][] = [
  ["About", "#about"],
  ["Events", "#events"],
  ["Mixes", "#mixes"],
  ["Gallery", "#gallery"],
  ["Contact", "#contact"],
];

export function Nav() {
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
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-electric/10 bg-abyss/70 backdrop-blur-md"
          : "border-b border-transparent"
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 md:px-8">
        <a href="#top" className="text-star">
          <ScorpionLogo className="text-lg md:text-xl" />
        </a>

        <div className="hidden items-center gap-7 lg:flex">
          {LINKS.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="group font-mono text-[11px] uppercase tracking-[0.28em] text-star/60 transition-colors hover:text-electric"
            >
              <span className="mr-1 text-electric/0 transition-colors group-hover:text-acid">
                ◢
              </span>
              {label}
            </a>
          ))}
          <a
            href="#contact"
            className="rounded-sm border border-electric/40 bg-electric/10 px-5 py-2 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-electric transition-all hover:bg-electric/20 hover:text-star hover:shadow-[0_0_24px_rgba(0,229,255,0.45)]"
          >
            Book Now
          </a>
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-sm border border-electric/30 text-electric lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          <div className="space-y-1.5">
            <span
              className={cn(
                "block h-0.5 w-5 bg-current transition-transform",
                open && "translate-y-2 rotate-45"
              )}
            />
            <span
              className={cn(
                "block h-0.5 w-5 bg-current transition-opacity",
                open && "opacity-0"
              )}
            />
            <span
              className={cn(
                "block h-0.5 w-5 bg-current transition-transform",
                open && "-translate-y-2 -rotate-45"
              )}
            />
          </div>
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-electric/10 bg-abyss/95 backdrop-blur-md lg:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-6">
              {LINKS.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="border-b border-electric/5 py-3 font-mono text-sm uppercase tracking-[0.3em] text-star/80 transition-colors hover:text-electric"
                >
                  {label}
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="mt-4 rounded-sm border border-electric/40 bg-electric/10 px-5 py-3 text-center font-display text-xs font-bold uppercase tracking-[0.2em] text-electric"
              >
                Book Now
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
