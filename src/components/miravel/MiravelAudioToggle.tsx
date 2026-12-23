"use client";

import { Volume1, Volume2, VolumeX } from "lucide-react";
import { useMiravelAudio } from "@/context/MiravelAudioContext";

interface MiravelAudioToggleProps {
  className?: string;
}

export default function MiravelAudioToggle({
  className = "",
}: MiravelAudioToggleProps) {
  const { playing, blocked, toggle } = useMiravelAudio();

  const label = playing
    ? "Silenciar música de Miravel"
    : blocked
      ? "Activar música de Miravel (el navegador la bloqueó hasta tu toque)"
      : "Activar música de Miravel";
  const text = playing
    ? "Música activa"
    : blocked
      ? "Activar música"
      : "Música";

  return (
    <button
      type="button"
      data-miravel-audio-toggle="true"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B777] ${
        playing
          ? "border-[#D9B777]/55 bg-[#D9B777]/15 text-[#F4EEDF]"
          : blocked
            ? "animate-pulse border-[#D9B777]/70 bg-[#D9B777]/20 text-[#F4EEDF] hover:border-[#D9B777]"
            : "border-[#F4EEDF]/20 bg-[#2B1D1A]/20 text-[#F4EEDF]/70 hover:border-[#D9B777]/45 hover:text-[#F4EEDF]"
      } ${className}`}
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
      ) : blocked ? (
        <Volume1 className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
      )}
      <span className={blocked ? "inline" : "hidden xl:inline"}>{text}</span>
      <span className="sr-only" aria-live="polite">
        {playing
          ? "Música sonando"
          : blocked
            ? "Música en espera de tu toque"
            : "Música silenciada"}
      </span>
      {playing ? (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D9B777] opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#D9B777]" />
        </span>
      ) : blocked ? (
        <span
          className="h-1.5 w-1.5 animate-pulse rounded-full border border-[#D9B777]"
          aria-hidden="true"
        />
      ) : null}
    </button>
  );
}
