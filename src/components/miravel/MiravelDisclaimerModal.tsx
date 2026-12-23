"use client";

import { AlertCircle, Check, Gamepad2, LoaderCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MIRAVEL_AUDIO_SRC } from "@/context/MiravelAudioContext";
import { MIRAVEL_VIDEOS } from "@/data/miravel";

interface MiravelDisclaimerModalProps {
  open: boolean;
  /** When true, preloads critical hero clips + audio before enabling entry. */
  requirePreload?: boolean;
  /** Fires when user confirms/enters (ideal user gesture to unlock audio). */
  onClose: () => void;
  /** Optional callback once preloading finishes so caller knows assets are warm. */
  onPreloadComplete?: () => void;
}

export const MIRAVEL_DISCLAIMER_STORAGE_KEY = "viw-miravel-disclaimer-v1";

const NOTES = [
  {
    title: "Proyecto conceptual:",
    body: "Miravel es un ejercicio de showroom. La ubicación es ficticia, inspirada en una experiencia residencial temática en los bosques de la falda del volcán; no corresponde a un desarrollo real ni a un predio en venta.",
  },
  {
    title: "Superficies y plano:",
    body: "Las áreas de los 45 lotes provienen del cuadro del plano conceptual y están sujetas a verificación topográfica. El masterplan es ilustrativo.",
  },
  {
    title: "Precios y disponibilidad:",
    body: "Los precios, multiplicadores, estatus y el modelo financiero son estimaciones de demostración en pesos mexicanos. No constituyen una oferta vinculante ni una cotización.",
  },
  {
    title: "Recorrido virtual y medios:",
    body: "Las panorámicas, cortos y galería de amenidades son material ilustrativo del concepto Miravel. El inventario puede ajustarse desde el panel de inventario durante la sesión.",
  },
];

const PRELOAD_TIMEOUT_MS = 14000;

