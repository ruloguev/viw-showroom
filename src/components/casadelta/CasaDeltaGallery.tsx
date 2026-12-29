"use client";

import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CASADELTA_MEDIA } from "@/data/casadelta";
import type { CasaDeltaMediaCategory } from "@/types/casadelta.types";

type GalleryFilter = "todas" | CasaDeltaMediaCategory;

const FILTERS: Array<{ id: GalleryFilter; label: string }> = [
  { id: "todas", label: "Todas" },
  { id: "exteriores", label: "Exteriores" },
  { id: "interiores", label: "Interiores" },
  { id: "cine", label: "Cine" },
];

const CATEGORY_LABEL: Record<CasaDeltaMediaCategory, string> = {
  exteriores: "Exterior",
  interiores: "Interior",
  cine: "Cine",
};

/**
 * Gallery as a game screen, not a landing grid: one stage image fills
 * the viewport, a thumbnail inventory strip below selects what plays
 * on stage, filters are menu tabs. No page scroll to browse; arrows,
 * swipe and keyboard turn the page laterally.
 */
export default function CasaDeltaGallery() {
  const [filter, setFilter] = useState<GalleryFilter>("todas");
  const [selectedId, setSelectedId] = useState<string>(
    CASADELTA_MEDIA[0]?.id ?? "",
  );
  const touchX = useRef<number | null>(null);

  const items = useMemo(
    () =>
      CASADELTA_MEDIA.filter(
        (item) => filter === "todas" || item.category === filter,
      ),
    [filter],
  );

  const selected =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;
  const selectedIndex = selected
    ? items.findIndex((item) => item.id === selected.id)
    : -1;

  const step = useCallback(
    (direction: number) => {
      if (selectedIndex < 0 || items.length < 2) return;
      const nextIndex = (selectedIndex + direction + items.length) % items.length;
      setSelectedId(items[nextIndex]?.id ?? selectedId);
    },
    [items, selectedIndex, selectedId],
  );

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [step]);

  function handleFilter(next: GalleryFilter) {
    setFilter(next);
    const first = CASADELTA_MEDIA.find(
      (item) => next === "todas" || item.category === next,
    );
    if (first) setSelectedId(first.id);
  }

  if (!selected) return null;

  return (
    <section
      id="galeria"
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#14110E] text-[#F2ECE3]"
      aria-label="Galería de Casa Delta"
      onTouchStart={(event) => {
        touchX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return;
        const dx = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
        if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {/* Header: title + menu tabs, compact so the stage owns the screen */}
      <header className="flex shrink-0 flex-wrap items-end justify-between gap-3 px-5 pb-3 pt-24 sm:px-8 lg:pl-32 lg:pt-28">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-[#E3A857]" />
            <p className="cd-eyebrow text-[#F2ECE3]/60">01 · Galería</p>
          </div>
          <h1 className="cd-title mt-2 text-[clamp(1.9rem,4vw,3rem)] leading-none">
            La casa, en cada luz.
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar galería">
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleFilter(item.id)}
                aria-pressed={active}
                className={`rounded-full px-4 py-2 text-[0.58rem] font-bold uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? "bg-[#E3A857] text-[#1E1A17]"
                    : "border border-[#F2ECE3]/18 text-[#F2ECE3]/70 hover:border-[#E3A857]/70 hover:text-[#F2ECE3]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Stage: film-reel carousel, neighbours peek at the sides */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {items.map((item, index) => {
          let offset = index - selectedIndex;
          if (offset > items.length / 2) offset -= items.length;
          if (offset < -items.length / 2) offset += items.length;
          const abs = Math.abs(offset);
          if (abs > 2) return null;
          const active = offset === 0;
          return (
            <div
              key={item.id}
              className="absolute top-1/2 h-[92%] w-[min(72%,980px)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                left: "50%",
                transform: `translate(-50%, -50%) translateX(${offset * 82}%) scale(${active ? 1 : 0.82})`,
                opacity: active ? 1 : 0.55,
                zIndex: 10 - abs,
                filter: active ? "none" : "brightness(0.75)",
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-label={`Ver ${item.title}`}
                className={`relative block h-full w-full overflow-hidden rounded-[22px] border bg-black/60 text-left ${
                  active ? "border-[#E3A857]/50" : "border-[#F2ECE3]/10"
                }`}
              >
                {active && item.kind === "video" ? (
                  <video
                    key={item.id}
                    src={item.videoSrc}
                    poster={item.src}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="72vw"
                    className="object-cover"
                    priority={active}
                  />
                )}
                {active ? (
                  <>
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100E]/72 via-transparent to-[#12100E]/18" />
                    <span className="cd-mono absolute left-4 top-4 rounded-full border border-[#F2ECE3]/20 bg-[#12100E]/55 px-2.5 py-1 text-[0.5rem] uppercase tracking-[0.14em] text-[#F2ECE3]/86 backdrop-blur-md">
                      {CATEGORY_LABEL[item.category]}
                      {item.kind === "video" ? " · Video" : ""}
                    </span>
                    <span className="cd-mono absolute right-4 top-4 text-[0.64rem] uppercase tracking-[0.14em] text-[#F2ECE3]/70">
                      {String(selectedIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                    </span>
                    <span className="absolute inset-x-0 bottom-0 block p-5 sm:p-6">
                      <span className="cd-title block text-[1.8rem] leading-none sm:text-[2.3rem]">
                        {item.title}
                      </span>
                      <span className="mt-2 block max-w-[620px] text-[0.86rem] leading-[1.6] text-[#F2ECE3]/78">
                        {item.subtitle}
                      </span>
                    </span>
                  </>
                ) : null}
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => step(-1)}
          className="absolute bottom-2 left-3 z-20 flex h-11 w-11 opacity-80 lg:left-[6%] lg:h-14 lg:w-14 lg:opacity-100 items-center justify-center rounded-full border border-[#E3A857]/70 bg-[#12100E]/55 text-[#E3A857] backdrop-blur-md transition-colors hover:bg-[#E3A857] hover:text-[#1E1A17]"
          aria-label="Anterior"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          className="absolute bottom-2 right-3 z-20 flex h-11 w-11 opacity-80 lg:right-[6%] lg:h-14 lg:w-14 lg:opacity-100 items-center justify-center rounded-full border border-[#E3A857]/70 bg-[#12100E]/55 text-[#E3A857] backdrop-blur-md transition-colors hover:bg-[#E3A857] hover:text-[#1E1A17]"
          aria-label="Siguiente"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      {/* Inventory strip: pick what plays on stage */}
      <div className="shrink-0 px-5 pb-24 pt-3 sm:px-8 lg:pb-5 lg:pl-32">
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((item) => {
            const active = item.id === selected.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-label={`Ver ${item.title}`}
                aria-pressed={active}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[12px] border transition-all duration-300 sm:h-[4.5rem] sm:w-28 ${
                  active
                    ? "border-[#E3A857] opacity-100"
                    : "border-[#F2ECE3]/12 opacity-55 hover:opacity-90"
                }`}
              >
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="112px"
                  className="object-cover"
                />
                {item.kind === "video" ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#12100E]/35 text-[#F2ECE3]">
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <p className="mt-2 flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.14em] text-[#F2ECE3]/45">
          <span className="h-px w-6 bg-[#E3A857]" />
          Desliza o pica una miniatura · Imágenes ilustrativas del concepto
        </p>
      </div>
    </section>
  );
}
