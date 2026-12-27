"use client";

import { ArrowLeft, ArrowRight, Film, Play, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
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

export default function CasaDeltaGallery() {
  const [filter, setFilter] = useState<GalleryFilter>("todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = useMemo(
    () =>
      CASADELTA_MEDIA.filter(
        (item) => filter === "todas" || item.category === filter,
      ),
    [filter],
  );

  const selected = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  const selectedIndex = selected
    ? items.findIndex((item) => item.id === selected.id)
    : -1;

  const step = useCallback(
    (direction: number) => {
      if (selectedIndex < 0 || items.length < 2) return;
      const nextIndex = (selectedIndex + direction + items.length) % items.length;
      setSelectedId(items[nextIndex]?.id ?? null);
    },
    [items, selectedIndex],
  );

  useEffect(() => {
    if (!selected) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedId(null);
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [selected, step]);

  function handleFilter(next: GalleryFilter) {
    setSelectedId(null);
    setFilter(next);
  }

  return (
    <section
      id="galeria"
      className="cd-view bg-[#F2ECE3] text-[#1E1A17]"
      aria-label="Galería de Casa Delta"
    >
      <div className="cd-view-inner">
        <header className="flex flex-col gap-5 border-b border-[#1E1A17]/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[720px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#E3A857]" />
              <p className="cd-eyebrow text-[#686158]">01 · Galería</p>
            </div>
            <h1 className="cd-title mt-3 text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[0.98]">
              La casa, en cada luz.
            </h1>
            <p className="mt-4 max-w-[570px] text-[0.96rem] leading-[1.72] text-[#686158]">
              Renders arquitectónicos y dos piezas en movimiento para recorrer
              Casa Delta desde la fachada hasta la piscina, pasando por cada
              espacio interior.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filtrar galería"
          >
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleFilter(item.id)}
                  aria-pressed={active}
                  className={`rounded-full px-4 py-2.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "bg-[#1E1A17] text-[#F2ECE3]"
                      : "border border-[#1E1A17]/14 bg-[#FBF8F3] text-[#686158] hover:border-[#E3A857]/70 hover:text-[#1E1A17]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              aria-label={`Abrir ${item.title}`}
              className={`group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-[#1E1A17]/10 bg-[#FBF8F3] text-left shadow-[0_18px_50px_-30px_rgba(30,26,23,0.45)] transition-all duration-500 hover:-translate-y-0.5 hover:border-[#E3A857]/65 hover:shadow-[0_24px_60px_-28px_rgba(30,26,23,0.45)] ${
                item.featured ? "sm:col-span-2" : ""
              }`}
            >
              <div
                className={`relative grow overflow-hidden ${
                  item.featured ? "aspect-[16/9]" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 46vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12100E]/55 via-transparent to-[#12100E]/10" />

                <span className="cd-mono absolute left-3 top-3 rounded-full border border-[#F2ECE3]/20 bg-[#12100E]/55 px-2.5 py-1 text-[0.5rem] uppercase tracking-[0.14em] text-[#F2ECE3]/86 backdrop-blur-md">
                  {CATEGORY_LABEL[item.category]}
                </span>

                {item.kind === "video" ? (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F2ECE3]/35 bg-[#12100E]/55 text-[#F2ECE3] backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#E3A857] group-hover:text-[#1E1A17]">
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                ) : (
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#F2ECE3]/20 bg-[#12100E]/40 text-[#F2ECE3]/0 backdrop-blur-md transition-all duration-300 group-hover:text-[#F2ECE3]">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-start justify-between gap-3 p-4 sm:p-5">
                <div>
                  <h2 className="cd-title text-[1.4rem] leading-[1.08] text-[#1E1A17] sm:text-[1.55rem]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-[0.8rem] leading-[1.6] text-[#686158]">
                    {item.subtitle}
                  </p>
                </div>
                {item.kind === "video" ? (
                  <Film
                    className="mt-1 h-4 w-4 shrink-0 text-[#E3A857]"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            </button>
          ))}
        </div>

        <p className="mt-8 flex items-center gap-2 text-[0.66rem] uppercase tracking-[0.14em] text-[#686158]/80">
          <span className="h-px w-6 bg-[#E3A857]" />
          Imágenes ilustrativas del concepto Casa Delta
        </p>
      </div>

      {selected && typeof document !== "undefined"
        ? createPortal(
        <div
          className="cd-animate-fade fixed inset-0 z-[140] flex items-center justify-center bg-[#0E0C0A]/94 px-3 py-4 backdrop-blur-md sm:px-16"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelectedId(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#F2ECE3]/22 bg-[#12100E]/55 text-[#F2ECE3] backdrop-blur-md transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857]"
            aria-label="Cerrar vista ampliada"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          {items.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  step(-1);
                }}
                className="absolute left-2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#F2ECE3]/22 bg-[#12100E]/55 text-[#F2ECE3] backdrop-blur-md transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857] sm:left-5 sm:h-12 sm:w-12"
                aria-label="Anterior"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  step(1);
                }}
                className="absolute right-2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#F2ECE3]/22 bg-[#12100E]/55 text-[#F2ECE3] backdrop-blur-md transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857] sm:right-5 sm:h-12 sm:w-12"
                aria-label="Siguiente"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          ) : null}

          <div
            className="flex w-full max-w-[1120px] flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            {selected.kind === "video" ? (
              <video
                key={selected.id}
                src={selected.videoSrc}
                poster={selected.src}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="max-h-[74dvh] w-full rounded-[18px] border border-[#F2ECE3]/12 bg-black object-contain shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]"
              />
            ) : (
              <div className="relative aspect-video w-full overflow-hidden rounded-[18px] border border-[#F2ECE3]/12 bg-black/50 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
                <Image
                  key={selected.id}
                  src={selected.src}
                  alt={selected.title}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>
            )}

            <div className="mt-4 flex w-full max-w-[920px] items-start justify-between gap-4 px-1">
              <div>
                <p className="cd-eyebrow text-[0.54rem] text-[#E3A857]">
                  {CATEGORY_LABEL[selected.category]} ·{" "}
                  {selected.kind === "video" ? "Video" : "Render"}
                </p>
                <h2 className="cd-title mt-1.5 text-[1.7rem] leading-none text-[#F2ECE3] sm:text-[2rem]">
                  {selected.title}
                </h2>
                <p className="mt-2 max-w-[620px] text-[0.82rem] leading-[1.6] text-[#F2ECE3]/62">
                  {selected.subtitle}
                </p>
              </div>
              {selectedIndex >= 0 ? (
                <span className="cd-mono shrink-0 text-[0.64rem] uppercase tracking-[0.14em] text-[#F2ECE3]/50">
                  {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
              ) : null}
            </div>
          </div>
        </div>,
            document.getElementById("casadelta-portal-root") ?? document.body,
          )
        : null}
    </section>
  );
}
