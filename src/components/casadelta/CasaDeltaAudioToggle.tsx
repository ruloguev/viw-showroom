"use client";

import { Volume1, Volume2, VolumeX } from "lucide-react";
import { useCasaDeltaAudio } from "@/context/CasaDeltaAudioContext";

interface CasaDeltaAudioToggleProps {
  className?: string;
}

export default function CasaDeltaAudioToggle({
  className = "",
}: CasaDeltaAudioToggleProps) {
  const { playing, blocked, toggle } = useCasaDeltaAudio();

  const label = playing
    ? "Silenciar música de Casa Delta"
    : blocked
      ? "Activar música de Casa Delta (el navegador la bloqueó hasta tu toque)"
      : "Activar música de Casa Delta";

  return (
    <button
      type="button"
      data-casadelta-audio-toggle="true"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 items-center gap-2 rounded-full border px-3 text-[0.62rem] font-bold uppercase tracking-[0.14em] backdrop-blur-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3A857] ${
        playing
          ? "border-[#E3A857]/60 bg-[#E3A857]/16 text-[#F2ECE3]"
          : blocked
            ? "border-[#E3A857]/45 bg-[#1E1A17]/45 text-[#F2ECE3] hover:border-[#E3A857]/75"
            : "border-[#F2ECE3]/22 bg-[#1E1A17]/40 text-[#F2ECE3]/72 hover:border-[#E3A857]/50 hover:text-[#F2ECE3]"
      } ${className}`}
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
      ) : blocked ? (
        <Volume1 className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
      )}
      <span className="hidden sm:inline">
        {playing ? "Música" : blocked ? "Activar" : "Música"}
      </span>
      {playing ? (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E3A857] opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E3A857]" />
        </span>
      ) : blocked ? (
        <span
          className="h-1.5 w-1.5 animate-pulse rounded-full border border-[#E3A857]"
          aria-hidden="true"
        />
      ) : null}
    </button>
  );
}