export default function MiravelDisclaimerModal({
  open,
  requirePreload = false,
  onClose,
  onPreloadComplete,
}: MiravelDisclaimerModalProps) {
  const [progress, setProgress] = useState(requirePreload ? 0 : 100);
  const [ready, setReady] = useState(!requirePreload);
  const [statusLabel, setStatusLabel] = useState(
    requirePreload ? "Cargando experiencia..." : "Experiencia lista",
  );
  const startedPreloadRef = useRef(false);

  useEffect(() => {
    if (!open || !requirePreload || startedPreloadRef.current) return;
    startedPreloadRef.current = true;

    let cancelled = false;
    const assets: Array<{
      id: string;
      type: "video" | "audio";
      src: string;
      critical: boolean;
      label: string;
    }> = [
      ...MIRAVEL_VIDEOS.map((video, index) => ({
        id: video.id,
        type: "video" as const,
        src: video.src,
        critical: index === 0,
        label: video.label,
      })),
      {
        id: "audio",
        type: "audio" as const,
        src: MIRAVEL_AUDIO_SRC,
        critical: true,
        label: "Audio",
      },
    ];

    const assetProgress = new Map<string, number>();
    assets.forEach((asset) => assetProgress.set(asset.id, 0));

    const cleanupFns: Array<() => void> = [];
    let completed = false;

    const finish = () => {
      if (cancelled || completed) return;
      completed = true;
      setProgress(100);
      setReady(true);
      setStatusLabel("Experiencia lista");
      onPreloadComplete?.();
    };

    const updateProgress = () => {
      if (cancelled || completed) return;
      const values = Array.from(assetProgress.values());
      const average =
        values.reduce((sum, val) => sum + val, 0) / Math.max(1, values.length);
      const rounded = Math.min(99, Math.round(average));
      setProgress((prev) => Math.max(prev, rounded));
      if (values.every((val) => val >= 100)) {
        finish();
      }
    };

    assets.forEach((asset) => {
      if (asset.type === "video") {
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.preload = asset.critical ? "auto" : "metadata";
        video.src = asset.src;

        const markDone = () => {
          assetProgress.set(asset.id, 100);
          updateProgress();
        };
        const markPartial = (value: number) => {
          const current = assetProgress.get(asset.id) ?? 0;
          if (value > current) {
            assetProgress.set(asset.id, value);
            updateProgress();
          }
        };

        const onLoadStart = () => markPartial(15);
        const onLoadedMeta = () => {
          if (asset.critical) {
            markPartial(45);
          } else {
            markDone();
          }
        };
        const onProgress = () => {
          if (video.buffered.length > 0 && video.duration > 0) {
            const bufferedEnd = video.buffered.end(video.buffered.length - 1);
            const pct = Math.min(95, (bufferedEnd / video.duration) * 100);
            markPartial(pct);
          }
        };
        const onCanPlay = () => markDone();
        const onError = () => markDone();

        video.addEventListener("loadstart", onLoadStart);
        video.addEventListener("loadedmetadata", onLoadedMeta);
        video.addEventListener("progress", onProgress);
        video.addEventListener("canplay", onCanPlay);
        video.addEventListener("canplaythrough", onCanPlay);
        video.addEventListener("error", onError);
        video.load();

        cleanupFns.push(() => {
          video.removeEventListener("loadstart", onLoadStart);
          video.removeEventListener("loadedmetadata", onLoadedMeta);
          video.removeEventListener("progress", onProgress);
          video.removeEventListener("canplay", onCanPlay);
          video.removeEventListener("canplaythrough", onCanPlay);
          video.removeEventListener("error", onError);
          video.src = "";
        });
      } else {
        const audio = new Audio();
        audio.preload = "auto";
        audio.src = asset.src;

        const markDone = () => {
          assetProgress.set(asset.id, 100);
          updateProgress();
        };
        const markPartial = (value: number) => {
          const current = assetProgress.get(asset.id) ?? 0;
          if (value > current) {
            assetProgress.set(asset.id, value);
            updateProgress();
          }
        };

        const onLoadStart = () => markPartial(20);
        const onLoadedMeta = () => markPartial(55);
        const onProgress = () => {
          if (audio.buffered.length > 0 && audio.duration > 0) {
            const bufferedEnd = audio.buffered.end(audio.buffered.length - 1);
            const pct = Math.min(95, (bufferedEnd / audio.duration) * 100);
            markPartial(pct);
          }
        };
        const onCanPlay = () => markDone();
        const onError = () => markDone();

        audio.addEventListener("loadstart", onLoadStart);
        audio.addEventListener("loadedmetadata", onLoadedMeta);
        audio.addEventListener("progress", onProgress);
        audio.addEventListener("canplay", onCanPlay);
        audio.addEventListener("canplaythrough", onCanPlay);
        audio.addEventListener("error", onError);
        audio.load();

        cleanupFns.push(() => {
          audio.removeEventListener("loadstart", onLoadStart);
          audio.removeEventListener("loadedmetadata", onLoadedMeta);
          audio.removeEventListener("progress", onProgress);
          audio.removeEventListener("canplay", onCanPlay);
          audio.removeEventListener("canplaythrough", onCanPlay);
          audio.removeEventListener("error", onError);
          audio.src = "";
        });
      }
    });

    // Smooth incremental ramp while waiting so the bar always feels alive
    const rampTimer = window.setInterval(() => {
      if (cancelled || completed) return;
      setProgress((prev) => (prev < 82 ? prev + 2 : prev));
    }, 280);

    // Safety fallback so slow/offline networks never trap the user
    const fallbackTimer = window.setTimeout(() => {
      finish();
    }, PRELOAD_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.clearInterval(rampTimer);
      window.clearTimeout(fallbackTimer);
      cleanupFns.forEach((fn) => fn());
    };
  }, [onPreloadComplete, open, requirePreload]);

  useEffect(() => {
    if (!open) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && ready) onClose();
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, open, ready]);

  if (!open) return null;

  const canDismiss = !requirePreload || ready;
  const totalSegments = 20;
  const filledSegments = Math.round((progress / 100) * totalSegments);

  return (
    <div
      className="mv-animate-fade fixed inset-0 z-[130] flex items-center justify-center bg-[#12050A]/86 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mv-disclaimer-title"
      onClick={() => {
        if (canDismiss) onClose();
      }}
    >
      <div
        className="mv-animate-modal mv-scrollbar relative max-h-[calc(100dvh-2rem)] w-full max-w-[500px] overflow-y-auto rounded-[26px] border border-[#B5893F]/45 bg-[#2B0D15] p-5 text-[#F4EEDF] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.92)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-[#D9B777]" />
              <p className="mv-eyebrow text-[0.52rem] text-[#D9B777]/80">
                Miravel · Aviso importante
              </p>
            </div>
            <h2
              id="mv-disclaimer-title"
              className="mv-title mt-2.5 text-[1.75rem] leading-[1.05] sm:text-[2rem]"
            >
              Información{" "}
              <span className="text-[#D9B777]">ilustrativa.</span>
            </h2>
          </div>

          {canDismiss ? (
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4EEDF]/16 text-[#F4EEDF]/65 transition-colors hover:border-[#D9B777]/55 hover:text-[#D9B777]"
              aria-label="Cerrar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <ul className="mt-4 flex flex-col gap-2.5 border-y border-[#B5893F]/24 py-4 text-[0.81rem] leading-[1.6] text-[#F4EEDF]/74">
          {NOTES.map((note) => (
            <li key={note.title} className="flex items-start gap-2.5">
              <AlertCircle className="mt-1 h-3.5 w-3.5 shrink-0 text-[#D9B777]" />
              <span>
                <strong className="font-bold text-[#F4EEDF]">
                  {note.title}
                </strong>{" "}
                {note.body}
              </span>
            </li>
          ))}
        </ul>

        {requirePreload ? (
          <div className="mt-4 rounded-2xl border border-[#B5893F]/30 bg-[#1B070D]/75 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {ready ? (
                  <Check className="h-3.5 w-3.5 text-[#9DAF8B]" />
                ) : (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin text-[#D9B777]" />
                )}
                <p className="mv-eyebrow text-[0.54rem] tracking-[0.2em] text-[#D9B777]">
                  {statusLabel}
                </p>
              </div>
              <span className="mv-num inline-flex items-center gap-1.5 text-[0.7rem] font-bold text-[#F4EEDF]">
                <Gamepad2 className="h-3 w-3 text-[#D9B777]/70" />
                {progress}%
              </span>
            </div>

            {/* Video-game style segmented progress bar */}
            <div
              className="mt-2.5 grid grid-cols-20 gap-[3px] rounded-md border border-[#D9B777]/35 bg-[#120408] p-1"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Cargando experiencia"
            >
              {Array.from({ length: totalSegments }).map((_, idx) => {
                const filled = idx < filledSegments;
                return (
                  <span
                    key={idx}
                    className={`h-2.5 rounded-[2px] transition-all duration-200 ${
                      filled
                        ? ready
                          ? "bg-[#9DAF8B] shadow-[0_0_8px_rgba(157,175,139,0.65)]"
                          : "bg-gradient-to-b from-[#F4EEDF] via-[#D9B777] to-[#B5893F] shadow-[0_0_8px_rgba(217,183,119,0.55)]"
                        : "bg-[#F4EEDF]/8"
                    }`}
                  />
                );
              })}
            </div>

            <p className="mt-2 text-[0.64rem] text-[#F4EEDF]/45">
              {ready
                ? "Clips de portada y música ambiente preparados."
                : "Precargando clips de portada y pista de audio…"}
            </p>
          </div>
        ) : null}

        <button
          type="button"
          disabled={!canDismiss}
          onClick={onClose}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] transition-all ${
            canDismiss
              ? "bg-[#F4EEDF] text-[#3F101B] hover:bg-[#D9B777] shadow-[0_12px_30px_-10px_rgba(217,183,119,0.45)]"
              : "cursor-not-allowed border border-[#B5893F]/28 bg-[#1B070D]/60 text-[#F4EEDF]/38"
          }`}
        >
          {canDismiss ? (
            <>
              <Check className="h-3.5 w-3.5" />
              {requirePreload ? "Entrar a Miravel" : "Entendido, continuar"}
            </>
          ) : (
            <>
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              Preparando experiencia…
            </>
          )}
        </button>
      </div>
    </div>
  );
}
