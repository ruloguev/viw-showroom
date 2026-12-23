"use client";

import {
  BriefcaseBusiness,
  ChevronDown,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MiravelMode } from "@/types/miravel.types";

/**
 * Demo advisor password. Madreceiba's switch has no password gate in this
 * repo, so Miravel adds this lightweight gate for internal figures. It is a
 * presentation lock for a fictional demo, not real security: change it here
 * (or move it server-side) before using real inventory data.
 */
export const MIRAVEL_ADVISOR_PASSWORD = "miravel-asesor";

interface MiravelModeSwitchProps {
  mode: MiravelMode;
  onChange: (mode: MiravelMode) => void;
}

const MODES: Array<{
  id: MiravelMode;
  label: string;
  title: string;
  icon: typeof UserRound;
  activeClass: string;
}> = [
  {
    id: "client",
    label: "Cliente",
    title: "Vista cliente: sin métricas internas",
    icon: UserRound,
    activeClass: "bg-[#F4EEDF] text-[#2B0D15]",
  },
  {
    id: "advisor",
    label: "Asesor",
    title: "Vista asesor: métricas internas y corridas (con contraseña)",
    icon: BriefcaseBusiness,
    activeClass: "bg-[#D9B777] text-[#2B0D15]",
  },
  {
    id: "admin",
    label: "Administrativo",
    title:
      "Vista administrativa: aprueba solicitudes y edita inventario (con contraseña)",
    icon: ShieldCheck,
    activeClass: "bg-[#E8862E] text-[#2B0D15]",
  },
];

export default function MiravelModeSwitch({
  mode,
  onChange,
}: MiravelModeSwitchProps) {
  const [asking, setAsking] = useState<MiravelMode | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handlePointer(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("pointerdown", handlePointer);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("pointerdown", handlePointer);
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const current = MODES.find((item) => item.id === mode) ?? MODES[0];
  const CurrentIcon = current.icon;

  function requestMode(next: MiravelMode) {
    setMenuOpen(false);
    if (mode === next) return;
    if (next === "client") {
      onChange(next);
      return;
    }
    // Same demo password unlocks advisor and admin for this session.
    if (unlocked) {
      onChange(next);
      return;
    }
    setPassword("");
    setError(false);
    setAsking(next);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password.trim() === MIRAVEL_ADVISOR_PASSWORD && asking) {
      setUnlocked(true);
      onChange(asking);
      setAsking(null);
    } else {
      setError(true);
    }
  }

  return (
    <>
      {/* Desktop: icon-only group integrated into the top bar */}
      <div
        role="group"
        aria-label="Modo de visualización"
        className="hidden items-center gap-0.5 rounded-full border border-[#B5893F]/28 bg-[#1B070D]/50 p-0.5 text-[#F4EEDF] backdrop-blur-md md:flex"
      >
        {MODES.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => requestMode(item.id)}
              aria-pressed={active}
              aria-label={item.title}
              title={item.title}
              className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                active
                  ? item.activeClass
                  : "text-[#F4EEDF]/50 hover:text-[#F4EEDF]/90"
              }`}
            >
              <Icon className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
              {item.id !== "client" && !unlocked ? (
                <LockKeyhole
                  className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 text-[#D9B777]"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Mobile: "Modo" dropdown with the three roles */}
      <div ref={menuRef} className="relative md:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`Modo de visualización: ${current.label}. Cambiar modo`}
          title={`Modo: ${current.label}`}
          className="flex h-9 items-center gap-1.5 rounded-full border border-[#B5893F]/30 bg-[#1B070D]/45 px-2.5 text-[0.56rem] font-bold uppercase tracking-[0.12em] text-[#F4EEDF]/85 backdrop-blur-md"
        >
          <CurrentIcon className="h-3.5 w-3.5 text-[#D9B777]" aria-hidden="true" />
          <span className="hidden min-[420px]:inline">Modo</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform ${menuOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {menuOpen ? (
          <div
            role="menu"
            aria-label="Modo de visualización"
            className="mv-animate-fade absolute right-0 top-[calc(100%+8px)] z-[80] w-52 overflow-hidden rounded-2xl border border-[#B5893F]/35 bg-[#2B0D15]/97 p-1.5 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.8)] backdrop-blur-xl"
          >
            {MODES.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => requestMode(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[0.68rem] font-bold uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? item.activeClass
                      : "text-[#F4EEDF]/70 hover:bg-[#F4EEDF]/8 hover:text-[#F4EEDF]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                  {item.id !== "client" && !unlocked ? (
                    <LockKeyhole className="h-3 w-3 text-[#D9B777]" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {asking ? (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Cancelar"
            onClick={() => setAsking(null)}
            className="absolute inset-0 bg-[#1B070D]/72 backdrop-blur-[4px]"
          />
          <form
            onSubmit={submit}
            className="relative w-full max-w-xs rounded-[24px] border border-[#D9B777]/35 bg-[#2B0D15] p-5 text-[#F4EEDF] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.8)]"
          >
            <button
              type="button"
              onClick={() => setAsking(null)}
              aria-label="Cerrar"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#F4EEDF]/20 text-[#F4EEDF]/70 hover:text-[#F4EEDF]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <p className="text-[0.58rem] font-bold uppercase tracking-[0.2em] text-[#D9B777]">
              {asking === "admin" ? "Vista administrativa" : "Vista asesor"}
            </p>
            <p className="mt-2 text-[0.82rem] leading-relaxed text-[#F4EEDF]/75">
              {asking === "admin"
                ? "Aprobación de solicitudes y edición de inventario. Ingresa la contraseña."
                : "Métricas internas, corridas y solicitudes de apartado. Ingresa la contraseña."}
            </p>
            <input
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(false);
              }}
              autoFocus
              placeholder="Contraseña"
              className="mt-4 w-full rounded-xl border border-[#D9B777]/35 bg-[#1B070D] px-3 py-2.5 text-[0.85rem] text-[#F4EEDF] outline-none placeholder:text-[#F4EEDF]/35 focus:border-[#D9B777]"
            />
            {error ? (
              <p className="mt-2 text-[0.72rem] text-[#E8A0A0]">
                Contraseña incorrecta.
              </p>
            ) : null}
            <button
              type="submit"
              className="mt-4 w-full rounded-full bg-[#D9B777] px-4 py-2.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#2B0D15] transition-colors hover:bg-[#F4EEDF]"
            >
              {asking === "admin" ? "Entrar como administrativo" : "Entrar como asesor"}
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
