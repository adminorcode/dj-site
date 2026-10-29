import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GlitchHeading, SectionTag, TiltCard } from "@/components/Effects";
import { ScorpionIcon } from "@/components/brand";
import { SectionBlock } from "@/components/SectionBlock";

type Event = {
  day: string;
  month: string;
  title: string;
  venue: string;
  city: string;
  offsetDays: number;
};

const EVENTS: Event[] = [
  {
    day: "17",
    month: "MAR",
    title: "Neon Void",
    venue: "Berghain",
    city: "Berlin, DE",
    offsetDays: 12,
  },
  {
    day: "02",
    month: "APR",
    title: "Scorpius Rising",
    venue: "WOMB",
    city: "Tokyo, JP",
    offsetDays: 26,
  },
  {
    day: "24",
    month: "APR",
    title: "Sting Frequency",
    venue: "Avant Gardner",
    city: "New York, US",
    offsetDays: 48,
  },
];

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor(diff / 3600000) % 24,
    m: Math.floor(diff / 60000) % 60,
    s: Math.floor(diff / 1000) % 60,
  };
}

function EventCard({ ev, i }: { ev: Event; i: number }) {
  const target = useMemo(
    () => Date.now() + ev.offsetDays * 86400000,
    [ev.offsetDays]
  );
  const t = useCountdown(target);
  const cells: [string, number][] = [
    ["Days", t.d],
    ["Hrs", t.h],
    ["Min", t.m],
    ["Sec", t.s],
  ];

  return (
    <TiltCard>
      <motion.article
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, delay: i * 0.12 }}
        className="group relative overflow-hidden rounded-md glass p-6 transition-[box-shadow,border-color] duration-300 hover:border-electric/50 hover:shadow-[0_0_44px_rgba(0,229,255,0.2),inset_0_0_30px_rgba(0,229,255,0.08)]"
      >
        {/* scanline sweep on hover */}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div
            className="absolute inset-0 scanlines"
            style={{ animation: "scan 2.6s linear infinite" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-electric/10 to-transparent" />
        </div>

        {/* corner accents */}
        <span className="absolute left-0 top-0 h-6 w-6 border-l border-t border-electric/40" />
        <span className="absolute bottom-0 right-0 h-6 w-6 border-b border-r border-acid/40" />

        <div className="relative">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-display text-5xl font-black leading-none text-star text-glow">
                {ev.day}
              </div>
              <div className="mt-1 font-mono text-xs uppercase tracking-[0.35em] text-electric">
                {ev.month}
              </div>
            </div>
            <ScorpionIcon className="h-9 w-9 text-electric/40 transition-colors duration-300 group-hover:text-acid" />
          </div>

          <h3 className="mt-5 font-display text-2xl font-bold uppercase tracking-wide text-star">
            {ev.title}
          </h3>
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-star/60">
            {ev.venue} · {ev.city}
          </p>

          {/* countdown */}
          <div className="mt-6 grid grid-cols-4 gap-2">
            {cells.map(([label, value]) => (
              <div
                key={label}
                className="rounded-sm border border-electric/15 bg-abyss/50 py-2 text-center"
              >
                <div className="font-display text-xl font-bold text-electric tabular-nums">
                  {String(value).padStart(2, "0")}
                </div>
                <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-star/45">
                  {label}
                </div>
              </div>
            ))}
          </div>

          <a
            href="#contact"
            className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-electric transition-colors hover:text-acid"
          >
            Request access <span>→</span>
          </a>
        </div>
      </motion.article>
    </TiltCard>
  );
}

export function Events() {
  return (
    <SectionBlock id="events" number="02" variant="panel" accent="#00e5ff" flip>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center text-center">
          <SectionTag>[ 02 · Transmissions ]</SectionTag>
          <GlitchHeading className="mt-4 text-4xl sm:text-5xl md:text-6xl">
            Upcoming Events
          </GlitchHeading>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {EVENTS.map((ev, i) => (
            <EventCard key={ev.title} ev={ev} i={i} />
          ))}
        </div>
      </div>
    </SectionBlock>
  );
}
