"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import { MIRAVEL_PLACE_LINE, MIRAVEL_TAGLINE } from "@/components/miravel/MiravelLogo";
import { useMiravelInventory } from "@/context/MiravelInventoryContext";
import { MIRAVEL_PROJECT, MIRAVEL_STATS } from "@/data/miravel";
import { formatNumber, whatsappLink } from "@/lib/miravel";
import type { MiravelView } from "@/types/miravel.types";

interface MiravelFooterProps {
  onNavigate: (view: MiravelView) => void;
}

const FOOTER_LINKS: { view: MiravelView; label: string }[] = [
  { view: "recorrido", label: "Recorrido virtual" },
  { view: "estaciones", label: "Los diez rincones" },
  { view: "masterplan", label: "Plano maestro interactivo" },
  { view: "lotes", label: "Inventario de lotes" },
  { view: "amenidades", label: "Amenidades" },
  { view: "ubicacion", label: "Ubicación" },
];

export default function MiravelFooter({ onNavigate }: MiravelFooterProps) {
  const { lots } = useMiravelInventory();
  const availableCount = lots.filter((lot) => lot.status === "disponible").length;

  return (
    <footer className="relative overflow-hidden bg-[#3F101B] pb-24 text-[#F4EEDF] md:pb-28">
      <div className="mv-topo pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-[360px] w-[360px] rounded-full bg-[#B5893F]/14 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:pl-[100px] lg:pl-[116px] lg:pr-10">
        {/* Closing CTA */}
        <div className="mv-seal-fade grid grid-cols-1 gap-8 border-b border-[#B5893F]/35 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-[820px]">
            <p className="mv-eyebrow text-[#D9B777]">
              Tu siguiente capítulo empieza aquí
            </p>
            <p className="mv-title mt-4 text-[clamp(2rem,5.2vw,4.2rem)] leading-[1.05] text-[#F4EEDF]">
              Crear tus propias historias
              <br />
              <span className="text-[#D9B777]">empieza con un paso.</span>
            </p>
            <p className="mv-body mt-5 max-w-[560px] text-[0.98rem] text-[#F4EEDF]/64">
              Agenda una visita, recorre Miravel en 360° o escríbenos para
              recibir precios, superficies y el plano maestro completo.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 lg:flex-col">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#F4EEDF] px-6 py-3.5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-[#3F101B] transition-colors hover:bg-[#D9B777]"
            >
              <MessageCircle className="h-4 w-4" />
              Solicitar información
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a
              href={`mailto:${MIRAVEL_PROJECT.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F4EEDF]/24 px-6 py-3.5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/78 transition-colors hover:border-[#D9B777] hover:text-[#D9B777]"
            >
              {MIRAVEL_PROJECT.email}
            </a>
          </div>
        </div>

        {/* Footer grid */}
        <div className="grid grid-cols-1 gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="mv-wordmark text-[1.6rem] text-[#F4EEDF]">Miravel</p>
            <p className="mt-2 max-w-[300px] text-[0.54rem] font-bold uppercase leading-[1.7] tracking-[0.18em] text-[#D9B777]/80">
              {MIRAVEL_TAGLINE}
            </p>
            <p className="mt-4 max-w-[280px] text-[0.82rem] leading-relaxed text-[#F4EEDF]/52">
              {MIRAVEL_PROJECT.tagline}
            </p>
          </div>

          <div>
            <p className="mv-eyebrow text-[#D9B777]">Explora</p>
            <ul className="mt-3.5 flex flex-col gap-2 text-[0.86rem] text-[#F4EEDF]/62">
              {FOOTER_LINKS.map((link) => (
                <li key={link.view}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.view)}
                    className="text-left transition-colors hover:text-[#D9B777]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mv-eyebrow text-[#D9B777]">Miravel en cifras</p>
            <dl className="mt-3.5 flex flex-col gap-2.5 text-[0.84rem]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#F4EEDF]/52">Lotes totales</dt>
                <dd className="mv-num font-bold text-[#F4EEDF]">
                  {MIRAVEL_STATS.totalLots}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#F4EEDF]/52">Disponibles</dt>
                <dd className="mv-num font-bold text-[#9DAF8B]">
                  {availableCount}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#F4EEDF]/52">Superficie vendible</dt>
                <dd className="mv-num font-bold text-[#F4EEDF]">
                  {formatNumber(MIRAVEL_STATS.totalAreaM2, {
                    maximumFractionDigits: 1,
                  })}{" "}
                  m²
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#F4EEDF]/52">Rincones</dt>
                <dd className="mv-num font-bold text-[#F4EEDF]">
                  {MIRAVEL_STATS.stationCount} + 5
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <p className="mv-eyebrow text-[#D9B777]">Contacto</p>
            <ul className="mt-3.5 flex flex-col gap-2 text-[0.86rem] text-[#F4EEDF]/62">
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="mv-num transition-colors hover:text-[#D9B777]"
                >
                  {MIRAVEL_PROJECT.whatsappDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${MIRAVEL_PROJECT.email}`}
                  className="transition-colors hover:text-[#D9B777]"
                >
                  {MIRAVEL_PROJECT.email}
                </a>
              </li>
              <li className="pt-1 text-[#F4EEDF]/42">
                {MIRAVEL_PLACE_LINE}
              </li>
            </ul>
          </div>
        </div>

        {/* Legal note */}
        <div className="mv-seal-fade mv-seal-fade-late flex flex-col gap-3 border-t border-[#B5893F]/28 py-6 text-[0.7rem] leading-relaxed text-[#F4EEDF]/38 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[860px]">
            Miravel es un proyecto conceptual de demostración. La ubicación es
            ficticia, inspirada en el entorno del Popocatépetl. Superficies,
            disponibilidad, precios y modelo financiero son estimaciones de
            showroom sujetas a verificación y no constituyen una oferta
            vinculante.
          </p>
          <div className="shrink-0 text-left sm:text-right">
            <p className="font-bold uppercase tracking-[0.18em] text-[#D9B777]/55">
              © 2026 Miravel
            </p>
            <p className="mt-1 text-[0.62rem] tracking-[0.06em] text-[#F4EEDF]/42">
              Concepto imaginado · Tecnología diseñada por{" "}
              <span className="mv-seal-mark" role="img" aria-label="ULTEA">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/ultea-wordmark.svg" alt="ULTEA" />
              </span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
