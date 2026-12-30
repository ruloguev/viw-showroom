"use client";

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CASADELTA_LEVELS } from "@/data/casadelta";
import type { CasaDeltaLevel } from "@/types/casadelta.types";

type LevelId = CasaDeltaLevel["id"];

/**
 * Plantas as a game screen: everything fits the viewport, no page
 * scroll. Level tabs switch the plan, the room list sits beside it,
 * tap the plan to zoom.
 */
export default function CasaDeltaPlans() {
  const [levelId, setLevelId] = useState<LevelId>("baja");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState<string | null>("Sala");

  const activeLevel =
    CASADELTA_LEVELS.find((level) => level.id === levelId) ??
    CASADELTA_LEVELS[0];

  useEffect(() => {
    if (!zoomOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setZoomOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [zoomOpen]);

  return (
    <section
      id="plantas"
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#F2ECE3] text-[#1E1A17]"
      aria-label="Plantas de Casa Delta"
    >
      <header className="flex shrink-0 flex-wrap items-end justify-between gap-3 px-5 pb-3 pt-24 sm:px-8 lg:pl-32 lg:pt-28">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-[#E3A857]" />
            <p className="cd-eyebrow text-[#686158]">03 · Plantas</p>
          </div>
          <h1 className="cd-title mt-2 text-[clamp(1.9rem,4vw,3rem)] leading-none">
            Dos niveles, una sola calma.
          </h1>
        </div>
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
                onClick={() => {
                    setLevelId(level.id);
                    setActiveRoom(null);
                  }}
                className={`rounded-full px-4 py-2 text-[0.62rem] font-bold uppercase tracking-[0.14em] transition-all ${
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
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3 px-5 pb-24 sm:px-8 lg:pl-32 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:grid-rows-1 lg:pb-5">
        <aside key={activeLevel.id} className="cd-animate-fade order-2 flex min-h-0 flex-col lg:order-1">
          <p className="cd-mono text-[0.58rem] uppercase tracking-[0.18em] text-[#B97F2E]">
            {activeLevel.label}
          </p>
          <h2 className="cd-title mt-1.5 hidden text-[1.7rem] leading-[1.02] lg:block">
            {activeLevel.title}
          </h2>
          <p className="mt-2 hidden text-[0.86rem] leading-[1.6] text-[#686158] lg:block">
            {activeLevel.description}
          </p>
          <ul className="mt-4 grid min-h-0 grid-cols-2 content-start gap-1.5 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {activeLevel.rooms.map((room, index) => (
              <li key={room.name} className="shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveRoom(activeRoom === room.name ? null : room.name)
                  }
                  aria-pressed={activeRoom === room.name}
                  className={`flex w-full items-center gap-2 rounded-full border px-3 py-1.5 text-left transition-all ${
                    activeRoom === room.name
                      ? "border-[#B97F2E] bg-[#E3A857]/25 shadow-[0_0_16px_rgba(227,168,87,0.45)]"
                      : "border-[#1E1A17]/10 bg-[#FBF8F3]/80 hover:border-[#E3A857]/70"
                  }`}
                >
                  <span className="cd-mono shrink-0 text-[0.52rem] tracking-[0.1em] text-[#B97F2E]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 truncate text-[0.76rem] font-semibold leading-tight">
                    {room.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {activeRoom ? (
            <p className="mt-3 shrink-0 rounded-[12px] border border-[#E3A857]/50 bg-[#FBF8F3] px-3.5 py-2.5 text-[0.78rem] leading-snug text-[#686158]">
              <span className="font-semibold text-[#1E1A17]">{activeRoom}. </span>
              {activeLevel.rooms.find((room) => room.name === activeRoom)?.note}
            </p>
          ) : null}
        </aside>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label={`Ampliar ${activeLevel.label} de Casa Delta`}
          className="group relative order-1 min-h-0 w-full overflow-hidden rounded-[24px] lg:order-2 border border-[#1E1A17]/10 bg-[#FBF8F3] text-left shadow-[0_30px_80px_-40px_rgba(30,26,23,0.5)] transition-colors hover:border-[#E3A857]/60"
        >
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="relative aspect-square" style={{ width: "min(100%, calc(100dvh - 260px))" }}>
              <Image
                key={activeLevel.image}
                src={activeLevel.image}
                alt={`${activeLevel.label} de Casa Delta`}
                fill
                sizes="(min-width: 1024px) 62vw, 92vw"
                className="cd-animate-fade object-contain p-2"
                priority
              />
              {activeLevel.rooms
                .filter((room) => room.zone)
                .map((room) => {
                  const selected = room.name === activeRoom;
                  return (
                    <span
                      key={room.name}
                      aria-hidden="true"
                      className={`pointer-events-none absolute z-10 rounded-[8px] transition-all duration-300 ${
                        selected
                          ? "border-[3px] border-[#9A6414] bg-[#E3A857]/50 shadow-[0_0_0_2px_rgba(242,236,227,0.85),0_0_44px_rgba(227,168,87,0.9),inset_0_0_28px_rgba(227,168,87,0.55)]"
                          : "border border-[#1E1A17]/35 bg-[#F2ECE3]/10"
                      }`}
                      style={{
                        left: `${room.zone!.x}%`,
                        top: `${room.zone!.y}%`,
                        width: `${room.zone!.w}%`,
                        height: `${room.zone!.h}%`,
                      }}
                    />
                  );
                })}
            </span>
          </span>
          <span className="absolute right-3 top-3 flex items-center gap-2 rounded-full border border-[#1E1A17]/12 bg-[#FBF8F3]/85 px-2 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#686158] backdrop-blur-md sm:right-4 sm:top-4 sm:px-3">
            <span className="hidden sm:inline">Toca para ampliar</span>
            <Maximize2 className="h-3.5 w-3.5 text-[#B97F2E] sm:h-3 sm:w-3" aria-hidden="true" />
          </span>
        </button>
      </div>

      {zoomOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              className="cd-animate-fade fixed inset-0 z-[140] flex items-center justify-center bg-[#0E0C0A]/94 p-4 backdrop-blur-md"
              role="dialog"
              aria-modal="true"
              aria-label={`${activeLevel.label} ampliada`}
              onClick={() => setZoomOpen(false)}
            >
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#F2ECE3]/22 bg-[#12100E]/55 text-[#F2ECE3] backdrop-blur-md transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857]"
                aria-label="Cerrar planta ampliada"
              >
                <X className="h-4 w-4" />
              </button>
              <div
                className="relative h-full max-h-[92dvh] w-full max-w-[980px]"
                onClick={(event) => event.stopPropagation()}
              >
                <Image
                  src={activeLevel.image}
                  alt={`${activeLevel.label} de Casa Delta`}
                  fill
                  sizes="94vw"
                  className="rounded-[18px] object-contain"
                />
              </div>
            </div>,
            document.getElementById("casadelta-portal-root") ?? document.body,
          )
        : null}
    </section>
  );
}
