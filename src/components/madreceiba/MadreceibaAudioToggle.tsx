"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useMadreceibaAudio } from "@/context/MadreceibaAudioContext";

interface MadreceibaAudioToggleProps {
  className?: string;
}

export default function MadreceibaAudioToggle({
  className = "",
}: MadreceibaAudioToggleProps) {
  const { playing, toggle } = useMadreceibaAudio();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Silenciar música de fondo" : "Activar música de fondo"}
      title={playing ? "Silenciar música de fondo" : "Activar música de fondo"}
      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-2 text-[7.5px] font-medium uppercase tracking-[0.08em] backdrop-blur-md transition-colors ${
        playing
          ? "border-[#8FC9A8]/35 bg-[#8FC9A8]/10 text-[#BFE3D0] hover:border-[#8FC9A8]/55 hover:bg-[#8FC9A8]/16"
          : "border-[#D33E00]/45 bg-[#D33E00]/14 text-[#F2A07A] hover:border-[#D33E00]/70 hover:bg-[#D33E00]/22"
      } ${className}`}
    >
      {playing ? (
        <Volume2 className="h-3.5 w-3.5 stroke-[1.8]" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 stroke-[1.8]" />
      )}
      <span className="hidden sm:inline">
        {playing ? "Silenciar" : "Activar música"}
      </span>
      {playing ? (
        <span className="relative flex h-1 w-1">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8FC9A8] opacity-60" />
          <span className="relative inline-flex h-1 w-1 rounded-full bg-[#8FC9A8]" />
        </span>
      ) : null}
    </button>
  );
}
