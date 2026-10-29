import { useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GlitchHeading, SectionTag } from "@/components/Effects";
import { SectionBlock } from "@/components/SectionBlock";
import { ScorpionIcon } from "@/components/brand";

const inputClass =
  "w-full rounded-sm border border-electric/20 bg-abyss/60 px-4 py-3 font-body text-sm text-star placeholder:text-star/30 outline-none transition focus:border-electric/60 focus:shadow-[0_0_0_1px_rgba(0,229,255,0.35)]";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-electric/70">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Booking() {
  const [sent, setSent] = useState(false);
  const [pulse, setPulse] = useState(0);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPulse((p) => p + 1);
    setSent(true);
  };

  return (
    <SectionBlock id="contact" number="05" variant="panel" accent="#00e5ff">
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center text-center">
          <SectionTag>[ 05 · Contact ]</SectionTag>
          <GlitchHeading className="mt-4 text-4xl sm:text-5xl md:text-6xl">
            Book Scorpion
          </GlitchHeading>
          <p className="mt-5 font-mono text-xs uppercase tracking-[0.25em] text-star/50">
            Send a transmission — the scorpion answers
          </p>
        </div>

        <div className="relative mt-14">
          <div className="pointer-events-none absolute -inset-4 rounded-md bg-electric/5 blur-2xl" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="glass relative rounded-md p-7 md:p-10"
          >
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <ScorpionIcon className="h-16 w-16 text-acid scorpion-glow-acid" />
                  <h3 className="mt-6 font-display text-xl font-bold uppercase tracking-wide text-star text-glow">
                    Transmission received
                  </h3>
                  <p className="mt-3 max-w-sm font-mono text-xs uppercase tracking-[0.2em] text-star/60">
                    Scorpion will sting back within 48 hours. Stay on frequency.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className="mt-8 font-mono text-[11px] uppercase tracking-[0.25em] text-electric transition-colors hover:text-acid"
                  >
                    Send another →
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={onSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Name">
                      <input required type="text" placeholder="Your alias" className={inputClass} />
                    </Field>
                    <Field label="Email">
                      <input required type="email" placeholder="you@void.io" className={inputClass} />
                    </Field>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Event type">
                      <select className={inputClass} defaultValue="Club">
                        <option>Club</option>
                        <option>Festival</option>
                        <option>Private</option>
                        <option>Livestream</option>
                      </select>
                    </Field>
                    <Field label="Event date">
                      <input type="date" className={inputClass} />
                    </Field>
                  </div>

                  <Field label="Message">
                    <textarea
                      rows={4}
                      placeholder="Tell us about the night…"
                      className={`${inputClass} resize-none`}
                    />
                  </Field>

                  <button
                    type="submit"
                    className="group relative w-full overflow-hidden rounded-sm border border-electric/50 bg-electric/10 px-6 py-4 font-display text-sm font-bold uppercase tracking-[0.25em] text-electric transition hover:bg-electric/20 hover:text-star"
                  >
                    {pulse > 0 && (
                      <span
                        key={`a-${pulse}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-acid/60"
                        style={{ animation: "ripple 0.8s ease-out forwards" }}
                      />
                    )}
                    {pulse > 0 && (
                      <span
                        key={`b-${pulse}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-electric/50"
                        style={{ animation: "ripple 0.8s ease-out 0.1s forwards" }}
                      />
                    )}
                    <span className="relative inline-flex items-center gap-3">
                      <ScorpionIcon className="h-4 w-4" />
                      Send Transmission
                    </span>
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </SectionBlock>
  );
}
