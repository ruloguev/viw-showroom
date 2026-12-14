"use client";

import dynamic from "next/dynamic";
import {
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
  MousePointer2,
  Play,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import MadreceibaLogo from "@/components/madreceiba/MadreceibaLogo";
import { MADRECEIBA_PROJECT } from "@/data/madreceiba";
import { formatArea, formatMxn, whatsappLink } from "@/lib/madreceiba";
import type { LandLot, MadreceibaMode } from "@/types/madreceiba.types";

const Panorama360VR = dynamic(
  () => import("@/components/viewer/Panorama360VR"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0b1410]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#D33E00]" />
          <p className="mrd-mono text-[7px] text-[#F1E8DD]/40">
            Preparando recorrido 360°
          </p>
        </div>
      </div>
    ),
  },
);

type Phase = "intro" | "tour";

interface DreamLotExperienceProps {
  open: boolean;
  lot: LandLot | null;
  mode: MadreceibaMode;
  onClose: () => void;
  onBackToMasterplan: () => void;
  onOpenLot?: (lot: LandLot) => void;
}

const CASA_SCENE =
  MADRECEIBA_PROJECT.scenes.find((scene) => scene.id === "pano-casa") ??
  MADRECEIBA_PROJECT.scenes[0];

export default function DreamLotExperience({
  open,
  lot,
  mode,
  onClose,
  onBackToMasterplan,
  onOpenLot,
}: DreamLotExperienceProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeTimer = useRef<number | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [fading, setFading] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  const clearFadeTimer = useCallback(() => {
    if (fadeTimer.current) {
      window.clearTimeout(fadeTimer.current);
      fadeTimer.current = null;
    }
  }, []);

  const goToTour = useCallback(() => {
    clearFadeTimer();
    setFading(true);
    fadeTimer.current = window.setTimeout(() => {
      setPhase("tour");
      setFading(false);
    }, 420);
  }, [clearFadeTimer]);

  const startVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setNeedsTap(false);
    setVideoFailed(false);
    const playPromise = video.play();
    if (playPromise) {
      playPromise.catch(() => setNeedsTap(true));
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    clearFadeTimer();

    const video = videoRef.current;
    if (video) {
      try {
        video.currentTime = 0;
      } catch {
        // Some browsers block seeking before metadata loads.
      }
      const playPromise = video.play();
      if (playPromise) playPromise.catch(() => setNeedsTap(true));
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      clearFadeTimer();
    };
  }, [clearFadeTimer, onClose, open]);

  if (!open) return null;

  const activeLot = lot ?? null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-[#07100c] text-[#F1E8DD]"
      role="dialog"
      aria-modal="true"
      aria-label="Experiencia Construye tus sueños del lote C1-79"
    >
      {phase === "intro" ? (
        <div className="relative flex h-full w-full flex-col overflow-hidden">
          <div className="absolute inset-0">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src="/madreceiba/anim-casa.mp4"
              poster="/madreceiba/amenities/03-noche.webp"
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              onEnded={goToTour}
              onError={() => {
                setVideoFailed(true);
                setNeedsTap(true);
              }}
              onTimeUpdate={(event) => {
                const video = event.currentTarget;
                if (!video.duration) return;
                setProgress((video.currentTime / video.duration) * 100);
              }}
              onPlay={() => setNeedsTap(false)}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#07100c]/82 via-[#07100c]/22 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07100c]/92 via-transparent to-[#07100c]/60" />
            <div className="absolute inset-0 mrd-grid opacity-[0.12]" />
          </div>

          <header className="relative z-10 flex items-center justify-between gap-4 px-4 pt-4 md:px-7 md:pt-6">
            <div className="flex items-center gap-4">
              <MadreceibaLogo className="h-[20px] w-auto md:h-[24px]" />
              <span className="hidden h-6 w-px bg-[#F1E8DD]/16 sm:block" />
              <p className="mrd-mono hidden text-[6.5px] text-[#F1E8DD]/40 sm:block">
                Etapa 1 · Lote muestra C1-79
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F1E8DD]/18 bg-[#07100c]/35 text-[#F1E8DD]/65 backdrop-blur-md transition-colors hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD]"
              aria-label="Cerrar experiencia"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="relative z-10 flex flex-1 items-center px-5 md:px-7">
            <div className="max-w-[540px]">
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-[#D33E00]" />
                <p className="mrd-mono text-[7px] text-[#F1E8DD]/55">
                  Una casa posible · Visualización
                </p>
              </div>
              <h1 className="mrd-serif mt-4 text-[clamp(2.6rem,6vw,5.4rem)] font-light leading-[0.86] tracking-[-0.06em]">
                Construye
                <br />
                <span className="italic text-[#F1E8DD]/72">tus sueños.</span>
              </h1>
              <p className="mt-4 max-w-[360px] text-[10px] leading-[1.7] text-[#F1E8DD]/48 md:text-[11px]">
                {activeLot
                  ? `${activeLot.code} · ${formatArea(activeLot.areaM2)}${
                      mode === "advisor" && activeLot.listPrice
                        ? ` · ${formatMxn(activeLot.listPrice)}`
                        : ""
                    }. `
                  : ""}
                Mira la animación y recorre en 360° una casa posible para este
                lote.
              </p>
            </div>
          </div>

          <footer className="relative z-10 px-4 pb-5 md:px-7 md:pb-7">
            <div className="flex flex-col gap-4 border-t border-[#F1E8DD]/12 pt-4 md:flex-row md:items-end md:justify-between">
              <div className="flex items-center gap-4">
                <span className="mrd-mono text-[6.5px] text-[#F1E8DD]/35">
                  Animación
                </span>
                <div className="h-px w-[120px] overflow-hidden bg-[#F1E8DD]/16 md:w-[180px]">
                  <div
                    className="h-px bg-[#D33E00] transition-[width] duration-200"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={goToTour}
                  className="flex items-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-2.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
                >
                  Entrar al 360°
                  <ArrowRight className="h-2.5 w-2.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#F1E8DD]/18 px-4 py-2.5 text-[8px] uppercase tracking-[0.1em] text-[#F1E8DD]/55 transition-colors hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD]"
                >
                  Volver
                </button>
              </div>
            </div>
          </footer>

          {needsTap ? (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#07100c]/62 backdrop-blur-[2px]">
              <div className="mrd-glass mx-5 w-full max-w-[360px] rounded-[24px] p-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#F1E8DD]/20 bg-[#F1E8DD]/8">
                  <MousePointer2 className="h-5 w-5 text-[#D33E00]" />
                </span>
                <p className="mrd-serif mt-4 text-[27px] leading-[0.95]">
                  {videoFailed
                    ? "La animación no está disponible."
                    : "Toca para reproducir."}
                </p>
                <p className="mt-2 text-[9px] leading-relaxed text-[#F1E8DD]/45">
                  {videoFailed
                    ? "Puedes ir directo al recorrido inmersivo de la casa concepto."
                    : "Tu navegador pidió un gesto para iniciar el video. También puedes saltarlo."}
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  {videoFailed ? null : (
                    <button
                      type="button"
                      onClick={startVideo}
                      className="flex items-center justify-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#1b2526]"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      Reproducir animación
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={goToTour}
                    className={`flex items-center justify-center gap-2 rounded-full px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.1em] ${
                      videoFailed
                        ? "bg-[#F1E8DD] text-[#1b2526]"
                        : "border border-[#F1E8DD]/18 text-[#F1E8DD]/60"
                    }`}
                  >
                    Ir al recorrido 360°
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div
            className={`pointer-events-none absolute inset-0 z-30 bg-[#07100c] transition-opacity duration-500 ${
              fading ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      ) : (
        <div className="relative h-full w-full overflow-hidden">
          <Panorama360VR
            scenes={[CASA_SCENE]}
            activeSceneId={CASA_SCENE.id}
            onSceneChange={() => undefined}
            projectName="Madreceiba"
            accent="#E8734A"
            eyebrow="Casa concepto · C1-79"
            heading="360°"
            compactUI
          />

          <header className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-4 pt-4 md:px-7 md:pt-6">
            <div className="pointer-events-auto flex items-center gap-3">
              <MadreceibaLogo className="h-[18px] w-auto md:h-[22px]" />
              <span className="hidden h-5 w-px bg-[#F1E8DD]/16 sm:block" />
              <p className="mrd-mono hidden text-[6.5px] text-[#F1E8DD]/40 sm:block">
                Lote muestra · C1-79
              </p>
            </div>
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onBackToMasterplan}
                className="mrd-glass flex h-9 items-center gap-2 rounded-full px-3 text-[7px] font-medium uppercase tracking-[0.08em] text-[#F1E8DD]/85 transition-colors hover:text-[#F1E8DD] sm:px-3.5 sm:text-[8px]"
              >
                <ArrowLeft className="h-3 w-3" />
                Volver al masterplan
              </button>
              {activeLot && onOpenLot ? (
                <button
                  type="button"
                  onClick={() => onOpenLot(activeLot)}
                  className="mrd-glass hidden h-9 items-center gap-2 rounded-full px-3.5 text-[8px] uppercase tracking-[0.1em] text-[#F1E8DD]/62 transition-colors hover:text-[#F1E8DD] sm:flex"
                >
                  Ver ficha
                  <ArrowRight className="h-3 w-3" />
                </button>
              ) : null}
              <a
                href={whatsappLink(
                  "Hola, me interesa el lote C1-79 de Madreceiba Etapa 1. ¿Está disponible?",
                )}
                target="_blank"
                rel="noreferrer"
                className="hidden h-9 items-center rounded-full bg-[#F1E8DD] px-4 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white md:flex"
              >
                Solicitar información
              </a>
              <button
                type="button"
                onClick={onClose}
                className="mrd-glass flex h-9 w-9 items-center justify-center rounded-full text-[#F1E8DD]/65 transition-colors hover:text-[#F1E8DD]"
                aria-label="Cerrar recorrido"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div
            className={`pointer-events-none absolute inset-0 z-50 bg-[#07100c] transition-opacity duration-500 ${
              fading ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      )}
    </div>
  );
}

