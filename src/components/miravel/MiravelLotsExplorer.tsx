"use client";

import {
  ArrowUpRight,
  LayoutGrid,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo } from "react";
import {
  MIRAVEL_CATEGORY_LABELS,
  MIRAVEL_ZONE_LABELS,
} from "@/data/miravel";
import {
  formatArea,
  formatCompactMxn,
  formatMxn,
  MIRAVEL_STATUS_FILTERS,
  MIRAVEL_STATUS_LABELS,
  MIRAVEL_STATUS_MAP,
} from "@/lib/miravel";
import type {
  MiravelJarvisFilter,
  MiravelLot,
  MiravelSort,
  MiravelStatus,
  MiravelStatusFilter,
  MiravelZoneFilter,
} from "@/types/miravel.types";

const ZONE_FILTERS: { id: MiravelZoneFilter; label: string }[] = [
  { id: "all", label: "Todas las zonas" },
  { id: "interior", label: "Interior" },
  { id: "ribera", label: "Ribera del lago" },
  { id: "amenidades", label: "Junto a amenidades" },
];

const SORT_OPTIONS: { id: MiravelSort; label: string }[] = [
  { id: "recomendado", label: "Recomendados" },
  { id: "precio-asc", label: "Precio: menor a mayor" },
  { id: "precio-desc", label: "Precio: mayor a menor" },
  { id: "area-desc", label: "Superficie: mayor a menor" },
];

const STATUS_ORDER: Record<MiravelStatus, number> = {
  disponible: 0,
  apartado: 1,
  vendido: 2,
};

interface MiravelLotsExplorerProps {
  lots: MiravelLot[];
  statusFilter: MiravelStatusFilter;
  onStatusFilterChange: (filter: MiravelStatusFilter) => void;
  zoneFilter: MiravelZoneFilter;
  onZoneFilterChange: (zone: MiravelZoneFilter) => void;
  query: string;
  onQueryChange: (query: string) => void;
  sort: MiravelSort;
  onSortChange: (sort: MiravelSort) => void;
  jarvisFilter: MiravelJarvisFilter | null;
  onClearJarvisFilter: () => void;
  onOpenLot: (lot: MiravelLot) => void;
  onOpenMasterplan: () => void;
  onOpenAdmin?: () => void;
  mode?: import("@/types/miravel.types").MiravelMode;
}

function getPathBounds(path: string) {
  const numbers = (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    xs.push(numbers[i]);
    ys.push(numbers[i + 1]);
  }
  if (!xs.length) return { x: 0, y: 0, width: 100, height: 100 };
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const pad = Math.max(maxX - minX, maxY - minY) * 0.08;
  return {
    x: minX - pad,
    y: minY - pad,
    width: maxX - minX + pad * 2,
    height: maxY - minY + pad * 2,
  };
}

