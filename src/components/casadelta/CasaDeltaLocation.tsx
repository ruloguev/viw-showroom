"use client";

import { useState } from "react";
import { Flag, HeartPulse, MapPin, ShoppingBag, Trees, Waves } from "lucide-react";

const POINTS = [
  {
    id: "casa",
    label: "Casa Delta",
    x: 52,
    y: 54,
    time: "Aquí",
    note: "Dentro del residencial Piedras Blancas, en calle cerrada con vegetación madura.",
    icon: MapPin,
  },
  {
    id: "golf",
    label: "Club de golf",
    x: 30,
    y: 30,
    time: "5 min",
    note: "Club de golf a las afueras del residencial, con lago y casa club. El verde que se ve desde la terraza.",
    icon: Flag,
  },
  {
    id: "lago",
    label: "Lago",
    x: 22,
    y: 62,
    time: "6 min",
    note: "El lago del club, para caminar al atardecer sin salir de la zona.",
    icon: Waves,
  },
  {
    id: "hospital",
    label: "Hospital premium",
    x: 74,
    y: 28,
    time: "10 min",
    note: "Hospital premium cercano, urgencias y especialidades a minutos de casa.",
    icon: HeartPulse,
  },
  {
    id: "plaza",
    label: "Plaza comercial",
    x: 80,
    y: 72,
    time: "15 min",
    note: "Plaza comercial con restaurantes, cine y servicios, a un cuarto de hora.",
    icon: ShoppingBag,
  },
  {
    id: "bosque",
    label: "Bosque Real",
    x: 62,
    y: 86,
    time: "12 min",
    note: "Zona de Bosque Real, referencia de la zona poniente y su corredor de servicios.",
    icon: Trees,
  },
];

/**
 * Ubicación conceptual: mapa ilustrado de Piedras Blancas con puntos
 * picables. Todo ficticio, como el resto del concepto Casa Delta.
 */
