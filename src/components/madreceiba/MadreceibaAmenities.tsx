"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { MADRECEIBA_PROJECT } from "@/data/madreceiba";
import { whatsappLink } from "@/lib/madreceiba";

interface MadreceibaAmenitiesProps {
  onOpenTour: () => void;
}

export default function MadreceibaAmenities({
  onOpenTour,
}: MadreceibaAmenitiesProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const amenities = MADRECEIBA_PROJECT.amenities;
  const activeAmenity =
    activeIndex !== null ? amenities[activeIndex] ?? null : null;

  const openLightbox = (id: string) => {
    const index = amenities.findIndex((amenity) => amenity.id === id);
    if (index >= 0) setActiveIndex(index);
  };

  const closeLightbox = () => setActiveIndex(null);

  const moveLightbox = (direction: 1 | -1) => {
    setActiveIndex((current) => {
      if (current === null) return current;
      return (current + direction + amenities.length) % amenities.length;
    });
  };

  useEffect(() => {
    if (activeIndex === null) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") moveLightbox(1);
      if (event.key === "ArrowLeft") moveLightbox(-1);
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const featured = useMemo(
    () =>
      amenities.find((amenity) => amenity.id === "casa-club") ?? amenities[0],
    [amenities],
  );
  const rest = amenities.filter((amenity) => amenity.id !== featured.id);

  return (
    <section className="relative h-full w-full overflow-hidden bg-[#101b17]">
      <div className="pointer-events-none absolute inset-0 mrd-grid opacity-[0.12]" />
      <div className="pointer-events-none absolute -left-40 top-40 h-[520px] w-[520px] rounded-full bg-[#A376E1]/10 blur-[140px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[480px] w-[480px] rounded-full bg-[#005b43]/20 blur-[140px]" />

      <div className="relative h-full overflow-y-auto overscroll-contain px-4 pb-32 pt-[92px] mrd-scrollbar md:pl-[104px] md:pr-6 md:pt-[112px] lg:pl-[116px] lg:pr-8 lg:pt-[118px]">
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-8">
          <header className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
            <div className="max-w-[760px]">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-[#D33E00]" />
                <p className="mrd-mono text-[7px] text-[#F1E8DD]/46">
                  Amenidades · Etapa 1
                </p>
              </div>
              <h1 className="mrd-serif mt-3 text-[clamp(2.4rem,4.9vw,4.8rem)] font-light leading-[0.9] tracking-[-0.055em]">
                La vida
                <br />
                <span className="italic text-[#F1E8DD]/58">sucede afuera.</span>
              </h1>
              <p className="mt-3 max-w-[470px] text-[10px] leading-[1.75] text-[#F1E8DD]/42">
                Más de 18 amenidades pensadas para el descanso, el deporte y la
                convivencia. Casa Club y canchas deportivas suman más de 5,000
                m², además de más de 8,000 m² de parques y áreas verdes.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <AmenityStat value="18+" label="amenidades" />
              <AmenityStat value="5,000 m²" label="casa club y canchas" />
              <AmenityStat value="8,000 m²" label="parques y áreas verdes" />
            </div>
          </header>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.15fr_1fr]">
            <button
              type="button"
              onClick={() => openLightbox(featured.id)}
              className="group relative min-h-[360px] overflow-hidden rounded-[26px] border border-[#F1E8DD]/14 text-left lg:min-h-[520px]"
            >
              <Image
                src={featured.image}
                alt={featured.name}
                fill
                sizes="(max-width: 1024px) 100vw, 52vw"
                className="object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07100c]/92 via-[#07100c]/24 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                <div className="flex items-center gap-2">
                  <span className="mrd-mono rounded-full border border-[#F1E8DD]/22 bg-[#07100c]/30 px-2.5 py-1 text-[6px] text-[#F1E8DD]/62 backdrop-blur-md">
                    {featured.category}
                  </span>
                  {featured.stat ? (
                    <span className="mrd-mono rounded-full bg-[#D33E00] px-2.5 py-1 text-[6px] text-white">
                      {featured.stat}
                    </span>
                  ) : null}
                </div>
                <h2 className="mrd-serif mt-3 text-[clamp(2rem,4vw,3.4rem)] font-light leading-[0.92] tracking-[-0.05em]">
                  {featured.name}
                </h2>
                <p className="mt-2 max-w-[430px] text-[9px] leading-relaxed text-[#F1E8DD]/55 md:text-[10px]">
                  {featured.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[8px] uppercase tracking-[0.1em] text-[#F1E8DD]/55">
                  Ver amenidad
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-3">
              {rest.map((amenity) => (
                <button
                  key={amenity.id}
                  type="button"
                  onClick={() => openLightbox(amenity.id)}
                  className="group relative min-h-[150px] overflow-hidden rounded-[18px] border border-[#F1E8DD]/12 text-left lg:min-h-[168px]"
                >
                  <Image
                    src={amenity.image}
                    alt={amenity.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 24vw"
                    className="object-cover opacity-88 transition-all duration-700 group-hover:scale-[1.05] group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07100c]/90 via-[#07100c]/12 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <p className="mrd-mono text-[5.5px] text-[#F1E8DD]/45">
                      {amenity.category}
                    </p>
                    <p className="mt-1 text-[10px] font-medium leading-tight text-[#F1E8DD]/92">
                      {amenity.shortName}
                    </p>
                  </div>
                  {amenity.stat ? (
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-[#07100c]/45 px-2 py-0.5 text-[6px] text-[#F1E8DD]/70 backdrop-blur-md">
                      {amenity.stat}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>

          <div className="mrd-glass flex flex-col items-start justify-between gap-5 rounded-[24px] p-5 md:flex-row md:items-center md:p-6">
            <div className="max-w-[520px]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3 w-3 text-[#A376E1]" />
                <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/42">
                  Una comunidad, muchos lugares
                </p>
              </div>
              <p className="mrd-serif mt-2 text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.02] tracking-[-0.04em]">
                Conoce el proyecto desde adentro.
              </p>
              <p className="mt-1.5 text-[9px] leading-relaxed text-[#F1E8DD]/40">
                Recorre el acceso y la casa club en 360°, o solicita una visita
                guiada con un asesor de Madreceiba.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenTour}
                className="flex items-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
              >
                Abrir recorrido 360°
                <ArrowRight className="h-3 w-3" />
              </button>
              <a
                href={whatsappLink(
                  "Hola, quiero conocer las amenidades de Madreceiba Etapa 1.",
                )}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-[#F1E8DD]/18 px-4 py-3 text-[8px] uppercase tracking-[0.1em] text-[#F1E8DD]/62 transition-colors hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD]"
              >
                <MessageCircle className="h-3 w-3" />
                WhatsApp
              </a>
            </div>
          </div>

          <p className="px-1 text-[8px] leading-relaxed text-[#F1E8DD]/22">
            Imágenes de referencia. Distribución, acabados y amenidades sujetos
            a cambios sin previo aviso. Las etapas 2 a 4 se encuentran por
            confirmar.
          </p>
        </div>
      </div>

      {activeAmenity ? (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#07100c]/82 p-4 backdrop-blur-[4px] mrd-animate-fade"
          role="dialog"
          aria-modal="true"
          aria-label={activeAmenity.name}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute inset-0"
            aria-label="Cerrar amenidad"
          />
          <div className="mrd-animate-modal relative z-10 w-full max-w-[920px] overflow-hidden rounded-[24px] border border-[#F1E8DD]/14 bg-[#101b17] shadow-2xl">
            <div className="relative aspect-[16/9] max-h-[58vh] w-full overflow-hidden">
              <Image
                src={activeAmenity.image}
                alt={activeAmenity.name}
                fill
                sizes="920px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101b17] via-transparent to-[#101b17]/35" />
              <button
                type="button"
                onClick={closeLightbox}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white/80 backdrop-blur-md transition-colors hover:bg-black/55"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveLightbox(-1)}
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/30 text-white/75 backdrop-blur-md transition-colors hover:bg-black/55"
                aria-label="Amenidad anterior"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveLightbox(1)}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/30 text-white/75 backdrop-blur-md transition-colors hover:bg-black/55"
                aria-label="Siguiente amenidad"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4 p-5 md:flex-row md:items-end md:justify-between md:p-6">
              <div className="max-w-[540px]">
                <div className="flex items-center gap-2">
                  <span className="mrd-mono text-[6.5px] text-[#D33E00]">
                    {activeAmenity.category}
                  </span>
                  {activeAmenity.stat ? (
                    <span className="mrd-mono text-[6.5px] text-[#F1E8DD]/35">
                      · {activeAmenity.stat}
                    </span>
                  ) : null}
                </div>
                <h2 className="mrd-serif mt-1.5 text-[clamp(1.8rem,3.4vw,2.7rem)] leading-[0.95] tracking-[-0.045em]">
                  {activeAmenity.name}
                </h2>
                <p className="mt-2 text-[9px] leading-relaxed text-[#F1E8DD]/46">
                  {activeAmenity.description}
                </p>
              </div>
              <a
                href={whatsappLink(
                  `Hola, quiero información sobre ${activeAmenity.name} en Madreceiba Etapa 1.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
              >
                <MessageCircle className="h-3 w-3" />
                Preguntar por esta amenidad
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function AmenityStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="mrd-glass min-w-[118px] rounded-2xl px-4 py-3">
      <p className="mrd-serif text-[23px] leading-none tracking-[-0.05em] text-[#F1E8DD]/92">
        {value}
      </p>
      <p className="mrd-mono mt-1.5 text-[6px] text-[#F1E8DD]/32">{label}</p>
    </div>
  );
}
