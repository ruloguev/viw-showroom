"use client";

import { Home, SlidersHorizontal } from "lucide-react";
import { MADRECEIBA_NAV } from "@/components/madreceiba/nav-items";
import type { LandView, MadreceibaMode } from "@/types/madreceiba.types";

interface MadreceibaNavProps {
  activeView: LandView;
  mode: MadreceibaMode;
  onChange: (view: LandView) => void;
  onOpenLobby: () => void;
  onOpenAdmin: () => void;
}

export default function MadreceibaNav({
  activeView,
  mode,
  onChange,
  onOpenLobby,
  onOpenAdmin,
}: MadreceibaNavProps) {
  return (
    <>
      <nav
        className="mrd-glass fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full px-1.5 py-2.5 md:flex"
        aria-label="Navegación del showroom"
      >
        {MADRECEIBA_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`group relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                active
                  ? "bg-[#F1E8DD] text-[#1b2526]"
                  : "text-[#F1E8DD]/48 hover:bg-[#F1E8DD]/8 hover:text-[#F1E8DD]/85"
              }`}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-[15px] w-[15px] stroke-[1.4]" />
              <span
                className="absolute left-[50px] whitespace-nowrap rounded-full border border-[#F1E8DD]/12 bg-[#101b17]/92 px-3 py-1.5 text-[9px] font-medium tracking-[0.03em] text-[#F1E8DD]/78 opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:left-[54px] group-hover:opacity-100"
              >
                {item.label}
              </span>
              {active ? (
                <span className="absolute -right-1 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-[#D33E00]" />
              ) : null}
            </button>
          );
        })}

        <span className="my-1.5 h-px w-5 bg-[#F1E8DD]/12" />

        <button
          type="button"
          onClick={onOpenLobby}
          className="group relative flex h-9 w-9 items-center justify-center rounded-full text-[#F1E8DD]/32 transition-colors hover:text-[#F1E8DD]/75"
          aria-label="Volver a la portada"
        >
          <Home className="h-3.5 w-3.5 stroke-[1.4]" />
          <span className="absolute left-[44px] whitespace-nowrap rounded-full border border-[#F1E8DD]/12 bg-[#101b17]/92 px-3 py-1.5 text-[9px] text-[#F1E8DD]/78 opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:left-[48px] group-hover:opacity-100">
            Portada
          </span>
        </button>
        {mode === "advisor" ? (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="group relative flex h-9 w-9 items-center justify-center rounded-full text-[#F1E8DD]/32 transition-colors hover:text-[#F1E8DD]/75"
            aria-label="Inventario en vivo"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 stroke-[1.4]" />
            <span className="absolute left-[44px] whitespace-nowrap rounded-full border border-[#F1E8DD]/12 bg-[#101b17]/92 px-3 py-1.5 text-[9px] text-[#F1E8DD]/78 opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:left-[48px] group-hover:opacity-100">
              Inventario
            </span>
          </button>
        ) : null}
      </nav>

      <nav
        className="mrd-glass fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-[22px] px-1.5 py-2 md:hidden"
        aria-label="Navegación del showroom"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        {MADRECEIBA_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[14px] px-1 py-1.5 transition-colors ${
                active
                  ? "bg-[#F1E8DD] text-[#1b2526]"
                  : "text-[#F1E8DD]/45"
              }`}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4 w-4 stroke-[1.5]" />
              <span className="text-[7px] font-medium uppercase tracking-[0.06em]">
                {item.shortLabel}
              </span>
              {active ? (
                <span className="absolute right-2 top-1.5 h-1 w-1 rounded-full bg-[#D33E00]" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </>
  );
}
