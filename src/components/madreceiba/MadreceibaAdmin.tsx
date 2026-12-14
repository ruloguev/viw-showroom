"use client";

import {
  Check,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useMadreceibaInventory } from "@/context/MadreceibaInventoryContext";
import {
  formatArea,
  formatMxn,
  LAND_STATUS_COLORS,
} from "@/lib/madreceiba";
import type { LandLot, LandStatus } from "@/types/madreceiba.types";

interface MadreceibaAdminProps {
  open: boolean;
  onClose: () => void;
}

type StatusFilter = LandStatus | "all";

export default function MadreceibaAdmin({
  open,
  onClose,
}: MadreceibaAdminProps) {
  const { lots, setLotStatus, setLotPrice, resetInventory } =
    useMadreceibaInventory();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [resetArmed, setResetArmed] = useState(false);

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
      available: lots.filter((lot) => lot.status === "available").length,
      reserved: lots.filter((lot) => lot.status === "reserved").length,
      sold: lots.filter((lot) => lot.status === "sold").length,
    }),
    [lots],
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return lots.filter((lot) => {
      if (statusFilter !== "all" && lot.status !== statusFilter) return false;
      if (search && !lot.code.toLowerCase().includes(search)) return false;
      return true;
    });
  }, [lots, query, statusFilter]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[96] flex items-center justify-center bg-[#07100c]/80 p-0 backdrop-blur-[4px] md:p-5">
      <div
        className="mrd-animate-modal relative flex h-dvh w-full flex-col overflow-hidden border border-[#F1E8DD]/14 bg-[#101b17] shadow-2xl md:h-[min(90dvh,880px)] md:max-w-[1040px] md:rounded-[26px]"
        role="dialog"
        aria-modal="true"
        aria-label="Inventario en vivo de Madreceiba"
      >
        <header className="flex flex-col gap-4 border-b border-[#F1E8DD]/10 px-4 py-4 md:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8FC9A8] opacity-40" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#8FC9A8]" />
                </span>
                <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/42">
                  Inventario en vivo · Etapa 1
                </p>
              </div>
              <h2 className="mrd-serif mt-1.5 text-[30px] leading-none tracking-[-0.05em] md:text-[36px]">
                Administrar lotes
              </h2>
              <p className="mt-1.5 max-w-[520px] text-[8px] leading-relaxed text-[#F1E8DD]/32">
                Cambia el estatus o el precio de lista. Los ajustes se guardan
                solo en esta sesión del navegador y actualizan masterplan,
                listado y fichas al instante.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F1E8DD]/14 text-[#F1E8DD]/55 transition-colors hover:border-[#F1E8DD]/32 hover:text-[#F1E8DD]"
              aria-label="Cerrar inventario"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-[#8FC9A8]/22 bg-[#8FC9A8]/8 px-2.5 py-1 text-[7.5px] text-[#8FC9A8]">
              <span className="h-1 w-1 rounded-full bg-[#8FC9A8]" />
              {counts.available} disponibles
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-[#D9A441]/22 bg-[#D9A441]/8 px-2.5 py-1 text-[7.5px] text-[#D9A441]">
              <span className="h-1 w-1 rounded-full bg-[#D9A441]" />
              {counts.reserved} apartados
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-[#F1E8DD]/12 px-2.5 py-1 text-[7.5px] text-[#F1E8DD]/40">
              <span className="h-1 w-1 rounded-full bg-[#F1E8DD]/30" />
              {counts.sold} vendidos
            </span>
            <span className="ml-auto hidden text-[7px] text-[#F1E8DD]/24 sm:block">
              {lots.length} lotes · Cluster 01–03
            </span>
          </div>
        </header>

        <div className="flex flex-col gap-2 border-b border-[#F1E8DD]/8 px-4 py-3 md:flex-row md:items-center md:px-6">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#F1E8DD]/12 bg-[#0c1612]/60 px-3 md:max-w-[260px]">
            <Search className="h-3 w-3 shrink-0 text-[#F1E8DD]/30" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar C1-79…"
              className="min-w-0 flex-1 bg-transparent text-[9px] text-[#F1E8DD] outline-none placeholder:text-[#F1E8DD]/26"
            />
          </label>

          <div className="flex items-center gap-1 overflow-x-auto mrd-no-scrollbar">
            {(
              [
                ["all", "Todos"],
                ["available", "Disponibles"],
                ["reserved", "Apartados"],
                ["sold", "Vendidos"],
              ] as [StatusFilter, string][]
            ).map(([status, label]) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[7.5px] transition-colors ${
                    active
                      ? "bg-[#F1E8DD] text-[#1b2526]"
                      : "text-[#F1E8DD]/38 hover:text-[#F1E8DD]/72"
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
              setResetArmed(false);
            }}
            className={`ml-auto flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[7.5px] transition-colors ${
              resetArmed
                ? "border-[#D33E00] bg-[#D33E00] text-white"
                : "border-[#F1E8DD]/14 text-[#F1E8DD]/42 hover:border-[#F1E8DD]/30 hover:text-[#F1E8DD]"
            }`}
          >
            <RotateCcw className="h-2.5 w-2.5" />
            {resetArmed ? "Confirmar restauración" : "Restaurar inventario"}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto mrd-scrollbar">
          <div className="sticky top-0 z-10 grid grid-cols-[1fr_56px_78px] gap-3 border-b border-[#F1E8DD]/8 bg-[#101b17]/95 px-4 py-2 backdrop-blur-md md:grid-cols-[1fr_120px_78px_170px] md:px-6">
            <span className="mrd-mono text-[5.5px] text-[#F1E8DD]/26">Lote</span>
            <span className="mrd-mono hidden text-[5.5px] text-[#F1E8DD]/26 md:block">
              Superficie
            </span>
            <span className="mrd-mono text-[5.5px] text-[#F1E8DD]/26">
              Estatus
            </span>
            <span className="mrd-mono text-[5.5px] text-[#F1E8DD]/26">
              Precio de lista
            </span>
          </div>

          {filtered.map((lot) => (
            <div
              key={lot.code}
              className="grid grid-cols-[1fr_56px_78px] items-center gap-3 border-b border-[#F1E8DD]/6 px-4 py-2.5 transition-colors hover:bg-[#F1E8DD]/[0.025] md:grid-cols-[1fr_120px_78px_170px] md:px-6"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F1E8DD]/10 bg-[#0c1612]">
                  <span className="mrd-serif text-[10px] tracking-[-0.02em] text-[#F1E8DD]/62">
                    {lot.lotNumber}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-medium text-[#F1E8DD]/82">
                    {lot.code}
                    {lot.featured ? (
                      <span className="ml-1.5 rounded-full bg-[#D33E00]/15 px-1.5 py-0.5 text-[5px] uppercase tracking-[0.08em] text-[#E8734A]">
                        Muestra
                      </span>
                    ) : null}
                  </p>
                  <p className="mrd-mono mt-0.5 truncate text-[5.5px] text-[#F1E8DD]/24 md:hidden">
                    {formatArea(lot.areaM2)}
                  </p>
                  <p className="mrd-mono mt-0.5 hidden truncate text-[5.5px] text-[#F1E8DD]/24 md:block">
                    Cluster 0{lot.cluster} · {lot.corner ? "Esquina" : "Interior"}
                  </p>
                </div>
              </div>

              <span className="hidden text-[9px] text-[#F1E8DD]/42 md:block">
                {formatArea(lot.areaM2)}
              </span>

              <div className="relative">
                <select
                  value={lot.status}
                  onChange={(event) =>
                    setLotStatus(lot.code, event.target.value as LandStatus)
                  }
                  className="h-8 w-full appearance-none rounded-full border bg-[#0c1612] px-2 pr-5 text-[7px] font-medium outline-none"
                  style={{
                    color: LAND_STATUS_COLORS[lot.status],
                    borderColor: `${LAND_STATUS_COLORS[lot.status]}44`,
                  }}
                  aria-label={`Estatus de ${lot.code}`}
                >
                  <option value="available">Disponible</option>
                  <option value="reserved">Apartado</option>
                  <option value="sold">Vendido</option>
                </select>
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[6px] opacity-40">
                  ▾
                </span>
              </div>

              <PriceEditor
                key={`${lot.code}-${lot.listPrice ?? "none"}`}
                lot={lot}
                onCommit={setLotPrice}
              />
            </div>
          ))}

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <SlidersHorizontal className="h-4 w-4 text-[#F1E8DD]/20" />
              <p className="mt-3 text-[10px] text-[#F1E8DD]/45">
                No hay lotes con ese filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                }}
                className="mt-3 text-[7.5px] text-[#E8734A]"
              >
                Limpiar filtros
              </button>
            </div>
          ) : null}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E8DD]/10 px-4 py-3 md:px-6">
          <p className="text-[7px] leading-relaxed text-[#F1E8DD]/24">
            Demo de inventario en vivo. Los cambios no se envían a Ekasa y se
            pierden al cerrar la sesión.
          </p>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[7px] text-[#8FC9A8]/60">
              <Check className="h-2.5 w-2.5" />
              Guardado local
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#F1E8DD] px-4 py-2 text-[7.5px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
            >
              Listo
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function PriceEditor({
  lot,
  onCommit,
}: {
  lot: LandLot;
  onCommit: (lotCode: string, price: number) => void;
}) {
  const [value, setValue] = useState(
    typeof lot.listPrice === "number" ? lot.listPrice.toFixed(2) : "",
  );

  function commit() {
    const parsed = Number(value.replace(/[^0-9.]/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) {
      onCommit(lot.code, Math.round(parsed * 100) / 100);
    } else {
      setValue(
        typeof lot.listPrice === "number" ? lot.listPrice.toFixed(2) : "",
      );
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex h-8 items-center rounded-full border border-[#F1E8DD]/10 bg-[#0c1612] px-2">
        <span className="mr-1 text-[7px] text-[#F1E8DD]/28">$</span>
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          inputMode="decimal"
          aria-label={`Precio de lista de ${lot.code}`}
          className="w-full min-w-0 bg-transparent text-[8px] text-[#F1E8DD]/70 outline-none"
        />
        <span className="ml-1 hidden text-[6px] text-[#F1E8DD]/24 md:block">
          MXN
        </span>
      </div>
      <p className="mt-1 hidden truncate text-[6px] text-[#F1E8DD]/20 md:block">
        {formatMxn(lot.listPrice, { cents: true })}
      </p>
    </div>
  );
}
