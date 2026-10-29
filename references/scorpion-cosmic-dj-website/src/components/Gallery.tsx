import SectionHeader from "./SectionHeader";
import { useReveal } from "../hooks/useReveal";

interface GalleryItem {
  src: string;
  caption: string;
  span: string;
}

const ITEMS: GalleryItem[] = [
  { src: "https://images.pexels.com/photos/9005499/pexels-photo-9005499.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "Berlin — Warehouse Void", span: "md:col-span-2 md:row-span-2" },
  { src: "https://images.pexels.com/photos/14601959/pexels-photo-14601959.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "Signal Test — Tokyo", span: "" },
  { src: "https://images.pexels.com/photos/6074272/pexels-photo-6074272.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "Nebula Feed 01", span: "" },
  { src: "https://images.pexels.com/photos/14577027/pexels-photo-14577027.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "Acid Horizon — Vegas", span: "" },
  { src: "https://images.pexels.com/photos/5610120/pexels-photo-5610120.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "The Sting Crowd", span: "md:col-span-2" },
  { src: "https://images.pexels.com/photos/9160637/pexels-photo-9160637.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "Scorpius Cloud", span: "" },
  { src: "https://images.pexels.com/photos/19651784/pexels-photo-19651784.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "Le Chateau — Afterdark", span: "" },
  { src: "https://images.pexels.com/photos/13137879/pexels-photo-13137879.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", caption: "Deck Ritual", span: "md:col-span-2" },
];

function GalleryCard({ item, index }: { item: GalleryItem; index: number }) {
  const { ref, visible } = useReveal<HTMLDivElement>(0.1);
  return (
    <div
      ref={ref}
      className={`${item.span} transition-all duration-700 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
      }`}
      style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
    >
      <figure className="sting-wipe group relative aspect-[4/3] overflow-hidden rounded-md border border-cyan-300/15">
        <img
          src={item.src}
          alt={item.caption}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050a0e]/90 via-transparent to-transparent opacity-70" />
        <figcaption className="absolute bottom-0 left-0 right-0 translate-y-2 p-4 font-mono text-xs uppercase tracking-widest text-cyan-100 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="text-acid">▸</span> {item.caption}
        </figcaption>
        <div className="absolute inset-0 border border-transparent transition-all duration-500 group-hover:border-cyan-300/50 group-hover:shadow-[inset_0_0_30px_rgba(0,229,255,0.25)]" />
      </figure>
    </div>
  );
}

export default function Gallery() {
  return (
    <section id="gallery" className="relative mx-auto max-w-7xl px-5 py-28">
      <SectionHeader index="04 /" title="Gallery" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4 md:auto-rows-[220px]">
        {ITEMS.map((item, i) => (
          <GalleryCard key={item.caption} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}
