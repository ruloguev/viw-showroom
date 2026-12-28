"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  DoorOpen,
  Images,
  Info,
  Moon,
  Sun,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import CasaDeltaAudioToggle from "@/components/casadelta/CasaDeltaAudioToggle";
import CasaDeltaLogo from "@/components/casadelta/CasaDeltaLogo";
import { CASADELTA_NAV_ITEMS } from "@/components/casadelta/CasaDeltaSideRail";
import { CASADELTA_FACADE, CASADELTA_STATS } from "@/data/casadelta";
import { whatsappLink } from "@/lib/casadelta";
import type {
  CasaDeltaTimeOfDay,
  CasaDeltaView,
} from "@/types/casadelta.types";

interface CasaDeltaLobbyProps {
  onStartTour: () => void;
  onExploreGallery: () => void;
  onNavigate: (view: CasaDeltaView) => void;
  onOpenCover: () => void;
  onOpenInfo: () => void;
}

export default function CasaDeltaLobby({
  onStartTour,
  onExploreGallery,
  onNavigate,
  onOpenCover,
  onOpenInfo,
}: CasaDeltaLobbyProps) {
  const [timeOfDay, setTimeOfDay] = useState<CasaDeltaTimeOfDay>("day");
  const isDay = timeOfDay === "day";

  return (
    <section
      id="inicio"
      aria-label="Inicio · Fachada de Casa Delta"
      className="relative flex min-h-dvh flex-col overflow-hidden bg-[#1E1A17] text-[#F2ECE3] lg:h-dvh lg:min-h-[640px]"
    >
      {/* The facade unfolds from the center when the visitor arrives at Inicio */}
      <div
        className="cd-facade-unfold absolute inset-0"
        aria-hidden="true"
      >
        <Image
          src={CASADELTA_FACADE.day}
          alt=""
          fill
          preload
          sizes="100vw"
          className={`object-cover object-[64%_center] transition-[opacity,transform] duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:object-center ${
            isDay ? "scale-100 opacity-100" : "scale-[1.035] opacity-0"
          }`}
        />
        <Image
          src={CASADELTA_FACADE.night}
          alt=""
          fill
          loading="eager"
          sizes="100vw"
          className={`object-cover object-[64%_center] transition-[opacity,transform] duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:object-center ${
            isDay ? "scale-[1.035] opacity-0" : "scale-100 opacity-100"
          }`}
        />
        <div className="cd-hero-shade absolute inset-0" data-mode={timeOfDay} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#12100E] via-[#12100E]/55 to-transparent" />
      </div>
      <div
        className="cd-facade-seam pointer-events-none absolute inset-y-0 left-1/2 z-[5] w-px bg-[#E3A857]/70"
        aria-hidden="true"
      />

      {/* Top bar over the facade lobby */}
      <header className="absolute inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-5 lg:px-10">
        <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-3">
          <CasaDeltaLogo variant="lino" height={30} responsive />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label="Vista de fachada: día o noche"
              className="flex items-center rounded-full border border-[#F2ECE3]/20 bg-[#12100E]/58 p-1 backdrop-blur-xl"
            >
              <button
                type="button"
                onClick={() => setTimeOfDay("day")}
                aria-label="Ver fachada de día"
                aria-pressed={isDay}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] transition-all duration-300 sm:px-3 ${
                  isDay
                    ? "bg-[#F2ECE3] text-[#1E1A17]"
                    : "text-[#F2ECE3]/70 hover:text-[#F2ECE3]"
                }`}
              >
                <Sun className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                <span className="hidden sm:inline">Día</span>
              </button>
              <button
                type="button"
                onClick={() => setTimeOfDay("night")}
                aria-label="Ver fachada de noche"
                aria-pressed={!isDay}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] transition-all duration-300 sm:px-3 ${
                  !isDay
                    ? "bg-[#E3A857] text-[#1E1A17]"
                    : "text-[#F2ECE3]/70 hover:text-[#F2ECE3]"
                }`}
              >
                <Moon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                <span className="hidden sm:inline">Noche</span>
              </button>
            </div>

            <CasaDeltaAudioToggle />

            <button
              type="button"
              onClick={onOpenCover}
              aria-label="Volver a la portada"
              title="Portada"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#F2ECE3]/22 bg-[#12100E]/40 px-3 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#F2ECE3]/70 backdrop-blur-xl transition-colors hover:border-[#E3A857]/60 hover:text-[#E3A857]"
            >
              <DoorOpen className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              <span className="hidden sm:inline">Portada</span>
            </button>

            <button
              type="button"
              onClick={onOpenInfo}
              aria-label="Aviso importante"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#F2ECE3]/22 bg-[#12100E]/40 px-3 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#F2ECE3]/70 backdrop-blur-xl transition-colors hover:border-[#E3A857]/60 hover:text-[#E3A857] sm:px-3.5"
            >
              <Info className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              <span className="hidden sm:inline">Aviso</span>
            </button>
          </div>
        </div>
      </header>

      {/* Lobby content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-end px-4 pb-8 pt-28 sm:px-6 sm:pb-28 lg:px-10 lg:pb-32 lg:pt-32">
        <div className="max-w-[760px]">
          <div className="cd-animate-rise flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="hidden h-px w-8 bg-[#E3A857] sm:block" />
            <p className="cd-eyebrow text-[0.62rem] text-[#E3A857]">
              Casa Delta · Recepción
            </p>
            <span className="hidden h-1 w-1 rounded-full bg-[#E3A857]/70 sm:block" />
            <p className="cd-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#F2ECE3]/66">
              Fachada · {isDay ? "Día" : "Noche"}
            </p>
          </div>

          <h1 className="cd-title cd-animate-rise cd-delay-1 mt-4 text-[clamp(2.9rem,7.4vw,6.1rem)] leading-[0.94] text-[#F2ECE3] [text-shadow:0_2px_22px_rgba(10,8,6,0.45)]">
            La casa
            <br />
            <span className="text-[#E3A857]">te recibe.</span>
          </h1>

          <p className="cd-animate-rise cd-delay-2 mt-4 max-w-[560px] text-[0.96rem] leading-[1.72] text-[#F2ECE3]/86 [text-shadow:0_1px_14px_rgba(10,8,6,0.55)] sm:text-[1.04rem]">
            Estás en la recepción de Casa Delta. Cambia la fachada entre día y
            noche y observa cómo la piedra y la madera cambian de carácter;
            desde aquí puedes entrar al recorrido 360°, la galería o los planos.
          </p>

          <div className="cd-animate-rise cd-delay-3 mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onStartTour}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#F2ECE3] px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#1E1A17] shadow-[0_14px_38px_-14px_rgba(0,0,0,0.65)] transition-colors hover:bg-[#E3A857] sm:px-6 sm:py-3.5"
            >
              Iniciar recorrido
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1E1A17] text-[#F2ECE3] transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-3 w-3" />
              </span>
            </button>

            <button
              type="button"
              onClick={onExploreGallery}
              className="inline-flex items-center gap-2 rounded-full border border-[#F2ECE3]/30 bg-[#12100E]/30 px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3]/90 backdrop-blur-sm transition-colors hover:border-[#E3A857]/70 hover:text-[#F2ECE3] sm:px-6 sm:py-3.5"
            >
              <Images className="h-3.5 w-3.5" aria-hidden="true" />
              Ver galería
            </button>

            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-1.5 px-2 py-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#E3A857] transition-colors hover:text-[#F2ECE3]"
            >
              Solicitar información
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <dl className="cd-animate-rise cd-delay-4 mt-7 grid max-w-[560px] grid-cols-2 gap-x-6 gap-y-4 border-t border-[#F2ECE3]/20 pt-4 [text-shadow:0_1px_12px_rgba(10,8,6,0.55)] sm:grid-cols-4">
            {CASADELTA_STATS.map((stat) => (
              <LobbyStat key={stat.label} value={stat.value} label={stat.label} />
            ))}
            <LobbyStat
              value={isDay ? "Día" : "Noche"}
              label="vista de fachada"
              accent
            />
          </dl>
        </div>
      </div>

      {/* Lobby module dock: in normal flow on mobile so it never sits below the fold */}
      <div className="relative z-30 mt-auto px-3 pb-4 sm:absolute sm:inset-x-0 sm:bottom-6 sm:px-6 sm:pb-0">
        <div className="mx-auto flex max-w-[720px] items-center justify-center gap-1 rounded-[22px] border border-[#F2ECE3]/16 bg-[#12100E]/64 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.42)] backdrop-blur-2xl">
          <button
            type="button"
            aria-current="page"
            title="Inicio · Fachada"
            className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[16px] bg-[#F2ECE3] px-1 py-2 text-[#1E1A17] sm:flex-none sm:px-3.5"
          >
            <Building2 className="h-[15px] w-[15px] stroke-[1.5]" aria-hidden="true" />
            <span className="cd-mono max-w-full truncate text-[0.44rem] uppercase tracking-[0.08em] sm:text-[0.5rem] sm:tracking-[0.12em]">
              Inicio
            </span>
          </button>

          {CASADELTA_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[16px] px-1 py-2 text-[#F2ECE3]/62 transition-all hover:bg-[#F2ECE3]/10 hover:text-[#F2ECE3] sm:flex-none sm:px-3.5"
                aria-label={item.label}
                title={item.label}
              >
                <Icon className="h-[15px] w-[15px] stroke-[1.5]" aria-hidden="true" />
                <span className="cd-mono max-w-full truncate text-[0.44rem] uppercase tracking-[0.08em] sm:text-[0.5rem] sm:tracking-[0.12em]">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="pointer-events-none absolute bottom-2 left-1/2 z-20 hidden -translate-x-1/2 text-[0.46rem] uppercase tracking-[0.22em] text-[#F2ECE3]/30 lg:block">
        Concepto y tecnología · viw by Ultea
      </p>
    </section>
  );
}

function LobbyStat({
  value,
  label,
  accent = false,
}: {
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span
          className={`cd-num cd-title text-[1.65rem] font-medium leading-none sm:text-[1.9rem] ${
            accent ? "text-[#E3A857]" : "text-[#F2ECE3]"
          }`}
        >
          {value}
        </span>
        <span className="mt-1.5 block text-[0.56rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3]/66">
          {label}
        </span>
      </dd>
    </div>
  );
}
