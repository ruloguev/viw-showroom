"use client";

import {
  BriefcaseBusiness,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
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

export default function MiravelModeSwitch({
  mode,
  onChange,
}: MiravelModeSwitchProps) {
  const [asking, setAsking] = useState<MiravelMode | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  function requestMode(next: MiravelMode) {
    if (mode === next) return;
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
      <div
        role="group"
        aria-label="Modo de visualización"
        className="fixed bottom-24 left-3 z-40 flex items-center gap-0.5 rounded-full border border-[#D9B777]/28 bg-[#2B0D15]/78 p-0.5 text-[#F4EEDF] shadow-[0_14px_36px_-14px_rgba(20,5,10,0.7)] backdrop-blur-md md:bottom-[104px] md:left-6"
      >
        <button
          type="button"
          onClick={() => onChange("client")}
          aria-pressed={mode === "client"}
          title="Vista cliente: sin métricas internas"
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[7.5px] font-medium uppercase tracking-[0.08em] transition-colors ${
            mode === "client"
              ? "bg-[#F4EEDF] text-[#2B0D15]"
              : "text-[#F4EEDF]/50 hover:text-[#F4EEDF]/90"
          }`}
        >
          <UserRound className="h-3 w-3 stroke-[1.6]" />
          <span className="hidden sm:inline">Cliente</span>
        </button>
        <button
          type="button"
          onClick={() => requestMode("advisor")}
          aria-pressed={mode === "advisor"}
          title="Vista asesor: métricas internas y corridas (con contraseña)"
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[7.5px] font-medium uppercase tracking-[0.08em] transition-colors ${
            mode === "advisor"
              ? "bg-[#D9B777] text-[#2B0D15]"
              : "text-[#F4EEDF]/50 hover:text-[#F4EEDF]/90"
          }`}
        >
          <BriefcaseBusiness className="h-3 w-3 stroke-[1.6]" />
          <span className="hidden sm:inline">Asesor</span>
          {!unlocked ? <LockKeyhole className="h-2.5 w-2.5" /> : null}
        </button>
        <button
          type="button"
          onClick={() => requestMode("admin")}
          aria-pressed={mode === "admin"}
          title="Vista administrativa: aprueba solicitudes y edita inventario (con contraseña)"
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[7.5px] font-medium uppercase tracking-[0.08em] transition-colors ${
            mode === "admin"
              ? "bg-[#E8862E] text-[#2B0D15]"
              : "text-[#F4EEDF]/50 hover:text-[#F4EEDF]/90"
          }`}
        >
          <ShieldCheck className="h-3 w-3 stroke-[1.6]" />
          <span className="hidden sm:inline">Administrativo</span>
          {!unlocked ? <LockKeyhole className="h-2.5 w-2.5" /> : null}
        </button>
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