export default function CasaDeltaLocation() {
  const [activeId, setActiveId] = useState("casa");
  const active = POINTS.find((point) => point.id === activeId) ?? POINTS[0];

  return (
    <section
      id="ubicacion"
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#F2ECE3] text-[#1E1A17]"
      aria-label="Ubicación de Casa Delta"
    >
      <header className="flex shrink-0 flex-wrap items-end justify-between gap-3 px-5 pb-3 pt-24 sm:px-8 lg:pl-32 lg:pt-28">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-[#B97F2E]" />
            <p className="cd-eyebrow text-[#686158]">05 · Ubicación</p>
          </div>
          <h1 className="cd-title mt-2 text-[clamp(1.9rem,4vw,3rem)] leading-none">
            Piedras Blancas, junto al golf.
          </h1>
        </div>
        <p className="cd-mono text-[0.58rem] uppercase tracking-[0.16em] text-[#686158]">
          Zona poniente · México
        </p>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1.2fr)_minmax(0,1fr)] gap-3 px-5 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:grid-rows-1 lg:pb-5 lg:pl-32">
        {/* Illustrated map */}
        <div className="relative min-h-0 overflow-hidden rounded-[24px] border border-[#1E1A17]/10 bg-[#E9E2D2] shadow-[0_30px_80px_-40px_rgba(30,26,23,0.5)]">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <rect width="100" height="100" fill="#E9E2D2" />
            <path d="M0 78 C 22 70, 34 84, 52 76 S 84 62, 100 68 L100 100 L0 100 Z" fill="#D8CFB8" />
            <ellipse cx="24" cy="34" rx="26" ry="24" fill="#B9C4A3" />
            <ellipse cx="20" cy="64" rx="12" ry="8" fill="#9DB8C4" />
            <path d="M8 92 C 30 66, 44 58, 52 54 S 74 40, 92 18" stroke="#FBF8F3" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M52 54 C 64 62, 74 68, 86 74" stroke="#FBF8F3" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M52 54 C 58 70, 60 80, 62 92" stroke="#FBF8F3" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M52 54 C 44 46, 36 38, 28 31" stroke="#FBF8F3" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <circle cx="52" cy="54" r="9" fill="none" stroke="#B97F2E" strokeWidth="0.5" strokeDasharray="1.6 1.4" />
            {active.id !== "casa" ? (
              <path
                key={active.id}
                d={`M52 54 Q ${(52 + active.x) / 2} ${Math.min(54, active.y) - 10} ${active.x} ${active.y}`}
                fill="none"
                stroke="#B97F2E"
                strokeWidth="0.7"
                strokeLinecap="round"
                strokeDasharray="0.1 2.2"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="46"
                  to="0"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              </path>
            ) : null}
          </svg>
          <span className="cd-mono absolute left-4 top-4 rounded-full border border-[#1E1A17]/10 bg-[#FBF8F3]/85 px-3 py-1.5 text-[0.54rem] uppercase tracking-[0.14em] text-[#686158] backdrop-blur-md">
            Residencial Piedras Blancas · Mapa ilustrativo
          </span>
          {POINTS.map((point) => {
            const isActive = point.id === activeId;
            if (point.id === "casa") {
              return (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => setActiveId(point.id)}
                  aria-pressed={isActive}
                  aria-label="Casa Delta"
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${point.x}%`, top: `${point.y}%` }}
                >
                  <span
                    className={`flex items-center rounded-full border px-4 py-2 backdrop-blur-md transition-all duration-300 ${
                      isActive
                        ? "border-[#B97F2E] bg-[#1E1A17] shadow-[0_0_26px_rgba(227,168,87,0.6)]"
                        : "border-[#1E1A17]/20 bg-[#FBF8F3]/95 hover:border-[#B97F2E]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        isActive
                          ? "/casadelta/brand/logo-horizontal-lino.svg"
                          : "/casadelta/brand/logo-horizontal-carbon.svg"
                      }
                      alt="Casa Delta"
                      draggable={false}
                      style={{ height: 18, width: "auto" }}
                    />
                  </span>
                </button>
              );
            }
            return (
              <button
                key={point.id}
                type="button"
                onClick={() => setActiveId(point.id)}
                aria-pressed={isActive}
                className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
              >
                <span
                  className={`flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 backdrop-blur-md transition-all duration-300 ${
                    isActive
                      ? "border-[#B97F2E] bg-[#1E1A17] text-[#F2ECE3] shadow-[0_0_22px_rgba(227,168,87,0.55)]"
                      : "border-[#1E1A17]/15 bg-[#FBF8F3]/90 text-[#1E1A17] hover:border-[#B97F2E]"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full ${
                      isActive ? "bg-[#E3A857] text-[#1E1A17]" : "bg-[#1E1A17] text-[#F2ECE3]"
                    }`}
                  >
                    <point.icon className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="whitespace-nowrap text-[0.62rem] font-bold uppercase tracking-[0.1em]">
                    {point.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Point detail + list */}
        <aside className="flex min-h-0 flex-col">
          <div
            key={active.id}
            className="cd-animate-fade shrink-0 rounded-[20px] border border-[#E3A857]/50 bg-[#FBF8F3] p-5"
          >
            <p className="cd-mono text-[0.56rem] uppercase tracking-[0.16em] text-[#B97F2E]">
              {active.time}
            </p>
            <h2 className="cd-title mt-1.5 text-[1.7rem] leading-none">{active.label}</h2>
            <p className="mt-2 text-[0.88rem] leading-[1.65] text-[#686158]">{active.note}</p>
          </div>
          <ul className="mt-3 grid min-h-0 grid-cols-2 content-start gap-1.5 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid-cols-1">
            {POINTS.map((point) => (
              <li key={point.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(point.id)}
                  aria-pressed={point.id === activeId}
                  className={`flex w-full items-center justify-between gap-2 rounded-full border px-3.5 py-2 text-left transition-all ${
                    point.id === activeId
                      ? "border-[#B97F2E] bg-[#E3A857]/25"
                      : "border-[#1E1A17]/10 bg-[#FBF8F3]/80 hover:border-[#E3A857]/70"
                  }`}
                >
                  <span className="truncate text-[0.78rem] font-semibold">{point.label}</span>
                  <span className="cd-mono shrink-0 text-[0.56rem] uppercase tracking-[0.12em] text-[#B97F2E]">
                    {point.time}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 shrink-0 text-[0.68rem] leading-relaxed text-[#686158]/80">
            Ubicación conceptual de Casa Delta dentro del residencial ficticio
            Piedras Blancas, junto a un club de golf cercano a Bosque Real.
          </p>
        </aside>
      </div>
    </section>
  );
}
