"use client";

import { ArrowRight, Compass, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { MIRAVEL_SCENES, MIRAVEL_STATIONS } from "@/data/miravel";
import { stationWhatsappLink } from "@/lib/miravel";

interface MiravelStationsProps {
  onOpenScene: (sceneId: string) => void;
}

export default function MiravelStations({ onOpenScene }: MiravelStationsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedCover, setLoadedCover] = useState<string | null>(null);
  const active = MIRAVEL_STATIONS[activeIndex] ?? MIRAVEL_STATIONS[0];
  const sceneCover =
    MIRAVEL_SCENES.find((scene) => scene.id === active.sceneId)?.cover ??
    "/miravel/covers/01-arcos-del-asombro.webp";

  return (
    <section
      id="estaciones"
      className="mv-view bg-[#F4EEDF] text-[#2B1D1A] lg:overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 88% 12%, transparent 0 26%, rgba(181,137,63,0.22) 26.3% 26.7%, transparent 27% 34%, rgba(181,137,63,0.16) 34.3% 34.7%, transparent 35%)",
        }}
      />

      <div className="mv-view-inner mv-stations-inner lg:flex lg:h-full lg:flex-col lg:pb-24 lg:pt-[96px]">
        <div className="max-w-[820px] lg:flex lg:max-w-none lg:items-end lg:justify-between lg:gap-10">
          <div className="lg:shrink-0">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#B5893F]" />
              <p className="mv-eyebrow text-[#6B1E2E]">
                Diez rincones · Diez virtudes
              </p>
            </div>
            <h2 className="mv-title mv-stations-title mt-4 text-[clamp(2rem,4.8vw,3.9rem)] text-[#3F101B] lg:mt-2 lg:text-[2.35rem] lg:leading-none">
              10 rincones,{" "}
              <br className="lg:hidden" />
              <span className="text-[#B5893F]">10 virtudes.</span>
            </h2>
          </div>
          <p className="mv-body mv-stations-intro mt-4 max-w-[620px] text-[0.98rem] text-[#2B1D1A]/72 lg:mt-0 lg:max-w-[520px] lg:pb-1 lg:text-[0.9rem] lg:leading-relaxed">
            Cada rincón de Miravel lleva el nombre de una virtud y abre un
            escenario distinto para tu historia. Estos son los diez lugares
            principales del recorrido narrativo; el visor 360° suma cinco
            paradas complementarias.
          </p>
        </div>

        <div className="mv-stations-grid mt-10 grid grid-cols-1 gap-6 lg:mt-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-8">
          {/* Station list */}
          <div>
            <div className="mv-no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:h-full lg:flex-col lg:justify-between lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0">
              {MIRAVEL_STATIONS.map((station, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    aria-pressed={isActive}
                    className={`group flex shrink-0 items-center gap-3 rounded-full border px-3.5 py-2 text-left transition-all duration-300 lg:w-full lg:rounded-2xl lg:border lg:px-3 lg:py-2 ${
                      isActive
                        ? "border-[#3F101B] bg-[#3F101B] text-[#F4EEDF] lg:shadow-[0_16px_34px_-18px_rgba(63,16,27,0.65)]"
                        : "border-[#B5893F]/35 bg-transparent text-[#2B1D1A]/62 hover:text-[#3F101B] lg:border-transparent lg:hover:border-[#B5893F]/40 lg:hover:bg-[#FBF7EC]"
                    }`}
                  >
                    <span
                      className={`mv-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.62rem] font-bold transition-colors ${
                        isActive
                          ? "bg-[#B5893F] text-[#2B1D1A]"
                          : "border border-[#B5893F]/45 text-[#6B1E2E]"
                      }`}
                    >
                      {String(station.number).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block whitespace-nowrap text-[0.8rem] font-medium lg:whitespace-normal lg:text-[0.86rem] lg:leading-tight ${
                          isActive ? "lg:font-bold" : ""
                        }`}
                      >
                        {station.name}
                      </span>
                      <span className={`hidden text-[0.56rem] font-bold uppercase tracking-[0.2em] lg:mt-0.5 lg:block ${isActive ? "text-[#D9B777]" : "text-[#B5893F]"}`}>
                        {station.virtue}
                      </span>
                    </span>
                    <ArrowRight
                      className={`ml-auto hidden h-3.5 w-3.5 shrink-0 text-[#B5893F] transition-transform lg:block ${
                        isActive
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active station */}
          <article
            key={active.id}
            className="mv-animate-fade grid grid-cols-1 overflow-hidden rounded-[26px] border border-[#B5893F]/35 bg-[#FBF7EC] shadow-[0_30px_70px_rgba(63,16,27,0.12)] md:grid-cols-[1.05fr_1fr] lg:h-full lg:min-h-0"
          >
            <div className="mv-img-skeleton relative aspect-[4/3] sm:aspect-[16/10] md:aspect-auto md:min-h-[460px] lg:min-h-0">
              <Image
                key={sceneCover}
                src={sceneCover}
                alt={`${active.name}, Miravel`}
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                ref={(node) => {
                  // Cached images can finish before onLoad is attached.
                  if (node?.complete && node.naturalWidth > 0) {
                    setLoadedCover(sceneCover);
                  }
                }}
                onLoad={() => setLoadedCover(sceneCover)}
                className={`object-cover transition-opacity duration-500 ${
                  loadedCover === sceneCover ? "opacity-100" : "opacity-0"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B0D15]/72 via-transparent to-transparent" />
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-[#F4EEDF]/25 bg-[#2B0D15]/50 px-3 py-1.5 backdrop-blur-md">
                <Compass className="h-3.5 w-3.5 text-[#D9B777]" />
                <span className="mv-num mv-soft-shadow text-[0.62rem] font-bold tracking-[0.18em] text-[#F4EEDF]">
                  RINCÓN {String(active.number).padStart(2, "0")} / 10
                </span>
              </div>
              <div className="absolute inset-x-5 bottom-5">
                <p className="mv-soft-shadow text-[0.62rem] font-bold uppercase tracking-[0.24em] text-[#D9B777]">
                  Virtud · {active.virtue}
                </p>
                <p className="mv-title mv-soft-shadow mt-1.5 text-[clamp(1.5rem,2.8vw,2.15rem)] text-[#F4EEDF]">
                  {active.name}
                </p>
              </div>
            </div>

            <div className="mv-station-copy flex min-h-0 flex-col justify-between gap-6 p-6 sm:p-8 lg:gap-4 lg:p-8">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#9DAF8B] px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#2B1D1A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2B1D1A]" />
                  {active.virtue}
                </span>
                <p className="mv-title mv-station-tagline mt-5 text-[clamp(1.35rem,2.2vw,1.85rem)] leading-[1.22] text-[#3F101B] lg:mt-4 lg:text-[1.55rem]">
                  “{active.tagline}”
                </p>
                <div className="mv-rule my-5 lg:my-4" />
                <p className="mv-body text-[0.95rem] leading-[1.8] text-[#2B1D1A]/78 lg:text-[0.92rem] lg:leading-[1.65]">
                  {active.copy}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenScene(active.sceneId)}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#3F101B] px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF] transition-colors hover:bg-[#6B1E2E]"
                >
                  Ver parada en 360°
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
                <a
                  href={stationWhatsappLink(active.name)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#3F101B]/22 px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#3F101B] transition-colors hover:border-[#B5893F] hover:bg-[#B5893F]/12"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Preguntar
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
