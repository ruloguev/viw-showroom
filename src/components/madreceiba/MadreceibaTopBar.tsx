"use client";

import {
  ChevronRight,
  MessageCircle,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useState } from "react";
import MadreceibaAudioToggle from "@/components/madreceiba/MadreceibaAudioToggle";
import MadreceibaLogo from "@/components/madreceiba/MadreceibaLogo";
import MadreceibaModeSwitch from "@/components/madreceiba/MadreceibaModeSwitch";
import MadreceibaSeal from "@/components/madreceiba/MadreceibaSeal";
import { MADRECEIBA_NAV } from "@/components/madreceiba/nav-items";
import { MADRECEIBA_PROJECT } from "@/data/madreceiba";
import { formatMxn, whatsappLink } from "@/lib/madreceiba";
import type { LandView, MadreceibaMode } from "@/types/madreceiba.types";

interface MadreceibaTopBarProps {
  view: LandView;
  mode: MadreceibaMode;
  availableCount: number;
  priceFrom: number;
  onModeChange: (mode: MadreceibaMode) => void;
  onNavigate: (view: LandView) => void;
  onOpenLobby: () => void;
  onOpenAdmin: () => void;
  onOpenDisclaimer?: () => void;
  mobileAssistant?: React.ReactNode;
}

export default function MadreceibaTopBar({
  view,
  mode,
  availableCount,
  priceFrom,
  onModeChange,
  onNavigate,
  onOpenLobby,
  onOpenAdmin,
  onOpenDisclaimer,
  mobileAssistant,
}: MadreceibaTopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdvisor = mode === "advisor";

  function navigate(nextView: LandView) {
    setMenuOpen(false);
    onNavigate(nextView);
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[88px] bg-gradient-to-b from-[#101b17]/94 via-[#101b17]/62 to-transparent" />
        <div className="pointer-events-auto relative flex h-[70px] items-center justify-between gap-2 px-3.5 sm:gap-4 sm:px-4 md:h-[78px] md:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={onOpenLobby}
              className="group flex items-center gap-3 text-left"
              aria-label="Volver a la portada de Madreceiba"
            >
              <MadreceibaLogo
                className="h-[17px] w-auto sm:h-[19px] md:h-[23px]"
                priority
              />
            </button>
            <span className="hidden h-7 w-px bg-[#F1E8DD]/16 md:block" />
            <div className="hidden md:block">
              <p className="mrd-mono text-[7px] text-[#F1E8DD]/42">
                {MADRECEIBA_PROJECT.stage} · San Ignacio
              </p>
              <p className="mt-1 text-[10px] font-medium tracking-[0.01em] text-[#F1E8DD]/78">
                Terrenos residenciales premium
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5">
            <div className="hidden items-center gap-2.5 rounded-full border border-[#F1E8DD]/12 bg-[#101b17]/35 px-3 py-2 backdrop-blur-md lg:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8FC9A8] opacity-40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#8FC9A8]" />
              </span>
              <span className="text-[9px] font-medium tracking-[0.02em] text-[#F1E8DD]/72">
                {availableCount} disponibles
              </span>
              <span className="h-3 w-px bg-[#F1E8DD]/12" />
              <span className="text-[9px] text-[#F1E8DD]/40">
                {isAdvisor ? `desde ${formatMxn(priceFrom)}` : "precios a cotizar"}
              </span>
            </div>

            {mobileAssistant ? (
              <div className="md:hidden">{mobileAssistant}</div>
            ) : null}

            <MadreceibaAudioToggle />

            <MadreceibaModeSwitch
              mode={mode}
              onChange={onModeChange}
              collapseLabels
            />

            <a
              href={whatsappLink(
                "Hola, quiero información sobre Madreceiba Etapa 1.",
              )}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#1b2526] transition-colors hover:bg-white sm:flex"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>

            {isAdvisor ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#F1E8DD]/14 bg-[#101b17]/35 text-[#F1E8DD]/55 backdrop-blur-md transition-colors hover:border-[#F1E8DD]/30 hover:text-[#F1E8DD] md:flex"
                aria-label="Abrir inventario en vivo"
                title="Inventario en vivo"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F1E8DD]/16 bg-[#101b17]/40 text-[#F1E8DD]/75 backdrop-blur-md sm:h-10 sm:w-10 md:hidden"
              aria-label="Abrir menú"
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
        <div className="fixed inset-0 z-[80] flex flex-col bg-[#101b17] md:hidden">
          <div className="flex h-[70px] items-center justify-between px-4">
            <MadreceibaLogo className="h-[19px] w-auto" />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F1E8DD]/16 text-[#F1E8DD]/75"
              aria-label="Cerrar menú"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between px-4 pb-8 pt-6">
            <nav className="flex flex-col">
              {MADRECEIBA_NAV.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`group flex items-center gap-4 border-b border-[#F1E8DD]/10 py-4 text-left ${
                      active ? "text-[#F1E8DD]" : "text-[#F1E8DD]/48"
                    }`}
                  >
                    <span className="mrd-mono w-6 text-[8px] opacity-45">
                      {item.index}
                    </span>
                    <Icon className="h-4 w-4" />
                    <span className="mrd-serif flex-1 text-[30px] leading-none">
                      {item.label}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${
                        active ? "text-[#D33E00]" : "opacity-30"
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            <div className="mt-8">
              <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#F1E8DD]/12 bg-[#101b17]/55 px-3 py-2.5">
                <div>
                  <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/40">
                    Modo de vista
                  </p>
                  <p className="mt-1 text-[9px] text-[#F1E8DD]/62">
                    {isAdvisor ? "Precios y controles" : "Sin precios · cotización"}
                  </p>
                </div>
                <MadreceibaModeSwitch
                  mode={mode}
                  onChange={(nextMode) => {
                    onModeChange(nextMode);
                    setMenuOpen(false);
                  }}
                />
              </div>

              <a
                href={whatsappLink(
                  "Hola, quiero información sobre Madreceiba Etapa 1.",
                )}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-[#F1E8DD] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1b2526]"
              >
                <MessageCircle className="h-4 w-4" />
                Hablar con un asesor
              </a>
              <div className="mt-5 flex items-center justify-between">
                {isAdvisor ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAdmin();
                    }}
                    className="mrd-mono text-[8px] text-[#F1E8DD]/38"
                  >
                    Inventario en vivo
                  </button>
                ) : (
                  <span className="mrd-mono text-[8px] text-[#F1E8DD]/24">
                    Precios a cotizar
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenLobby();
                  }}
                  className="mrd-mono text-[8px] text-[#F1E8DD]/38"
                >
                  Portada
                </button>
              </div>
              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-[9px] leading-relaxed text-[#F1E8DD]/24">
                  {MADRECEIBA_PROJECT.shortLocation} ·{" "}
                  {MADRECEIBA_PROJECT.delivery}
                </p>
                {onOpenDisclaimer ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenDisclaimer();
                    }}
                    className="mrd-mono text-[7.5px] text-[#F1E8DD]/50 underline decoration-[#F1E8DD]/25 underline-offset-4"
                  >
                    Aviso legal
                  </button>
                ) : null}
              </div>
              <div className="mt-5 flex justify-end border-t border-[#F1E8DD]/10 pt-4">
                <MadreceibaSeal />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
