import { useEffect, useState } from "react";
import SectionHeader from "./SectionHeader";
import { useReveal } from "../hooks/useReveal";
import { useTilt } from "../hooks/useTilt";

interface EventItem {
  id: number;
  name: string;
  venue: string;
  city: string;
  country: string;
  date: string; // ISO
  tag: string;
}

const EVENTS: EventItem[] = [
  {
    id: 1,
    name: "Nebula Awakening",
    venue: "The Void Warehouse",
    city: "Berlin",
    country: "DE",
    date: "2026-03-21T22:00:00",
    tag: "Headline",
  },
  {
    id: 2,
    name: "Sting Theory",
    venue: "Constellation Hall",
    city: "Tokyo",
    country: "JP",
    date: "2026-04-11T21:30:00",
    tag: "Live",
  },
  {
    id: 3,
    name: "Acid Horizon",
    venue: "Supernova Stage",
    city: "Las Vegas",
    country: "US",
    date: "2026-05-02T23:00:00",
    tag: "B2B",
  },
];

function useCountdown(target: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return { d, h, m, s, past: diff === 0 };
}

function Countdown({ target }: { target: string }) {
  const { d, h, m, s, past } = useCountdown(target);
  const pad = (n: number) => String(n).padStart(2, "0");
  if (past) {
    return <span className="font-mono text-sm uppercase tracking-widest text-acid glow-acid">● Live Now</span>;
  }
  const cells = [
    { v: d, l: "Days" },
    { v: h, l: "Hrs" },
    { v: m, l: "Min" },
    { v: s, l: "Sec" },
  ];
  return (
    <div className="flex gap-2">
      {cells.map((c) => (
        <div key={c.l} className="flex flex-col items-center">
          <span className="rounded-sm border border-cyan-300/30 bg-black/30 px-2 py-1 font-[Orbitron] text-lg font-bold text-cyan-300 glow-cyan">
            {pad(c.v)}
          </span>
          <span className="mt-1 font-mono text-[9px] uppercase tracking-widest text-star/40">{c.l}</span>
        </div>
      ))}
    </div>
  );
}

function EventCard({ ev, index }: { ev: EventItem; index: number }) {
  const tiltRef = useTilt<HTMLDivElement>(8);
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
      }`}
      style={{ transitionDelay: `${index * 0.12}s` }}
    >
      <div ref={tiltRef} className="tilt-card glass glass-inner scanline group relative rounded-md p-7">
        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-sm bg-black/40 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-acid">
            {ev.tag}
          </span>
          <span className="font-mono text-xs text-star/40">{ev.country}</span>
        </div>

        <h3 className="mb-1 font-[Orbitron] text-2xl font-extrabold uppercase tracking-wide text-white transition-colors group-hover:text-cyan-200">
          {ev.name}
        </h3>
        <div className="mb-5 flex items-center gap-2 text-star/60">
          <span className="text-acid">⌖</span>
          <span className="font-mono text-sm">{ev.venue}</span>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <Countdown target={ev.date} />
        </div>

        <div className="stinger-line my-4" />

        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-star/50">City</div>
            <div className="font-[Orbitron] text-lg font-bold text-white">{ev.city}</div>
          </div>
          <a
            href="#booking"
            className="rounded-sm border border-cyan-300/40 px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-cyan-300 transition-all hover:border-cyan-300 hover:bg-cyan-300/10 hover:shadow-[0_0_16px_rgba(0,229,255,0.5)]"
          >
            Tickets ▸
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Events() {
  return (
    <section id="events" className="relative mx-auto max-w-7xl px-5 py-28">
      <SectionHeader index="02 /" title="Events" accent="acid" />
      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {EVENTS.map((ev, i) => (
          <EventCard key={ev.id} ev={ev} index={i} />
        ))}
      </div>
    </section>
  );
}
