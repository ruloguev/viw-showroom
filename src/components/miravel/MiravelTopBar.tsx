"use client";

import {
  ChevronRight,
  MessageCircle,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import MiravelAudioToggle from "@/components/miravel/MiravelAudioToggle";
import MiravelModeSwitch from "@/components/miravel/MiravelModeSwitch";
import MiravelLogo, {
  MIRAVEL_PLACE_LINE,
} from "@/components/miravel/MiravelLogo";
import { MIRAVEL_NAV_ITEMS } from "@/components/miravel/MiravelSideRail";
import { formatCompactMxn, whatsappLink } from "@/lib/miravel";
import type { MiravelMode, MiravelView } from "@/types/miravel.types";

interface MiravelTopBarProps {
  view: MiravelView;
  availableCount: number;
  priceFrom: number;
  onNavigate: (view: MiravelView) => void;
  onOpenLobby: () => void;
  /** Advisor-only: omit in client mode to hide inventory editing. */
  onOpenAdmin?: () => void;
  onOpenDisclaimer: () => void;
  mode: MiravelMode;
  onModeChange: (mode: MiravelMode) => void;
  mobileAssistant?: React.ReactNode;
}

export default function MiravelTopBar({
  view,
  availableCount,
  priceFrom,
  onNavigate,
  onOpenLobby,
  onOpenAdmin,
  onOpenDisclaimer,
  mode,
  onModeChange,
  mobileAssistant,
}: MiravelTopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  function navigate(nextView: MiravelView) {
    setMenuOpen(false);
    onNavigate(nextView);
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[70] px-3 pt-3 md:px-4 md:pt-4">
        <div className="mx-auto flex h-14 w-full max-w-[1640px] items-center gap-2 rounded-[20px] border border-[#B5893F]/32 bg-[#2B0D15]/86 px-3 shadow-[0_18px_60px_rgba(10,3,6,0.42),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-2xl md:h-16 md:gap-3 md:rounded-[22px] md:px-4">
          <MiravelLogo
            compact
            onClick={onOpenLobby}
            className="shrink-0 rounded-xl"
          />

          <span className="hidden h-7 w-px bg-[#B5893F]/28 xl:block" />

          <div className="hidden min-w-0 xl:block">
            <p className="mv-eyebrow text-[0.5rem] text-[#D9B777]/80">
              Showroom interactivo
            </p>
            <p className="mt-1 truncate text-[0.74rem] font-medium text-[#F4EEDF]/82">
              {MIRAVEL_PLACE_LINE}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2 md:gap-2.5">
            <div className="hidden items-center gap-2.5 rounded-full border border-[#B5893F]/24 bg-[#1B070D]/50 px-3 py-2 backdrop-blur-md xl:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9DAF8B] opacity-40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#9DAF8B]" />
              </span>
              <span className="mv-num text-[0.66rem] font-bold tracking-[0.04em] text-[#F4EEDF]/80">
                {availableCount} disponibles
              </span>
              <span className="h-3 w-px bg-[#B5893F]/28" />
              <span className="mv-num text-[0.64rem] text-[#D9B777]/85">
                desde {formatCompactMxn(priceFrom)}
              </span>
            </div>

            {mobileAssistant ? (
              <div className="md:hidden">{mobileAssistant}</div>
            ) : null}

            <MiravelModeSwitch mode={mode} onChange={onModeChange} />

            <MiravelAudioToggle />

            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#F4EEDF] px-3 py-2.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#3F101B] transition-colors hover:bg-[#D9B777] sm:flex lg:px-4"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">WhatsApp</span>
            </a>

            {onOpenAdmin ? (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#B5893F]/28 bg-[#1B070D]/45 text-[#F4EEDF]/62 backdrop-blur-md transition-colors hover:border-[#D9B777]/60 hover:text-[#D9B777] md:flex"
              aria-label="Abrir inventario en vivo"
              title="Inventario en vivo"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
            ) : null}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B5893F]/30 bg-[#1B070D]/45 text-[#F4EEDF]/80 backdrop-blur-md sm:h-10 sm:w-10 md:hidden"
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
            >
              <span className="flex flex-col gap-1">
                <span className="block h-px w-4 bg-current" />
                <span className="block h-px w-4 bg-current" />
                <span className="block h-px w-2.5 bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          className="mv-animate-fade fixed inset-0 z-[90] flex flex-col bg-[#240B13]/98 text-[#F4EEDF] backdrop-blur-xl md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de Miravel"
        >
          <div className="mv-topo pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative flex h-[68px] items-center justify-between px-4">
            <MiravelLogo
              compact
              onClick={() => {
                setMenuOpen(false);
                onOpenLobby();
              }}
            />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4EEDF]/24 text-[#F4EEDF] transition-colors hover:border-[#D9B777]/60"
              aria-label="Cerrar menú"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="relative flex flex-1 flex-col justify-between overflow-y-auto px-4 pb-8 pt-5">
            <nav className="flex flex-col" aria-label="Secciones de Miravel">
              {MIRAVEL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`group flex items-center gap-4 border-b border-[#B5893F]/26 py-3.5 text-left ${
                      active ? "text-[#D9B777]" : "text-[#F4EEDF]/62"
                    }`}
                  >
                    <span className="mv-num w-6 text-[0.62rem] font-bold tracking-[0.16em] opacity-70">
                      {item.index}
                    </span>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="mv-title flex-1 text-[1.6rem] leading-none">
                      {item.label}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${
                        active ? "text-[#D9B777]" : "opacity-30"
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            <div className="mt-8">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-[#F4EEDF] px-5 py-4 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#3F101B]"
              >
                <MessageCircle className="h-4 w-4" />
                Solicitar información
              </a>

              <div className="mt-5 flex items-center justify-between">
                {onOpenAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="mv-eyebrow text-[0.52rem] text-[#F4EEDF]/48"
                >
                  Inventario en vivo
                </button>
                ) : <span />}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenLobby();
                  }}
                  className="mv-eyebrow text-[0.52rem] text-[#F4EEDF]/48"
                >
                  Portada
                </button>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#B5893F]/24 pt-4">
                <p className="text-[0.66rem] leading-relaxed text-[#F4EEDF]/34">
                  {MIRAVEL_PLACE_LINE} · Proyecto conceptual
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDisclaimer();
                  }}
                  className="shrink-0 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#D9B777]/80 underline decoration-[#D9B777]/35 underline-offset-4"
                >
                  Aviso
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
