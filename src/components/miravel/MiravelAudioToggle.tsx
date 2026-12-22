"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useMiravelAudio } from "@/context/MiravelAudioContext";

interface MiravelAudioToggleProps {
  className?: string;
}

export default function MiravelAudioToggle({
  className = "",
}: MiravelAudioToggleProps) {
  const { playing, toggle } = useMiravelAudio();

  return (
    <button
      type="button"
      data-miravel-audio-toggle="true"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={
        playing ? "Silenciar música de Miravel" : "Activar música de Miravel"
      }
      title={playing ? "Silenciar música" : "Activar música"}
      className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] transition-colors ${
        playing
          ? "border-[#D9B777]/55 bg-[#D9B777]/15 text-[#F4EEDF]"
          : "border-[#F4EEDF]/20 bg-[#2B1D1A]/20 text-[#F4EEDF]/70 hover:border-[#D9B777]/45 hover:text-[#F4EEDF]"
      } ${className}`}
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5" strokeWidth={1.8} />
      ) : (
        <VolumeX className="h-3.5 w-3.5" strokeWidth={1.8} />
      )}
      <span className="hidden xl:inline">
        {playing ? "Música activa" : "Música"}
      </span>
      {playing ? (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D9B777] opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#D9B777]" />
        </span>
      ) : null}
    </button>
  );
}
