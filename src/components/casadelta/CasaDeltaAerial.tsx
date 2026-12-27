"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { CASADELTA_AERIAL_PINS, CASADELTA_PROJECT } from "@/data/casadelta";
import { whatsappLink } from "@/lib/casadelta";

interface CasaDeltaAerialProps {
  onOpenTour: () => void;
}

export default function CasaDeltaAerial({ onOpenTour }: CasaDeltaAerialProps) {
  const [activePinId, setActivePinId] = useState(
    CASADELTA_AERIAL_PINS[0]?.id ?? "casa",
  );
  const activePin =
    CASADELTA_AERIAL_PINS.find((pin) => pin.id === activePinId) ??
    CASADELTA_AERIAL_PINS[0];

  return (
    <section
      id="aereo"
      className="cd-view bg-[#EFE8DD] text-[#1E1A17]"
      aria-label="Vista aérea de Casa Delta"
    >
      <div className="cd-view-inner">
        <header className="max-w-[760px] border-b border-[#1E1A17]/10 pb-7">
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-[#E3A857]" />
            <p className="cd-eyebrow text-[#686158]">04 · Vista aérea</p>
          </div>
          <h1 className="cd-title mt-3 text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[0.98]">
            La casa y su entorno.
          </h1>
          <p className="mt-4 max-w-[580px] text-[0.96rem] leading-[1.72] text-[#686158]">
            Una lectura cenital del terreno: la casa al centro, la piscina al
            fondo, el patio central como bisagra y el jardín envolviendo todo.
          </p>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start lg:gap-10">
          <div className="relative mx-auto aspect-square w-full max-w-[760px] overflow-hidden rounded-[28px] border border-[#1E1A17]/10 bg-[#D9D0C3] shadow-[0_34px_90px_-46px_rgba(30,26,23,0.55)]">
            <Image
              src="/casadelta/aereo/aereo.webp"
              alt="Vista aérea del terreno y la casa de Casa Delta"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100E]/40 via-transparent to-transparent" />

            <span className="cd-mono absolute left-3 top-3 z-10 rounded-full border border-[#F2ECE3]/20 bg-[#12100E]/55 px-3 py-1.5 text-[0.5rem] uppercase tracking-[0.14em] text-[#F2ECE3]/86 backdrop-blur-md">
              Vista aérea · Casa Delta
            </span>

            {CASADELTA_AERIAL_PINS.map((pin) => {
              const active = pin.id === activePin?.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePinId(pin.id)}
                  aria-pressed={active}
                  aria-label={`${pin.label}: ${pin.description}`}
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                >
                  <span className="relative flex items-center gap-2">
                    <span
                      className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-all duration-300 ${
                        active
                          ? "border-[#E3A857] bg-[#E3A857] text-[#1E1A17]"
                          : "border-[#F2ECE3]/80 bg-[#12100E]/65 text-[#F2ECE3] group-hover:border-[#E3A857]"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {active ? (
                        <span className="cd-pin-pulse absolute inset-0 rounded-full" />
                      ) : null}
                    </span>
                    <span
                      className={`cd-mono whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.5rem] uppercase tracking-[0.12em] backdrop-blur-md transition-all duration-300 ${
                        active
                          ? "border-[#E3A857]/70 bg-[#1E1A17]/88 text-[#F2ECE3]"
                          : "hidden border-[#F2ECE3]/20 bg-[#12100E]/55 text-[#F2ECE3]/82 group-hover:border-[#E3A857]/50 sm:inline-block"
                      }`}
                    >
                      {pin.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-[24px] border border-[#1E1A17]/10 bg-[#FBF8F3] p-5 shadow-[0_22px_60px_-40px_rgba(30,26,23,0.45)] sm:p-6">
              <p className="cd-mono text-[0.54rem] uppercase tracking-[0.18em] text-[#E3A857]">
                Punto seleccionado
              </p>
              <h2 className="cd-title mt-1.5 text-[2rem] leading-none text-[#1E1A17]">
                {activePin?.label ?? CASADELTA_PROJECT.name}
              </h2>
              <p className="mt-3 text-[0.9rem] leading-[1.72] text-[#686158]">
                {activePin?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {CASADELTA_AERIAL_PINS.map((pin, index) => {
                const active = pin.id === activePin?.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setActivePinId(pin.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-3 rounded-[16px] border px-4 py-3 text-left transition-all ${
                      active
                        ? "border-[#1E1A17] bg-[#1E1A17] text-[#F2ECE3]"
                        : "border-[#1E1A17]/10 bg-[#FBF8F3]/70 text-[#1E1A17] hover:border-[#E3A857]/70"
                    }`}
                  >
                    <span
                      className={`cd-mono w-5 text-[0.58rem] tracking-[0.12em] ${
                        active ? "text-[#E3A857]" : "text-[#686158]/70"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[0.82rem] font-semibold">
                      {pin.label}
                    </span>
                    <ArrowRight
                      className={`ml-auto h-3.5 w-3.5 transition-transform ${
                        active
                          ? "translate-x-0.5 text-[#E3A857]"
                          : "text-[#686158]/45"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenTour}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#1E1A17] px-5 py-3 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#F2ECE3] transition-colors hover:bg-[#E3A857] hover:text-[#1E1A17]"
              >
                Recorrer por dentro
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#1E1A17]/16 px-5 py-3 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#1E1A17] transition-colors hover:border-[#E3A857]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Solicitar información
              </a>
            </div>

            <p className="text-[0.68rem] leading-relaxed text-[#686158]/80">
              Imagen aérea ilustrativa del concepto Casa Delta.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
