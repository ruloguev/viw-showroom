"use client";

import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useMiravelInventory } from "@/context/MiravelInventoryContext";
import {
  formatArea,
  formatMxn,
  MIRAVEL_STATUS_LABELS,
  MIRAVEL_STATUS_MAP,
} from "@/lib/miravel";
import type { MiravelStatus, MiravelStatusFilter } from "@/types/miravel.types";

interface MiravelAdminProps {
  open: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: MiravelStatus[] = ["disponible", "apartado", "vendido"];

export default function MiravelAdmin({ open, onClose }: MiravelAdminProps) {
  const { lots, requests, resolveRequest, setLotStatus, setLotPrice, resetInventory } =
    useMiravelInventory();
  const pendingRequests = requests.filter((r) => r.state === "pendiente");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<MiravelStatusFilter>("all");
  const [resetArmed, setResetArmed] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, open]);

  useEffect(() => {
    if (!resetArmed) return;
    const timer = window.setTimeout(() => setResetArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [resetArmed]);

  const counts = useMemo(
    () => ({
      disponible: lots.filter((lot) => lot.status === "disponible").length,
      apartado: lots.filter((lot) => lot.status === "apartado").length,
      vendido: lots.filter((lot) => lot.status === "vendido").length,
    }),
    [lots],
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase("es");
    return lots.filter((lot) => {
      if (statusFilter !== "all" && lot.status !== statusFilter) return false;
      if (!search) return true;
      return [lot.id, `lote ${lot.number}`, lot.street]
        .join(" ")
        .toLocaleLowerCase("es")
        .includes(search);
    });
  }, [lots, query, statusFilter]);

  function commitPrice(lotId: string) {
    const raw = drafts[lotId];
    if (raw === undefined) return;
    const value = Number(raw.replace(/[^\d.]/g, ""));
    if (Number.isFinite(value) && value > 0) {
      setLotPrice(lotId, Math.round(value));
    }
    setDrafts((current) => {
      const next = { ...current };
      delete next[lotId];
      return next;
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[96] flex items-center justify-center bg-[#12050A]/82 p-0 backdrop-blur-[4px] md:p-5">
      <div
        className="mv-animate-modal relative flex h-dvh w-full flex-col overflow-hidden border border-[#B5893F]/35 bg-[#2B0D15] text-[#F4EEDF] shadow-2xl md:h-[min(90dvh,880px)] md:max-w-[1080px] md:rounded-[26px]"
        role="dialog"
        aria-modal="true"
        aria-label="Inventario en vivo de Miravel"
      >
        <header className="flex flex-col gap-4 border-b border-[#B5893F]/24 px-4 py-4 md:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9DAF8B] opacity-40" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#9DAF8B]" />
                </span>
                <p className="mv-eyebrow text-[0.52rem] text-[#D9B777]/80">
                  Inventario en vivo · Showroom Miravel
                </p>
              </div>
              <h2 className="mv-title mt-2 text-[1.9rem] leading-none md:text-[2.3rem]">
                Administrativo · Inventario
              </h2>
              <p className="mt-2 max-w-[560px] text-[0.78rem] leading-relaxed text-[#F4EEDF]/48">
                Aprueba o declina solicitudes de asesores, o cambia estatus
                y precio directo. Todo vive solo en esta sesión del navegador
                (demo) y actualiza masterplan, listado y fichas al instante.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F4EEDF]/18 text-[#F4EEDF]/60 transition-colors hover:border-[#D9B777]/55 hover:text-[#D9B777]"
              aria-label="Cerrar inventario"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9DAF8B] px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[#2B1D1A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2B1D1A]" />
              {counts.disponible} disponibles
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B5893F] px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[#2B1D1A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2B1D1A]" />
              {counts.apartado} apartados
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6B1E2E] px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[#F4EEDF] ring-1 ring-[#D9B777]/40">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9B777]" />
              {counts.vendido} vendidos
            </span>
            <span className="ml-auto hidden text-[0.6rem] uppercase tracking-[0.12em] text-[#F4EEDF]/34 sm:block">
              {lots.length} lotes · 45 del plano
            </span>
          </div>
        </header>

        {pendingRequests.length > 0 ? (
          <section aria-label="Solicitudes pendientes" className="border-b border-[#E8862E]/40 bg-[#E8862E]/10 px-4 py-3 md:px-6">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#E8862E]">
              Solicitudes de asesores · {pendingRequests.length} pendiente{pendingRequests.length === 1 ? "" : "s"}
            </p>
            <ul className="mt-2 space-y-2">
              {pendingRequests.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1B070D]/55 px-3 py-2.5">
                  <span className="text-[0.8rem]">
                    Lote <strong>{r.lotId}</strong> → pasar a{" "}
                    <strong>{MIRAVEL_STATUS_LABELS[r.requestedStatus]}</strong>
                  </span>
                  <span className="flex gap-1.5">
                    <button type="button" onClick={() => resolveRequest(r.id, true)} className="rounded-full bg-[#D9B777] px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#2B0D15] hover:bg-[#F4EEDF]">Aprobar</button>
                    <button type="button" onClick={() => resolveRequest(r.id, false)} className="rounded-full border border-[#F4EEDF]/30 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#F4EEDF]/80 hover:border-[#E8862E] hover:text-[#E8862E]">Declinar</button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="flex flex-col gap-2 border-b border-[#B5893F]/20 px-4 py-3 md:flex-row md:items-center md:px-6">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#B5893F]/28 bg-[#1B070D]/50 px-3.5 md:max-w-[280px]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#D9B777]/60" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar L-12 o calle…"
              aria-label="Buscar lote en inventario"
              className="min-w-0 flex-1 bg-transparent text-[0.78rem] text-[#F4EEDF] outline-none placeholder:text-[#F4EEDF]/28"
            />
          </label>

          <div className="mv-no-scrollbar flex items-center gap-1 overflow-x-auto">
            {(
              [
                ["all", "Todos"],
                ["disponible", "Disponibles"],
                ["apartado", "Apartados"],
                ["vendido", "Vendidos"],
              ] as [MiravelStatusFilter, string][]
            ).map(([status, label]) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.08em] transition-colors ${
                    active
                      ? "bg-[#D9B777] text-[#3F101B]"
                      : "text-[#F4EEDF]/42 hover:text-[#F4EEDF]/78"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!resetArmed) {
                setResetArmed(true);
                return;
              }
              resetInventory();
              setDrafts({});
              setResetArmed(false);
            }}
            className={`ml-auto flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[0.6rem] font-bold uppercase tracking-[0.08em] transition-colors ${
              resetArmed
                ? "border-[#9DAF8B] bg-[#9DAF8B] text-[#2B1D1A]"
                : "border-[#F4EEDF]/14 text-[#F4EEDF]/48 hover:border-[#D9B777]/50 hover:text-[#D9B777]"
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            {resetArmed ? "Confirmar restablecer" : "Restablecer datos demo"}
          </button>
        </div>

        <div className="mv-scrollbar min-h-0 flex-1 overflow-y-auto">
          <div className="sticky top-0 z-10 hidden grid-cols-[minmax(0,1fr)_130px_110px_190px_110px] gap-3 border-b border-[#B5893F]/20 bg-[#2B0D15]/95 px-6 py-2.5 backdrop-blur-md md:grid">
            <span className="mv-eyebrow text-[0.48rem] text-[#D9B777]/70">
              Lote
            </span>
            <span className="mv-eyebrow text-[0.48rem] text-[#D9B777]/70">
              Superficie
            </span>
            <span className="mv-eyebrow text-[0.48rem] text-[#D9B777]/70">
              Estatus
            </span>
            <span className="mv-eyebrow text-[0.48rem] text-[#D9B777]/70">
              Precio de lista
            </span>
            <span className="mv-eyebrow text-right text-[0.48rem] text-[#D9B777]/70">
              Precio / m²
            </span>
          </div>

          {filtered.map((lot) => {
            const draft = drafts[lot.id];
            const displayPrice = lot.listPrice;
            return (
              <div
                key={lot.id}
                className="flex flex-col gap-2.5 border-b border-[#B5893F]/14 px-4 py-3 transition-colors hover:bg-[#F4EEDF]/[0.03] md:grid md:grid-cols-[minmax(0,1fr)_130px_110px_190px_110px] md:items-center md:gap-3 md:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D9B777]/35"
                    style={{
                      background: MIRAVEL_STATUS_MAP[lot.status].fill,
                    }}
                  >
                    <span className="mv-num text-[0.66rem] font-bold text-[#2B1D1A]">
                      {lot.number}
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="mv-title text-[1.05rem] leading-none text-[#F4EEDF]">
                      {lot.id}
                    </p>
                    <p className="mt-1 truncate text-[0.68rem] text-[#F4EEDF]/42">
                      {lot.street}
                    </p>
                  </div>
                </div>

                <span className="mv-num hidden text-[0.8rem] text-[#F4EEDF]/72 md:block">
                  {formatArea(lot.areaM2)}
                </span>

                <div className="flex flex-wrap items-center gap-2 md:contents">
                  <label className="relative block">
                    <span className="sr-only">Estatus de {lot.id}</span>
                    <select
                      value={lot.status}
                      onChange={(event) =>
                        setLotStatus(lot.id, event.target.value as MiravelStatus)
                      }
                      className="h-9 w-full appearance-none rounded-full border border-[#B5893F]/35 bg-[#1B070D]/60 pl-3 pr-7 text-[0.66rem] font-bold uppercase tracking-[0.06em] text-[#F4EEDF] outline-none transition-colors hover:border-[#D9B777]/60"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {MIRAVEL_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                    <span
                      className="pointer-events-none absolute right-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-b border-r border-[#D9B777]"
                      aria-hidden="true"
                    />
                  </label>

                  <label className="relative block min-w-[140px] flex-1 md:min-w-0">
                    <span className="sr-only">Precio de lista de {lot.id}</span>
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[0.66rem] text-[#D9B777]/70">
                      $
                    </span>
                    <input
                      inputMode="numeric"
                      value={draft ?? String(displayPrice)}
                      onChange={(event) =>
                        setDrafts((current) => ({
                          ...current,
                          [lot.id]: event.target.value,
                        }))
                      }
                      onBlur={() => commitPrice(lot.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.currentTarget.blur();
                        }
                        if (event.key === "Escape") {
                          setDrafts((current) => {
                            const next = { ...current };
                            delete next[lot.id];
                            return next;
                          });
                          event.currentTarget.blur();
                        }
                      }}
                      aria-label={`Precio de lista de ${lot.id}`}
                      className="mv-num h-9 w-full rounded-full border border-[#B5893F]/35 bg-[#1B070D]/60 pl-6 pr-3 text-[0.76rem] text-[#F4EEDF] outline-none transition-colors focus:border-[#D9B777]"
                    />
                  </label>

                  <span className="mv-num hidden text-right text-[0.76rem] text-[#D9B777] md:block">
                    {formatMxn(lot.pricePerM2)}
                  </span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <SlidersHorizontal className="h-5 w-5 text-[#D9B777]/50" />
              <p className="mv-title mt-3 text-[1.2rem] text-[#F4EEDF]">
                Sin lotes para esta búsqueda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                }}
                className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#D9B777]/80 underline decoration-[#D9B777]/35 underline-offset-4"
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : null}
        </div>

        <footer className="flex shrink-0 flex-col gap-1.5 border-t border-[#B5893F]/24 bg-[#1B070D]/50 px-4 py-3 text-[0.64rem] text-[#F4EEDF]/40 md:flex-row md:items-center md:justify-between md:px-6">
          <p>
            Cambios y solicitudes viven en <code>sessionStorage</code> de
            este navegador y se borran al cerrar la pestaña o restablecer.
            Producción real requiere backend (Supabase) con autenticación.
          </p>
          <p className="text-[#D9B777]/65">
            Precios de demostración en MXN · redondeados a miles
          </p>
        </footer>
      </div>
    </div>
  );
}
