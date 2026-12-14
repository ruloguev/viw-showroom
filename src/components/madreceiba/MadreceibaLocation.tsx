"use client";

import {
  ArrowUpRight,
  Building2,
  Car,
  Clock3,
  Compass,
  MapPin,
  MessageCircle,
  Navigation,
  Palmtree,
  Waves,
} from "lucide-react";
import Image from "next/image";
import { MADRECEIBA_PROJECT } from "@/data/madreceiba";
import { whatsappLink } from "@/lib/madreceiba";

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${MADRECEIBA_PROJECT.coordinates.lat},${MADRECEIBA_PROJECT.coordinates.lng}`;
const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${MADRECEIBA_PROJECT.coordinates.lat},${MADRECEIBA_PROJECT.coordinates.lng}&travelmode=driving`;
const WAZE_URL = `https://waze.com/ul?ll=${MADRECEIBA_PROJECT.coordinates.lat},${MADRECEIBA_PROJECT.coordinates.lng}&navigate=yes`;

interface MadreceibaLocationProps {
  onOpenMasterplan: () => void;
}

export default function MadreceibaLocation({
  onOpenMasterplan,
}: MadreceibaLocationProps) {
  return (
    <section className="relative h-full w-full overflow-hidden bg-[#101b17]">
      <div className="pointer-events-none absolute inset-0 mrd-grid opacity-[0.12]" />
      <div className="pointer-events-none absolute -right-40 top-10 h-[560px] w-[560px] rounded-full bg-[#005b43]/22 blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-48 left-1/3 h-[480px] w-[480px] rounded-full bg-[#A376E1]/10 blur-[140px]" />

      <div className="relative h-full overflow-y-auto overscroll-contain px-4 pb-32 pt-[92px] mrd-scrollbar md:pl-[104px] md:pr-6 md:pt-[112px] lg:pl-[116px] lg:pr-8 lg:pt-[118px]">
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-6">
          <header className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
            <div className="max-w-[720px]">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-[#D33E00]" />
                <p className="mrd-mono text-[7px] text-[#F1E8DD]/46">
                  Ubicación · San Ignacio, Yucatán
                </p>
              </div>
              <h1 className="mrd-serif mt-3 text-[clamp(2.4rem,4.8vw,4.6rem)] font-light leading-[0.9] tracking-[-0.055em]">
                Entre la ciudad
                <br />
                <span className="italic text-[#F1E8DD]/58">y el mar.</span>
              </h1>
              <p className="mt-3 max-w-[480px] text-[10px] leading-[1.75] text-[#F1E8DD]/42">
                San Ignacio, al norte de Mérida, sobre el corredor
                Mérida–Progreso. A 12 minutos de la ciudad y del Puerto de
                Progreso.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={DIRECTIONS_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
              >
                <Navigation className="h-3 w-3" />
                Cómo llegar
              </a>
              <a
                href={whatsappLink(
                  "Hola, quiero agendar una visita a Madreceiba Etapa 1.",
                )}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-[#F1E8DD]/18 px-4 py-3 text-[8px] uppercase tracking-[0.1em] text-[#F1E8DD]/62 transition-colors hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD]"
              >
                <MessageCircle className="h-3 w-3" />
                Agendar visita
              </a>
            </div>
          </header>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.35fr_1fr]">
            <div className="mrd-glass relative min-h-[420px] overflow-hidden rounded-[26px] lg:min-h-[560px]">
              <Image
                src="/madreceiba/mapa.webp"
                alt="Mapa de ubicación de Madreceiba entre Mérida y Progreso"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover opacity-90"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07100c]/85 via-transparent to-[#07100c]/28" />
              <div className="absolute inset-0 bg-[#0d3a2b]/18 mix-blend-multiply" />

              <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
                <span className="mrd-pin-pulse relative flex h-4 w-4 items-center justify-center rounded-full bg-[#D33E00] shadow-[0_0_28px_rgba(211,62,0,0.65)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
                <div className="mrd-glass absolute left-1/2 top-7 w-max -translate-x-1/2 rounded-full px-3 py-1.5">
                  <p className="mrd-mono text-[6px] text-[#F1E8DD]/80">
                    Madreceiba · Etapa 1
                  </p>
                </div>
              </div>

              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-[#F1E8DD]/16 bg-[#07100c]/45 px-3 py-1.5 backdrop-blur-md">
                <Compass className="h-3 w-3 text-[#A376E1]" />
                <span className="mrd-mono text-[6px] text-[#F1E8DD]/62">
                  {MADRECEIBA_PROJECT.coordinates.lat.toFixed(4)}° N ·{" "}
                  {Math.abs(MADRECEIBA_PROJECT.coordinates.lng).toFixed(4)}° O
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#07100c]/45 px-3 py-1.5 text-[7px] text-[#F1E8DD]/55 backdrop-blur-md">
                  {MADRECEIBA_PROJECT.addressNote}
                </span>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 rounded-full bg-[#F1E8DD] px-3 py-1.5 text-[7px] font-semibold uppercase tracking-[0.08em] text-[#1b2526]"
                >
                  Google Maps
                  <ArrowUpRight className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="mrd-glass rounded-[24px] p-5">
                <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/32">
                  El desarrollo
                </p>
                <p className="mrd-serif mt-2 text-[30px] leading-[0.95] tracking-[-0.045em]">
                  San Ignacio,
                  <br />
                  <span className="italic text-[#F1E8DD]/66">Mérida.</span>
                </p>
                <p className="mt-2 text-[9px] leading-relaxed text-[#F1E8DD]/42">
                  {MADRECEIBA_PROJECT.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="flex items-center gap-1.5 rounded-full border border-[#F1E8DD]/12 px-2.5 py-1 text-[7px] text-[#F1E8DD]/50">
                    <MapPin className="h-2.5 w-2.5 text-[#D33E00]" />
                    Norte de Mérida
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full border border-[#F1E8DD]/12 px-2.5 py-1 text-[7px] text-[#F1E8DD]/50">
                    <Car className="h-2.5 w-2.5 text-[#A376E1]" />
                    Corredor Mérida–Progreso
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FactCard
                  icon={<Clock3 className="h-3.5 w-3.5" />}
                  value="12 min"
                  label="a Mérida"
                />
                <FactCard
                  icon={<Waves className="h-3.5 w-3.5" />}
                  value="12 min"
                  label="al Puerto de Progreso"
                />
                <FactCard
                  icon={<Palmtree className="h-3.5 w-3.5" />}
                  value="8,000 m²"
                  label="de parques"
                />
                <FactCard
                  icon={<Building2 className="h-3.5 w-3.5" />}
                  value="Dic 2028"
                  label="entrega estimada"
                />
              </div>

              <div className="mrd-glass rounded-[24px] p-5">
                <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/32">
                  Visítanos
                </p>
                <p className="mt-2 text-[10px] font-medium text-[#F1E8DD]/80">
                  {MADRECEIBA_PROJECT.salesOffice}
                </p>
                <p className="mt-1 text-[8px] leading-relaxed text-[#F1E8DD]/38">
                  Atención con cita previa. Escríbenos por WhatsApp para
                  coordinar un recorrido por la Etapa 1.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={WAZE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-full border border-[#F1E8DD]/14 px-3 py-2 text-[7.5px] text-[#F1E8DD]/52 transition-colors hover:border-[#F1E8DD]/30 hover:text-[#F1E8DD]"
                  >
                    <Navigation className="h-2.5 w-2.5" />
                    Waze
                  </a>
                  <button
                    type="button"
                    onClick={onOpenMasterplan}
                    className="flex items-center gap-1.5 rounded-full border border-[#F1E8DD]/14 px-3 py-2 text-[7.5px] text-[#F1E8DD]/52 transition-colors hover:border-[#F1E8DD]/30 hover:text-[#F1E8DD]"
                  >
                    Ver masterplan
                    <ArrowUpRight className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p className="px-1 text-[8px] leading-relaxed text-[#F1E8DD]/22">
            Ubicación y distancias aproximadas. Tiempos de traslado estimados
            en auto y sujetos a condiciones de tráfico. Las etapas 2 a 4 se
            encuentran por confirmar.
          </p>
        </div>
      </div>
    </section>
  );
}

function FactCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="mrd-glass rounded-2xl p-4">
      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F1E8DD]/12 text-[#D33E00]">
        {icon}
      </span>
      <p className="mrd-serif mt-3 text-[24px] leading-none tracking-[-0.05em]">
        {value}
      </p>
      <p className="mrd-mono mt-1.5 text-[5.5px] text-[#F1E8DD]/32">{label}</p>
    </div>
  );
}
