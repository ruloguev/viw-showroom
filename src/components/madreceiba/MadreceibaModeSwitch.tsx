"use client";

import { BriefcaseBusiness, UserRound } from "lucide-react";
import type { MadreceibaMode } from "@/types/madreceiba.types";

interface MadreceibaModeSwitchProps {
  mode: MadreceibaMode;
  onChange: (mode: MadreceibaMode) => void;
  className?: string;
  /** Hide the text labels on very small screens, keeping the icons. */
  collapseLabels?: boolean;
}

const MODES = [
  { id: "advisor" as const, label: "Asesor", icon: BriefcaseBusiness },
  { id: "client" as const, label: "Cliente", icon: UserRound },
];

export default function MadreceibaModeSwitch({
  mode,
  onChange,
  className = "",
  collapseLabels = false,
}: MadreceibaModeSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Modo de visualización"
      className={`flex items-center gap-0.5 rounded-full border border-[#F1E8DD]/14 bg-[#101b17]/55 p-0.5 backdrop-blur-md ${className}`}
    >
      {MODES.map((option) => {
        const Icon = option.icon;
        const active = mode === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            title={
              option.id === "advisor"
                ? "Modo asesor: precios y controles de inventario"
                : "Modo cliente: sin precios, con cotización por WhatsApp"
            }
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[7.5px] font-medium uppercase tracking-[0.08em] transition-colors ${
              active
                ? "bg-[#F1E8DD] text-[#1b2526]"
                : "text-[#F1E8DD]/45 hover:text-[#F1E8DD]/85"
            }`}
          >
            <Icon className="h-3 w-3 stroke-[1.6]" />
            <span className={collapseLabels ? "hidden sm:inline" : undefined}>
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
