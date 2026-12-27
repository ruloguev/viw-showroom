"use client";

import { ChevronRight, MessageCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import CasaDeltaAudioToggle from "@/components/casadelta/CasaDeltaAudioToggle";
import CasaDeltaLogo from "@/components/casadelta/CasaDeltaLogo";
import { CASADELTA_NAV_ITEMS } from "@/components/casadelta/CasaDeltaSideRail";
import { whatsappLink } from "@/lib/casadelta";
import type { CasaDeltaView } from "@/types/casadelta.types";

interface CasaDeltaTopBarProps {
  view: CasaDeltaView;
  onNavigate: (view: CasaDeltaView) => void;
  onOpenLobby: () => void;
  onOpenInfo: () => void;
}

export default function CasaDeltaTopBar({
  view,
  onNavigate,
  onOpenLobby,
  onOpenInfo,
}: CasaDeltaTopBarProps) {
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

  function navigate(nextView: CasaDeltaView) {
    setMenuOpen(false);
    onNavigate(nextView);
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[70] px-3 pt-3 md:px-4 md:pt-4">
        <div className="mx-auto flex h-14 w-full max-w-[1640px] items-center gap-2 rounded-[20px] border border-[#E3A857]/24 bg-[#1E1A17]/92 px-3 shadow-[0_18px_60px_rgba(10,8,6,0.32),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-2xl md:h-16 md:gap-3 md:rounded-[22px] md:px-4">
          <CasaDeltaLogo
            variant="lino"
            height={23}
            onClick={onOpenLobby}
            className="rounded-xl"
          />

          <span className="hidden h-7 w-px bg-[#E3A857]/24 md:block" />

          <div className="hidden min-w-0 md:block">
            <p className="cd-eyebrow text-[0.5rem] text-[#E3A857]">
              Showroom interactivo
            </p>
            <p className="mt-1 truncate text-[0.76rem] font-medium text-[#F2ECE3]/80">
              Casa Delta · Dos niveles, una sola calma
            </p>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2 md:gap-2.5">
            <div className="hidden items-center gap-2.5 rounded-full border border-[#E3A857]/22 bg-[#12100E]/55 px-3 py-2 backdrop-blur-md xl:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E3A857] opacity-45" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E3A857]" />
              </span>
              <span className="cd-mono text-[0.62rem] uppercase tracking-[0.12em] text-[#F2ECE3]/76">
                Recorrido 360° · 5 espacios
              </span>
            </div>

            <CasaDeltaAudioToggle />

            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#F2ECE3] px-4 py-2.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#1E1A17] transition-colors hover:bg-[#E3A857] sm:flex"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E3A857]/28 bg-[#12100E]/50 text-[#F2ECE3]/82 backdrop-blur-md sm:h-10 sm:w-10 md:hidden"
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
          className="cd-animate-fade fixed inset-0 z-[90] flex flex-col bg-[#171411]/98 text-[#F2ECE3] backdrop-blur-xl md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de Casa Delta"
        >
          <div className="relative flex h-[68px] items-center justify-between px-4">
            <CasaDeltaLogo
              variant="lino"
              height={24}
              onClick={() => {
                setMenuOpen(false);
                onOpenLobby();
              }}
            />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F2ECE3]/24 text-[#F2ECE3] transition-colors hover:border-[#E3A857]/60"
              aria-label="Cerrar menú"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="cd-scrollbar relative flex flex-1 flex-col justify-between overflow-y-auto px-4 pb-8 pt-5">
            <nav className="flex flex-col" aria-label="Secciones de Casa Delta">
              {CASADELTA_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`group flex items-center gap-4 border-b border-[#E3A857]/22 py-3.5 text-left ${
                      active ? "text-[#E3A857]" : "text-[#F2ECE3]/64"
                    }`}
                  >
                    <span className="cd-mono w-6 text-[0.62rem] font-medium tracking-[0.16em] opacity-70">
                      {item.index}
                    </span>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="cd-title flex-1 text-[1.7rem] leading-none">
                      {item.label}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${
                        active ? "text-[#E3A857]" : "opacity-30"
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
                className="flex items-center justify-center gap-2 rounded-full bg-[#F2ECE3] px-5 py-4 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#1E1A17]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Solicitar información
              </a>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E3A857]/22 pt-4">
                <p className="text-[0.66rem] leading-relaxed text-[#F2ECE3]/42">
                  Casa Delta · Proyecto conceptual
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenInfo();
                  }}
                  className="shrink-0 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#E3A857] underline decoration-[#E3A857]/35 underline-offset-4"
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
