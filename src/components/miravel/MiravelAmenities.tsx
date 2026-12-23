"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { MIRAVEL_AMENITIES } from "@/data/miravel";

type Amenity = (typeof MIRAVEL_AMENITIES)[number];

function AmenityCard({
  amenity,
  index,
  featured,
  onOpen,
}: {
  amenity: Amenity;
  index: number;
  featured: boolean;
  onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`mv-img-skeleton group relative touch-manipulation overflow-hidden rounded-[22px] border border-[#B5893F]/28 text-left ${
        featured
          ? "col-span-2 row-span-2 aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto lg:min-h-[420px]"
          : "aspect-[4/3]"
      }`}
    >
      <Image
        src={amenity.image}
        alt={`${amenity.name}, Miravel`}
        fill
        sizes={
          featured
            ? "(max-width: 640px) 92vw, (max-width: 1024px) 100vw, 50vw"
            : "(max-width: 640px) 46vw, 25vw"
        }
        quality={62}
        loading={index < 2 ? "eager" : "lazy"}
        decoding="async"
        ref={(node) => {
          // Cached images can finish before onLoad is attached.
          if (node?.complete && node.naturalWidth > 0) setLoaded(true);
        }}
        onLoad={() => setLoaded(true)}
        className={`object-cover transition-opacity duration-500 ease-out ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1B070D]/92 via-[#1B070D]/18 to-transparent" />

      <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#F4EEDF]/25 bg-[#1B070D]/45 text-[#F4EEDF] opacity-100 backdrop-blur-md transition-colors group-hover:border-[#D9B777] group-hover:bg-[#D9B777] group-hover:text-[#3F101B] sm:opacity-0 sm:group-hover:opacity-100">
        <Expand className="h-3.5 w-3.5" />
      </span>

      <span className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5">
        <span className="mv-soft-shadow block text-[0.58rem] font-bold uppercase tracking-[0.2em] text-[#D9B777]">
          {String(index + 1).padStart(2, "0")} · {amenity.category}
        </span>
        <span
          className={`mv-title mv-soft-shadow mt-1.5 block leading-tight text-[#F4EEDF] ${
            featured
              ? "text-[clamp(1.5rem,2.6vw,2.2rem)]"
              : "text-[clamp(1rem,1.5vw,1.25rem)]"
          }`}
        >
          {amenity.name}
        </span>
        {featured ? (
          <span className="mv-soft-shadow mt-2.5 hidden max-w-[420px] text-[0.84rem] leading-relaxed text-[#F4EEDF]/78 sm:block">
            {amenity.description}
          </span>
        ) : null}
      </span>
    </button>
  );
}

export default function MiravelAmenities() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [loadedLightboxId, setLoadedLightboxId] = useState<string | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const total = MIRAVEL_AMENITIES.length;
  const active = openIndex !== null ? MIRAVEL_AMENITIES[openIndex] : null;

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (direction: number) => {
      setOpenIndex((current) =>
        current === null ? null : (current + direction + total) % total,
      );
    },
    [total],
  );

  useEffect(() => {
    if (openIndex === null) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [close, openIndex, step]);

  return (
    <section
      id="amenidades"
      className="mv-view bg-[#2B0D15] text-[#F4EEDF]"
    >
      <div className="mv-topo pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-24 bottom-10 h-[420px] w-[420px] rounded-full bg-[#6B1E2E]/35 blur-[140px]" />

      <div className="mv-view-inner mv-amenities-inner">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[760px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#D9B777]" />
              <p className="mv-eyebrow text-[#D9B777]">
                Amenidades · Lo común como privilegio
              </p>
            </div>
            <h2 className="mv-title mv-amenities-title mt-4 text-[clamp(2rem,4.8vw,3.9rem)] text-[#F4EEDF]">
              Once espacios
              <br />
              <span className="text-[#D9B777]">para volver a estar.</span>
            </h2>
            <p className="mv-body mv-soft-shadow mt-4 max-w-[620px] text-[0.98rem] text-[#F4EEDF]/78">
              La Casa de las Virtudes reúne el encuentro, la cultura y la mesa;
              el lago, el muelle y el bosque completan el paisaje cotidiano.
              Toca una imagen para verla completa.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-x-6 gap-y-2 lg:text-right">
            <div>
              <p className="mv-num mv-soft-shadow text-[1.6rem] leading-none text-[#D9B777]">11</p>
              <p className="mt-1.5 mv-soft-shadow text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/68">
                amenidades
              </p>
            </div>
            <div>
              <p className="mv-num mv-soft-shadow text-[1.6rem] leading-none text-[#F4EEDF]">45</p>
              <p className="mt-1.5 mv-soft-shadow text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/68">
                lotes
              </p>
            </div>
            <div>
              <p className="mv-num mv-soft-shadow text-[1.6rem] leading-none text-[#F4EEDF]">1</p>
              <p className="mt-1.5 mv-soft-shadow text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/68">
                comunidad
              </p>
            </div>
          </div>
        </div>

        <div className="mv-amenities-grid mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-12 lg:grid-cols-4">
          {MIRAVEL_AMENITIES.map((amenity, index) => (
            <AmenityCard
              key={amenity.id}
              amenity={amenity}
              index={index}
              featured={index === 0}
              onOpen={() => setOpenIndex(index)}
            />
          ))}
        </div>
      </div>

      {/* Lightbox: viewer frame, text and controls below the photo so
          nothing overlaps the image on mobile. Swipe changes image. */}
      {active && openIndex !== null ? (
        <div
          className="mv-animate-fade fixed inset-0 z-[95] flex items-center justify-center bg-[#12050A]/95 p-3 sm:p-8 sm:backdrop-blur-md lg:px-28 lg:pb-12 lg:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label={`Galería de amenidades: ${active.name}`}
        >
          <button
            type="button"
            onClick={close}
            className="absolute inset-0 touch-manipulation cursor-default"
            aria-label="Cerrar galería"
          />
          <div className="mv-animate-modal relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[1120px] flex-col overflow-y-auto rounded-[24px] border border-[#B5893F]/40 bg-gradient-to-b from-[#2B0D15] to-[#1B070D] p-2.5 shadow-[0_50px_120px_rgba(0,0,0,0.6)] sm:p-3 lg:h-full lg:max-h-[780px] lg:max-w-[min(1080px,calc(100vw-14rem))] lg:overflow-hidden">
            {/* Frame header: close stays up top, outside the photo */}
            <div className="flex items-center justify-between px-1.5 pb-2 pt-0.5 sm:px-2">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.24em] text-[#D9B777]/85">
                Amenidades · Visor
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar galería"
                className="flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-[#F4EEDF]/25 bg-[#F4EEDF]/8 text-[#F4EEDF] transition-colors hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Photo inside the viewer frame; swipe horizontally */}
            <div
              className="mv-img-skeleton relative aspect-[16/10] w-full shrink-0 touch-pan-y select-none overflow-hidden rounded-[16px] border border-[#F4EEDF]/12 sm:aspect-[16/9] lg:aspect-auto lg:min-h-0 lg:flex-1"
              onTouchStart={(event) => {
                const touch = event.touches[0];
                touchStartRef.current = { x: touch.clientX, y: touch.clientY };
              }}
              onTouchEnd={(event) => {
                const start = touchStartRef.current;
                touchStartRef.current = null;
                if (!start) return;
                const touch = event.changedTouches[0];
                const dx = touch.clientX - start.x;
                const dy = touch.clientY - start.y;
                if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                  step(dx < 0 ? 1 : -1);
                }
              }}
            >
              <Image
                key={active.id}
                src={active.image}
                alt={`${active.name}, Miravel`}
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 1120px) 100vw, 1120px"
                quality={70}
                decoding="async"
                draggable={false}
                ref={(node) => {
                  if (node?.complete && node.naturalWidth > 0) {
                    setLoadedLightboxId(active.id);
                  }
                }}
                onLoad={() => setLoadedLightboxId(active.id)}
                className={`object-cover transition-opacity duration-500 ${
                  loadedLightboxId === active.id ? "opacity-100" : "opacity-0"
                }`}
                loading="eager"
              />
              {/* Desktop: title + description live inside the photo */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-[#1B070D]/94 via-[#1B070D]/55 to-transparent px-7 pb-6 pt-24 lg:block">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#D9B777]">
                  {String(openIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ·{" "}
                  {active.category}
                </p>
                <h3 className="mv-title mv-soft-shadow mt-1.5 text-[clamp(1.8rem,2.6vw,2.5rem)] leading-tight text-[#F4EEDF]">
                  {active.name}
                </h3>
                <p className="mv-soft-shadow mt-2 max-w-[620px] text-[0.9rem] leading-relaxed text-[#F4EEDF]/88">
                  {active.description}
                </p>
              </div>
            </div>

            {/* Text below the photo, no overlap */}
            <div className="px-2 pt-4 sm:px-3 sm:pt-5 lg:hidden">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#D9B777]">
                {String(openIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ·{" "}
                {active.category}
              </p>
              <h3 className="mv-title mt-1.5 text-[clamp(1.45rem,3.4vw,2.4rem)] leading-tight text-[#F4EEDF]">
                {active.name}
              </h3>
              <p className="mt-2 max-w-[640px] text-[0.86rem] leading-relaxed text-[#F4EEDF]/82">
                {active.description}
              </p>
            </div>

            {/* Controls below: prev / progress + swipe hint / next */}
            <div className="flex shrink-0 items-center justify-between gap-3 px-2 pb-1.5 pt-4 sm:px-3 lg:pt-3">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Amenidad anterior"
                className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#F4EEDF]/25 bg-[#F4EEDF]/8 text-[#F4EEDF] transition-colors hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B]"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>

              <div className="flex min-w-0 flex-col items-center gap-1.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {MIRAVEL_AMENITIES.map((amenity, index) => (
                    <span
                      key={amenity.id}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        index === openIndex ? "w-5 bg-[#D9B777]" : "w-1 bg-[#F4EEDF]/30"
                      }`}
                    />
                  ))}
                </div>
                <p className="whitespace-nowrap text-[0.58rem] font-medium uppercase tracking-[0.18em] text-[#F4EEDF]/55 sm:hidden">
                  Desliza para continuar
                </p>
              </div>

              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Siguiente amenidad"
                className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#F4EEDF]/25 bg-[#F4EEDF]/8 text-[#F4EEDF] transition-colors hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B]"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