export default function MiravelLotsExplorer({
  lots,
  statusFilter,
  onStatusFilterChange,
  zoneFilter,
  onZoneFilterChange,
  query,
  onQueryChange,
  sort,
  onSortChange,
  jarvisFilter,
  onClearJarvisFilter,
  onOpenLot,
  onOpenMasterplan,
  onOpenAdmin,
  mode = "client",
}: MiravelLotsExplorerProps) {

  const statusCounts = useMemo(() => {
    const counts: Record<MiravelStatus, number> = {
      disponible: 0,
      apartado: 0,
      vendido: 0,
    };
    lots.forEach((lot) => {
      counts[lot.status] += 1;
    });
    return counts;
  }, [lots]);

  const boundsById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getPathBounds>>();
    lots.forEach((lot) => map.set(lot.id, getPathBounds(lot.path)));
    return map;
  }, [lots]);

  const hasJarvisFilter = Boolean(
    jarvisFilter &&
      (jarvisFilter.priceMax !== undefined ||
        jarvisFilter.areaMin !== undefined ||
        jarvisFilter.lakefront ||
        jarvisFilter.amenityAdjacent),
  );

  const filteredLots = useMemo(() => {
    const search = query.trim().toLocaleLowerCase("es");
    const filtered = lots.filter((lot) => {
      if (statusFilter !== "all" && lot.status !== statusFilter) return false;
      if (zoneFilter === "interior" && lot.zone !== "interior") return false;
      if (zoneFilter === "ribera" && !lot.lakefront) return false;
      if (zoneFilter === "amenidades" && !lot.amenityAdjacent) return false;
      if (
        jarvisFilter?.priceMax !== undefined &&
        lot.listPrice > jarvisFilter.priceMax
      ) {
        return false;
      }
      if (
        jarvisFilter?.areaMin !== undefined &&
        lot.areaM2 < jarvisFilter.areaMin
      ) {
        return false;
      }
      if (jarvisFilter?.lakefront && !lot.lakefront) return false;
      if (jarvisFilter?.amenityAdjacent && !lot.amenityAdjacent) return false;
      if (search) {
        const haystack = [
          lot.id,
          `lote ${lot.number}`,
          lot.street,
          MIRAVEL_CATEGORY_LABELS[lot.category],
          MIRAVEL_ZONE_LABELS[lot.zone],
          MIRAVEL_STATUS_LABELS[lot.status],
        ]
          .join(" ")
          .toLocaleLowerCase("es");
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sort === "precio-asc") return a.listPrice - b.listPrice;
      if (sort === "precio-desc") return b.listPrice - a.listPrice;
      if (sort === "area-desc") return b.areaM2 - a.areaM2;
      const statusDelta = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      return statusDelta !== 0 ? statusDelta : a.number - b.number;
    });
  }, [jarvisFilter, lots, query, sort, statusFilter, zoneFilter]);

  const filteredArea = useMemo(
    () => filteredLots.reduce((total, lot) => total + lot.areaM2, 0),
    [filteredLots],
  );
  const filteredRevenue = useMemo(
    () => filteredLots.reduce((total, lot) => total + lot.listPrice, 0),
    [filteredLots],
  );

  const availablePrices = useMemo(
    () =>
      lots
        .filter((lot) => lot.status === "disponible")
        .map((lot) => lot.listPrice),
    [lots],
  );
  const priceFrom = availablePrices.length
    ? Math.min(...availablePrices)
    : Math.min(...lots.map((lot) => lot.listPrice));

  const hasFilters =
    statusFilter !== "all" ||
    zoneFilter !== "all" ||
    query.trim().length > 0 ||
    hasJarvisFilter;

  function clearAll() {
    onStatusFilterChange("all");
    onZoneFilterChange("all");
    onQueryChange("");
    onClearJarvisFilter();
  }

  return (
    <section id="lotes" className="mv-view bg-[#3F101B] text-[#F4EEDF]">
      <div className="mv-topo pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -right-24 top-10 h-[420px] w-[420px] rounded-full bg-[#6B1E2E]/40 blur-[140px]" />

      <div className="mv-view-inner">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[760px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#D9B777]" />
              <p className="mv-eyebrow text-[#D9B777]">
                Inventario · {lots.length} lotes
              </p>
            </div>
            <h2 className="mv-title mt-3 text-[clamp(1.9rem,3.8vw,3.2rem)] text-[#F4EEDF]">
              Encuentra tu lote{" "}
              <span className="text-[#D9B777]">en Miravel.</span>
            </h2>
            <p className="mv-body mv-soft-shadow mt-3 max-w-[640px] text-[0.92rem] text-[#F4EEDF]/78">
              Filtra por estatus, zona o ribera del lago, busca por número de
              lote o calle y abre la ficha completa de cada lote.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#9DAF8B]/40 bg-[#9DAF8B]/10 px-4 py-3">
              <p className="mv-num mv-soft-shadow text-[1.5rem] leading-none text-[#9DAF8B]">
                {statusCounts.disponible}
              </p>
              <p className="mt-1.5 mv-soft-shadow text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#F4EEDF]/70">
                disponibles
              </p>
            </div>
            <div className="rounded-2xl border border-[#B5893F]/32 bg-[#1B070D]/40 px-4 py-3">
              <p className="mv-num mv-soft-shadow text-[1.5rem] leading-none text-[#F4EEDF]">
                {formatCompactMxn(priceFrom)}
              </p>
              <p className="mt-1.5 mv-soft-shadow text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#F4EEDF]/70">
                desde
              </p>
            </div>
            <div className="rounded-2xl border border-[#B5893F]/32 bg-[#1B070D]/40 px-4 py-3">
              <p className="mv-num mv-soft-shadow text-[1.5rem] leading-none text-[#F4EEDF]">
                {lots.length}
              </p>
              <p className="mt-1.5 mv-soft-shadow text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#F4EEDF]/70">
                lotes totales
              </p>
            </div>
          </div>
        </div>

        {/* Filter panel */}
        <div className="mt-6 rounded-[22px] border border-[#B5893F]/30 bg-[#1B070D]/45 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-[#B5893F]/30 bg-[#2B0D15]/60 px-4">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#D9B777]/70" />
              <input
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Buscar lote, calle o zona…"
                aria-label="Buscar lote"
                className="min-w-0 flex-1 bg-transparent text-[0.82rem] text-[#F4EEDF] outline-none placeholder:text-[#F4EEDF]/32"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="Limpiar búsqueda"
                  className="text-[#F4EEDF]/45 hover:text-[#F4EEDF]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex h-11 items-center gap-2 rounded-full border border-[#B5893F]/30 bg-[#2B0D15]/60 px-3.5 text-[0.66rem] text-[#F4EEDF]/60">
                <span className="sr-only">Ordenar por</span>
                <select
                  value={sort}
                  onChange={(event) =>
                    onSortChange(event.target.value as MiravelSort)
                  }
                  className="bg-transparent text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[#F4EEDF]/82 outline-none [&>option]:bg-[#2B0D15] [&>option]:text-[#F4EEDF]"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={onOpenMasterplan}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D9B777]/50 px-4 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#D9B777] transition-colors hover:bg-[#D9B777] hover:text-[#3F101B]"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Ver en masterplan
              </button>

              {onOpenAdmin ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#F4EEDF]/18 px-4 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#F4EEDF]/66 transition-colors hover:border-[#D9B777]/55 hover:text-[#F4EEDF]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Inventario
              </button>
              ) : null}
            </div>
          </div>

          <div className="mv-rule my-4" />

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {MIRAVEL_STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.id;
                const count =
                  filter.id === "all" ? lots.length : statusCounts[filter.id];
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onStatusFilterChange(filter.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.64rem] font-bold uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-[#D9B777] bg-[#D9B777] text-[#3F101B]"
                        : "border-[#F4EEDF]/16 text-[#F4EEDF]/66 hover:border-[#D9B777]/55 hover:text-[#F4EEDF]"
                    }`}
                  >
                    {filter.label}
                    <span
                      className={`mv-num text-[0.58rem] ${
                        active ? "text-[#3F101B]/65" : "text-[#D9B777]/80"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {ZONE_FILTERS.map((filter) => {
                const active = zoneFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onZoneFilterChange(filter.id)}
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1.5 text-[0.66rem] font-medium transition-colors ${
                      active
                        ? "bg-[#6B1E2E] text-[#F4EEDF] ring-1 ring-[#D9B777]/50"
                        : "text-[#F4EEDF]/52 hover:bg-[#F4EEDF]/8 hover:text-[#F4EEDF]"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {hasJarvisFilter && jarvisFilter ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="mv-eyebrow text-[0.5rem] text-[#D9B777]">
                  Filtro del asistente
                </span>
                {jarvisFilter.priceMax !== undefined ? (
                  <span className="rounded-full border border-[#9DAF8B]/45 bg-[#9DAF8B]/12 px-3 py-1 text-[0.64rem] text-[#F4EEDF]/82">
                    Hasta {formatMxn(jarvisFilter.priceMax)}
                  </span>
                ) : null}
                {jarvisFilter.areaMin !== undefined ? (
                  <span className="rounded-full border border-[#9DAF8B]/45 bg-[#9DAF8B]/12 px-3 py-1 text-[0.64rem] text-[#F4EEDF]/82">
                    Desde {formatArea(jarvisFilter.areaMin)}
                  </span>
                ) : null}
                {jarvisFilter.lakefront ? (
                  <span className="rounded-full border border-[#9DAF8B]/45 bg-[#9DAF8B]/12 px-3 py-1 text-[0.64rem] text-[#F4EEDF]/82">
                    Frente al lago
                  </span>
                ) : null}
                {jarvisFilter.amenityAdjacent ? (
                  <span className="rounded-full border border-[#9DAF8B]/45 bg-[#9DAF8B]/12 px-3 py-1 text-[0.64rem] text-[#F4EEDF]/82">
                    Junto a amenidades
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={onClearJarvisFilter}
                  className="text-[0.62rem] font-bold uppercase tracking-[0.1em] text-[#D9B777]/80 underline decoration-[#D9B777]/35 underline-offset-4"
                >
                  Quitar
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Results summary */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="mv-soft-shadow text-[0.78rem] text-[#F4EEDF]/72">
            <span className="mv-num font-bold text-[#F4EEDF]">
              {filteredLots.length}
            </span>{" "}
            de {lots.length} lotes ·{" "}
            <span className="mv-num font-bold text-[#F4EEDF]">
              {formatArea(filteredArea)}
            </span>{" "}
            de superficie
            {mode !== "client" ? (
              <>
                {" "}· valor de lista{" "}
                <span className="mv-num font-bold text-[#D9B777]">
                  {formatCompactMxn(filteredRevenue)}
                </span>
              </>
            ) : null}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex w-fit items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#D9B777]/80 transition-colors hover:text-[#D9B777]"
            >
              <RotateCcw className="h-3 w-3" />
              Limpiar filtros
            </button>
          ) : null}
        </div>

        {/* Grid */}
        {filteredLots.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filteredLots.map((lot) => {
              const style = MIRAVEL_STATUS_MAP[lot.status];
              const bounds = boundsById.get(lot.id);
              return (
                <button
                  key={lot.id}
                  type="button"
                  onClick={() => onOpenLot(lot)}
                  className="group flex flex-col overflow-hidden rounded-[22px] border border-[#B5893F]/28 bg-[#1B070D]/45 text-left transition-all hover:border-[#D9B777]/60 hover:bg-[#1B070D]/70"
                >
                  <div className="flex items-center gap-3 border-b border-[#B5893F]/20 px-4 py-3.5">
                    <span className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#EFE7D2] p-1">
                      {bounds ? (
                        <svg
                          viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
                          className="h-full w-full"
                          aria-hidden="true"
                        >
                          <path
                            d={lot.path}
                            fill={style.fill}
                            stroke="#2B1D1A"
                            strokeWidth={Math.max(bounds.width, bounds.height) * 0.025}
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="mv-title block text-[1.3rem] leading-none text-[#F4EEDF]">
                          {lot.id}
                          {lot.id === "L-19" ? (
                            <span className="ml-1.5 inline-block rounded-full border border-[#D9B777]/45 bg-[#D9B777]/16 px-1.5 py-0.5 align-middle font-sans text-[0.44rem] font-bold uppercase tracking-[0.1em] text-[#D9B777]">
                              Casa Muestra
                            </span>
                          ) : null}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.54rem] font-bold uppercase tracking-[0.12em] ${style.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${style.dotClass}`}
                          />
                          {MIRAVEL_STATUS_LABELS[lot.status]}
                        </span>
                      </span>
                      <span className="mt-1.5 block truncate text-[0.74rem] text-[#F4EEDF]/52">
                        {lot.street}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 px-4 py-3">
                    <div>
                      <p className="text-[0.54rem] font-bold uppercase tracking-[0.16em] text-[#D9B777]/70">
                        Superficie
                      </p>
                      <p className="mv-num mt-1 text-[0.98rem] font-bold text-[#F4EEDF]">
                        {formatArea(lot.areaM2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[0.54rem] font-bold uppercase tracking-[0.16em] text-[#D9B777]/70">
                        Precio / m²
                      </p>
                      <p className="mv-num mt-1 text-[0.98rem] font-bold text-[#F4EEDF]">
                        {formatMxn(lot.pricePerM2)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#B5893F]/20 px-4 py-3">
                    <div>
                      <p className="text-[0.54rem] font-bold uppercase tracking-[0.16em] text-[#D9B777]/70">
                        Total MXN
                      </p>
                      <p className="mv-num mt-1 text-[1.15rem] leading-none text-[#D9B777]">
                        {formatMxn(lot.listPrice)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#F4EEDF]/62 transition-colors group-hover:text-[#D9B777]">
                      Ver ficha
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[#B5893F]/40 bg-[#1B070D]/35 px-6 py-14 text-center">
            <p className="mv-title text-[1.5rem] text-[#F4EEDF]">
              No hay lotes con estos filtros.
            </p>
            <p className="mt-2 max-w-[420px] text-[0.86rem] text-[#F4EEDF]/55">
              Prueba con otra zona, amplía el rango de precio o limpia los
              filtros para volver a ver los 45 lotes.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D9B777] px-5 py-3 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#3F101B] transition-colors hover:bg-[#F4EEDF]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar filtros
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
