"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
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

      <div className="mv-view-inner">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[760px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#D9B777]" />
              <p className="mv-eyebrow text-[#D9B777]">
                Amenidades · Lo común como privilegio
              </p>
            </div>
            <h2 className="mv-title mt-4 text-[clamp(2rem,4.8vw,3.9rem)] text-[#F4EEDF]">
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

        <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-12 lg:grid-cols-4">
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

      {/* Lightbox */}
      {active && openIndex !== null ? (
        <div
          className="mv-animate-fade fixed inset-0 z-[95] flex items-center justify-center bg-[#12050A]/95 p-4 sm:p-8 sm:backdrop-blur-md"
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
          <div className="mv-animate-modal relative flex max-h-full w-full max-w-[1120px] flex-col overflow-hidden rounded-[24px] border border-[#B5893F]/35 bg-[#1B070D] shadow-[0_50px_120px_rgba(0,0,0,0.6)]">
            <div className="mv-img-skeleton relative aspect-[16/10] w-full sm:aspect-[16/9]">
              <Image
                key={active.id}
                src={active.image}
                alt={`${active.name}, Miravel`}
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 1120px) 100vw, 1120px"
                quality={70}
                decoding="async"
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
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B070D]/92 via-transparent to-[#1B070D]/35" />

              <button
                type="button"
                onClick={close}
                aria-label="Cerrar galería"
                className="absolute right-4 top-4 z-10 flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-[#F4EEDF]/25 bg-[#1B070D]/55 text-[#F4EEDF] backdrop-blur-md transition-colors hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B]"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Amenidad anterior"
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 touch-manipulation -translate-y-1/2 items-center justify-center rounded-full border border-[#F4EEDF]/25 bg-[#1B070D]/55 text-[#F4EEDF] backdrop-blur-md transition-colors hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B] sm:left-5"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Siguiente amenidad"
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 touch-manipulation -translate-y-1/2 items-center justify-center rounded-full border border-[#F4EEDF]/25 bg-[#1B070D]/55 text-[#F4EEDF] backdrop-blur-md transition-colors hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B] sm:right-5"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>

              <div className="absolute inset-x-5 bottom-5 sm:inset-x-8 sm:bottom-7">
                <p className="mv-soft-shadow text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#D9B777]">
                  {String(openIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ·{" "}
                  {active.category}
                </p>
                <h3 className="mv-title mv-soft-shadow mt-1.5 text-[clamp(1.5rem,3.4vw,2.4rem)] text-[#F4EEDF]">
                  {active.name}
                </h3>
                <p className="mv-soft-shadow mt-2 max-w-[640px] text-[0.86rem] leading-relaxed text-[#F4EEDF]/82">
                  {active.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
