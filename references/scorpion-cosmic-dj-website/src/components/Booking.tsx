import { useState, type FormEvent } from "react";
import SectionHeader from "./SectionHeader";
import { useReveal } from "../hooks/useReveal";

export default function Booking() {
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);
  const [sent, setSent] = useState(false);
  const [burst, setBurst] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBurst(true);
    setTimeout(() => {
      setSent(true);
      setBurst(false);
    }, 600);
  }

  const inputClass =
    "w-full rounded-sm border border-cyan-300/20 bg-black/40 px-4 py-3 font-mono text-sm text-star outline-none transition-all placeholder:text-star/30 focus:border-cyan-300/70 focus:shadow-[0_0_16px_rgba(0,229,255,0.25)]";

  return (
    <section id="booking" className="relative mx-auto max-w-4xl px-5 py-28">
      <SectionHeader index="05 /" title="Booking" accent="acid" />

      <div
        ref={ref}
        className={`transition-all duration-700 ${
          visible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
        }`}
      >
        <div className="glass glass-inner relative rounded-md p-8 sm:p-12">
          {/* floating star accent */}
          <div className="pointer-events-none absolute -top-6 right-8 h-2 w-2 animate-pulse rounded-full bg-acid shadow-[0_0_12px_#aaff00]" />

          {sent ? (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="mb-6 text-6xl text-acid glow-acid">⌖</div>
              <h3 className="mb-3 font-[Orbitron] text-2xl font-bold uppercase tracking-wide text-white">
                Transmission Received
              </h3>
              <p className="font-mono text-sm text-star/60">
                SCORPION will respond from the depths within 48 hours.
              </p>
            </div>
          ) : (
            <>
              <h3 className="mb-2 font-[Orbitron] text-xl font-bold uppercase tracking-wide text-white">
                Request A Sting
              </h3>
              <p className="mb-8 font-mono text-xs uppercase tracking-[0.2em] text-star/50">
                // Lock in a date before the constellation aligns
              </p>

              <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Name
                  </label>
                  <input required className={inputClass} placeholder="Your name / alias" />
                </div>
                <div>
                  <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Email
                  </label>
                  <input required type="email" className={inputClass} placeholder="you@galaxy.com" />
                </div>
                <div>
                  <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Event Date
                  </label>
                  <input type="date" className={inputClass} />
                </div>
                <div>
                  <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-cyan-300">
                    City / Venue
                  </label>
                  <input className={inputClass} placeholder="Berlin — The Void" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Message
                  </label>
                  <textarea rows={4} className={inputClass} placeholder="Tell us about the event..." />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    data-cursor
                    className={`group relative w-full overflow-hidden rounded-sm bg-cyan-300 px-8 py-4 font-[Orbitron] text-sm font-extrabold uppercase tracking-[0.25em] text-black transition-all duration-300 hover:bg-white ${
                      burst ? "scale-95" : ""
                    }`}
                  >
                    <span className="relative z-10">Send Transmission ▸</span>
                    {burst && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="h-6 w-6 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                      </span>
                    )}
                    {/* shockwave burst on click */}
                    {burst && (
                      <>
                        <span className="absolute inset-0 rounded-sm" style={{ animation: "shock 0.6s ease-out" }} />
                        <span className="absolute inset-0 rounded-sm bg-acid/40" style={{ animation: "shock 0.6s ease-out 0.2s" }} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        {/* contact info */}
        <div className="mt-8 grid gap-4 text-center sm:grid-cols-3">
          {[
            { l: "Bookings", v: "book@scorpion.sound" },
            { l: "Press", v: "press@scorpion.sound" },
            { l: "Management", v: "Nocturne Agency" },
          ].map((c) => (
            <div key={c.l} className="font-mono">
              <div className="mb-1 text-[10px] uppercase tracking-[0.3em] text-star/40">{c.l}</div>
              <div className="text-sm text-cyan-200">{c.v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
