"use client";

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CASADELTA_LEVELS } from "@/data/casadelta";
import type { CasaDeltaLevel } from "@/types/casadelta.types";

type LevelId = CasaDeltaLevel["id"];

export default function CasaDeltaPlans() {
  const [levelId, setLevelId] = useState<LevelId>("baja");
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeLevel =
    CASADELTA_LEVELS.find((level) => level.id === levelId) ??
    CASADELTA_LEVELS[0];

  useEffect(() => {
    if (!zoomOpen) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setZoomOpen(false);
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [zoomOpen]);

  return (
    <section
      id="planos"
      className="cd-view bg-[#F2ECE3] text-[#1E1A17]"
      aria-label="Planos de Casa Delta"
    >
      <div className="cd-view-inner">
        <header className="max-w-[760px] border-b border-[#1E1A17]/10 pb-7">
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-[#E3A857]" />
            <p className="cd-eyebrow text-[#686158]">03 · Planos</p>
          </div>
          <h1 className="cd-title mt-3 text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[0.98]">
            Dos niveles, una sola calma.
          </h1>
          <p className="mt-4 max-w-[580px] text-[0.96rem] leading-[1.72] text-[#686158]">
            Recorre la distribución de Casa Delta planta por planta y consulta
            cada espacio en la lista. Toca el plano para ampliarlo.
          </p>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-start lg:gap-10">
          <aside className="flex flex-col gap-5">
            <div
              className="flex gap-1 rounded-full border border-[#1E1A17]/10 bg-[#FBF8F3] p-1"
              role="tablist"
              aria-label="Nivel de la casa"
            >
              {CASADELTA_LEVELS.map((level) => {
                const active = level.id === levelId;
                return (
                  <button
                    key={level.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setLevelId(level.id)}
                    className={`flex-1 rounded-full px-4 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] transition-all ${
                      active
                        ? "bg-[#1E1A17] text-[#F2ECE3]"
                        : "text-[#686158] hover:text-[#1E1A17]"
                    }`}
                  >
                    {level.label}
                  </button>
                );
              })}
            </div>

            <div key={activeLevel.id} className="cd-animate-fade">
              <p className="cd-mono text-[0.58rem] uppercase tracking-[0.18em] text-[#E3A857]">
                {activeLevel.label}
              </p>
              <h2 className="cd-title mt-1.5 text-[2rem] leading-[1.02] text-[#1E1A17]">
                {activeLevel.title}
              </h2>
              <p className="mt-3 text-[0.88rem] leading-[1.7] text-[#686158]">
                {activeLevel.description}
              </p>

              <ul className="mt-5 flex flex-col gap-2">
                {activeLevel.rooms.map((room, index) => (
                  <li
                    key={room.name}
                    className="flex items-start gap-3 rounded-[14px] border border-[#1E1A17]/8 bg-[#FBF8F3]/75 px-3.5 py-2.5"
                  >
                    <span className="cd-mono mt-0.5 w-5 shrink-0 text-[0.56rem] tracking-[0.12em] text-[#E3A857]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.82rem] font-semibold leading-tight text-[#1E1A17]">
                        {room.name}
                      </span>
                      <span className="mt-0.5 block text-[0.7rem] leading-snug text-[#686158]">
                        {room.note}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="cd-mono text-[0.58rem] uppercase tracking-[0.16em] text-[#686158]">
                {activeLevel.label}
              </p>
              <span className="hidden items-center gap-2 text-[0.62rem] uppercase tracking-[0.14em] text-[#686158]/80 sm:flex">
                Toca para ampliar
                <Maximize2
                  className="h-3 w-3 text-[#E3A857]"
                  aria-hidden="true"
                />
              </span>
            </div>

            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={`Ampliar ${activeLevel.label} de Casa Delta`}
              className="group relative mx-auto block aspect-square w-full max-w-[780px] overflow-hidden rounded-[26px] border border-[#1E1A17]/10 bg-[#FBF8F3] text-left shadow-[0_30px_80px_-40px_rgba(30,26,23,0.5)] transition-colors hover:border-[#E3A857]/60"
            >
              <Image
                key={activeLevel.image}
                src={activeLevel.image}
                alt={`${activeLevel.label} de Casa Delta`}
                fill
                sizes="(min-width: 1024px) 54vw, 100vw"
                className="cd-animate-fade object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full border border-[#F2ECE3]/20 bg-[#12100E]/65 px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#F2ECE3] backdrop-blur-md">
                <Maximize2 className="h-3 w-3 text-[#E3A857]" aria-hidden="true" />
                Ampliar
              </span>
            </button>
          </div>
        </div>
      </div>

      {zoomOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              className="cd-animate-fade fixed inset-0 z-[140] flex flex-col bg-[#0E0C0A]/95 px-3 py-4 backdrop-blur-md"
              role="dialog"
              aria-modal="true"
              aria-label={`${activeLevel.label} ampliada de Casa Delta`}
              onClick={() => setZoomOpen(false)}
            >
              <div
                className="relative z-20 mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-2"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex gap-1 rounded-full border border-[#F2ECE3]/14 bg-[#12100E]/60 p-1">
                  {CASADELTA_LEVELS.map((level) => {
                    const active = level.id === levelId;
                    return (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => setLevelId(level.id)}
                        aria-pressed={active}
                        className={`rounded-full px-3 py-2 text-[0.58rem] font-bold uppercase tracking-[0.12em] transition-colors ${
                          active
                            ? "bg-[#F2ECE3] text-[#1E1A17]"
                            : "text-[#F2ECE3]/64 hover:text-[#F2ECE3]"
                        }`}
                      >
                        {level.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F2ECE3]/20 bg-[#12100E]/55 text-[#F2ECE3] transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857]"
                  aria-label="Cerrar plano ampliado"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="flex flex-1 items-center justify-center py-3"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="relative aspect-square h-[min(calc(100dvh-92px),92vw)] max-h-[calc(100dvh-92px)] max-w-[calc(100vw-24px)] overflow-hidden rounded-[20px] border border-[#F2ECE3]/12 bg-black/40 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
                  <Image
                    key={activeLevel.image}
                    src={activeLevel.image}
                    alt={`${activeLevel.label} de Casa Delta`}
                    fill
                    sizes="90vw"
                    className="cd-animate-fade object-contain"
                  />
                </div>
              </div>
            </div>,
            document.getElementById("casadelta-portal-root") ?? document.body,
          )
        : null}
    </section>
  );
}
