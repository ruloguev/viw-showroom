"use client";

import {
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import Image from "next/image";
import { useDeferredValue, useMemo, useState } from "react";
import {
  formatArea,
  formatMxn,
  LAND_STATUS_COLORS,
  LAND_STATUS_LABELS,
} from "@/lib/madreceiba";
import type {
  LandCluster,
  LandLot,
  LandStatus,
  MadreceibaMode,
} from "@/types/madreceiba.types";

type StatusFilter = LandStatus | "all";
type SortMode = "lot" | "price-asc" | "price-desc" | "area-desc";

export interface JarvisLotFilter {
  priceMax?: number;
  areaMin?: number;
  corner?: boolean;
}

interface MadreceibaLotsExplorerProps {
  lots: LandLot[];
  mode: MadreceibaMode;
  activeCluster: LandCluster | "all";
  onClusterChange: (cluster: LandCluster | "all") => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (status: StatusFilter) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onOpenLot: (lot: LandLot) => void;
  onOpenDream: () => void;
  onOpenMasterplan: () => void;
  onOpenAdmin: () => void;
  jarvisFilter?: JarvisLotFilter | null;
  onClearJarvisFilter?: () => void;
}

export default function MadreceibaLotsExplorer({
  lots,
  mode,
  activeCluster,
  onClusterChange,
  statusFilter,
  onStatusFilterChange,
  query,
  onQueryChange,
  onOpenLot,
  onOpenDream,
  onOpenMasterplan,
  onOpenAdmin,
  jarvisFilter = null,
  onClearJarvisFilter,
}: MadreceibaLotsExplorerProps) {
  const [sort, setSort] = useState<SortMode>("lot");
  const deferredQuery = useDeferredValue(query);
  const isAdvisor = mode === "advisor";
  const effectiveSort: SortMode =
    !isAdvisor && (sort === "price-asc" || sort === "price-desc") ? "lot" : sort;

  const filteredLots = useMemo(() => {
    const search = deferredQuery.trim().toLowerCase();
    const result = lots.filter((lot) => {
      if (activeCluster !== "all" && lot.cluster !== activeCluster) return false;
      if (statusFilter !== "all" && lot.status !== statusFilter) return false;
      if (
        jarvisFilter?.priceMax !== undefined &&
        (lot.listPrice === null || lot.listPrice > jarvisFilter.priceMax)
      ) {
        return false;
      }
      if (
        jarvisFilter?.areaMin !== undefined &&
        lot.areaM2 < jarvisFilter.areaMin
      ) {
        return false;
      }
      if (
        jarvisFilter?.corner !== undefined &&
        lot.corner !== jarvisFilter.corner
      ) {
        return false;
      }
      if (search) {
        const haystack = `${lot.code} cluster ${lot.cluster} ${LAND_STATUS_LABELS[lot.status]} ${lot.corner ? "esquina" : "interior"}`;
        if (!haystack.toLowerCase().includes(search)) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      if (effectiveSort === "price-asc") {
        return (a.listPrice ?? Infinity) - (b.listPrice ?? Infinity);
      }
      if (effectiveSort === "price-desc") {
        return (b.listPrice ?? 0) - (a.listPrice ?? 0);
      }
      if (effectiveSort === "area-desc") {
        return b.areaM2 - a.areaM2;
      }
      return a.cluster - b.cluster || a.lotNumber - b.lotNumber;
    });
  }, [
    activeCluster,
    deferredQuery,
    effectiveSort,
    jarvisFilter,
    lots,
    statusFilter,
  ]);

  const availableLots = useMemo(
    () => lots.filter((lot) => lot.status === "available"),
    [lots],
  );
  const priceFrom = useMemo(
    () =>
      Math.min(
        ...availableLots
          .map((lot) => lot.listPrice)
          .filter((value): value is number => typeof value === "number"),
      ),
    [availableLots],
  );

  const counts = useMemo(
    () => ({
      all: lots.length,
      available: lots.filter((lot) => lot.status === "available").length,
      reserved: lots.filter((lot) => lot.status === "reserved").length,
      sold: lots.filter((lot) => lot.status === "sold").length,
    }),
    [lots],
  );

  const featuredLot = lots.find((lot) => lot.featured) ?? null;
  const showFeatured =
    featuredLot &&
    statusFilter === "available" &&
    activeCluster === "all" &&
    !deferredQuery.trim();

  return (
    <section className="relative h-full w-full overflow-hidden bg-[#101b17]">
      <div className="pointer-events-none absolute inset-0 mrd-grid opacity-[0.14]" />
      <div className="pointer-events-none absolute -right-40 top-0 h-[620px] w-[620px] rounded-full bg-[#005b43]/25 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-60 left-1/4 h-[520px] w-[520px] rounded-full bg-[#D33E00]/8 blur-[150px]" />

      <div className="relative h-full overflow-y-auto overscroll-contain px-4 pb-32 pt-[92px] mrd-scrollbar md:pl-[104px] md:pr-6 md:pt-[112px] lg:pl-[116px] lg:pr-8 lg:pt-[118px]">
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-6">
          <header className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
            <div className="max-w-[700px]">
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-[#D33E00]" />
                <p className="mrd-mono text-[7px] text-[#F1E8DD]/46">
                  Inventario · Etapa 1 · 280 lotes
                </p>
              </div>
              <h1 className="mrd-serif mt-3 text-[clamp(2.4rem,4.8vw,4.6rem)] font-light leading-[0.9] tracking-[-0.055em]">
                Encuentra
                <br />
                <span className="italic text-[#F1E8DD]/58">tu lugar.</span>
              </h1>
              <p className="mt-3 max-w-[430px] text-[10px] leading-[1.75] text-[#F1E8DD]/42">
                Filtra por cluster, estatus o medida. Cada lote guarda su
                geometría, superficie y planes de pago.{" "}
                {isAdvisor
                  ? "Consulta su precio de lista y arma la ficha."
                  : "Abre su ficha y cotiza el plan que prefieras."}
              </p>
            </div>

            <div className="flex flex-wrap items-stretch gap-2">
              <div className="mrd-glass flex min-w-[120px] flex-col justify-center rounded-2xl px-4 py-3">
                <p className="mrd-mono text-[6px] text-[#F1E8DD]/30">
                  Disponibles
                </p>
                <p className="mrd-serif mt-1 text-[24px] leading-none">
                  {String(counts.available).padStart(2, "0")}
                  <span className="ml-1 font-sans text-[9px] tracking-normal text-[#F1E8DD]/28">
                    / {counts.all}
                  </span>
                </p>
              </div>
              <div className="mrd-glass flex min-w-[130px] flex-col justify-center rounded-2xl px-4 py-3">
                <p className="mrd-mono text-[6px] text-[#F1E8DD]/30">
                  {isAdvisor ? "Precio desde" : "Planes de pago"}
                </p>
                <p className="mt-1 text-[13px] font-medium text-[#F1E8DD]/82">
                  {isAdvisor ? formatMxn(priceFrom) : "Contado y MSI"}
                </p>
              </div>
              {isAdvisor ? (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="mrd-glass flex items-center gap-2 rounded-2xl px-4 py-3 text-left transition-colors hover:border-[#F1E8DD]/26"
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8FC9A8] opacity-40" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#8FC9A8]" />
                  </span>
                  <span>
                    <span className="mrd-mono block text-[6px] text-[#F1E8DD]/30">
                      Inventario
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-[#F1E8DD]/72">
                      Editar en vivo
                      <SlidersHorizontal className="h-2.5 w-2.5 opacity-50" />
                    </span>
                  </span>
                </button>
              ) : null}
            </div>
          </header>

          <div className="mrd-glass sticky top-0 z-20 flex flex-col gap-3 rounded-2xl p-3 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto mrd-no-scrollbar">
              {(["all", 1, 2, 3] as const).map((cluster) => {
                const active = activeCluster === cluster;
                return (
                  <button
                    key={String(cluster)}
                    type="button"
                    onClick={() => onClusterChange(cluster)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-[8px] font-medium transition-colors ${
                      active
                        ? "border-[#F1E8DD] bg-[#F1E8DD] text-[#1b2526]"
                        : "border-[#F1E8DD]/12 text-[#F1E8DD]/45 hover:border-[#F1E8DD]/28 hover:text-[#F1E8DD]/80"
                    }`}
                  >
                    {cluster === "all" ? "Toda la etapa" : `Cluster 0${cluster}`}
                  </button>
                );
              })}
              <span className="mx-1 h-4 w-px shrink-0 bg-[#F1E8DD]/12" />
              {(
                [
                  ["available", "Disponibles"],
                  ["reserved", "Apartados"],
                  ["sold", "Vendidos"],
                  ["all", "Todos"],
                ] as [StatusFilter, string][]
              ).map(([status, label]) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onStatusFilterChange(status)}
                    className={`shrink-0 rounded-full px-2.5 py-1.5 text-[8px] transition-colors ${
                      active
                        ? "bg-[#F1E8DD]/10 text-[#F1E8DD]"
                        : "text-[#F1E8DD]/32 hover:text-[#F1E8DD]/65"
                    }`}
                  >
                    {label}
                    <span className="ml-1 text-[6.5px] opacity-45">
                      {counts[
                        status === "all" ? "all" : status
                      ]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#F1E8DD]/12 bg-[#101b17]/45 px-3 lg:w-[210px] lg:flex-none">
                <Search className="h-3 w-3 shrink-0 text-[#F1E8DD]/30" />
                <input
                  value={query}
                  onChange={(event) => onQueryChange(event.target.value)}
                  placeholder="Buscar lote, C1-79…"
                  className="min-w-0 flex-1 bg-transparent text-[9px] text-[#F1E8DD] outline-none placeholder:text-[#F1E8DD]/26"
                />
              </label>
              <select
                value={effectiveSort}
                onChange={(event) => setSort(event.target.value as SortMode)}
                className="h-9 rounded-full border border-[#F1E8DD]/12 bg-[#101b17] px-3 text-[8px] text-[#F1E8DD]/65 outline-none"
                aria-label="Ordenar lotes"
              >
                <option value="lot">Lote</option>
                {isAdvisor ? (
                  <>
                    <option value="price-asc">Precio ↑</option>
                    <option value="price-desc">Precio ↓</option>
                  </>
                ) : null}
                <option value="area-desc">Superficie ↓</option>
              </select>
              <button
                type="button"
                onClick={onOpenMasterplan}
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#F1E8DD]/12 px-3 text-[8px] text-[#F1E8DD]/48 transition-colors hover:border-[#F1E8DD]/28 hover:text-[#F1E8DD]"
              >
                Mapa
                <ArrowUpRight className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>

          {jarvisFilter &&
          (jarvisFilter.priceMax !== undefined ||
            jarvisFilter.areaMin !== undefined ||
            jarvisFilter.corner !== undefined) ? (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E8734A]/22 bg-[#E8734A]/8 px-3.5 py-2.5">
              <span className="mrd-mono text-[6px] text-[#E8734A]">
                Filtro del asistente
              </span>
              {isAdvisor && jarvisFilter.priceMax !== undefined ? (
                <span className="rounded-full border border-[#F1E8DD]/12 px-2 py-0.5 text-[7px] text-[#F1E8DD]/55">
                  Hasta {formatMxn(jarvisFilter.priceMax)}
                </span>
              ) : null}
              {jarvisFilter.areaMin !== undefined ? (
                <span className="rounded-full border border-[#F1E8DD]/12 px-2 py-0.5 text-[7px] text-[#F1E8DD]/55">
                  Desde {jarvisFilter.areaMin.toLocaleString("es-MX")} m²
                </span>
              ) : null}
              {jarvisFilter.corner !== undefined ? (
                <span className="rounded-full border border-[#F1E8DD]/12 px-2 py-0.5 text-[7px] text-[#F1E8DD]/55">
                  {jarvisFilter.corner ? "Solo esquina" : "Solo interiores"}
                </span>
              ) : null}
              {onClearJarvisFilter ? (
                <button
                  type="button"
                  onClick={onClearJarvisFilter}
                  className="ml-auto flex items-center gap-1 text-[7px] text-[#F1E8DD]/40 transition-colors hover:text-[#F1E8DD]"
                >
                  <X className="h-2.5 w-2.5" />
                  Quitar filtro
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center justify-between px-1">
            <p className="mrd-mono text-[7px] text-[#F1E8DD]/30">
              {filteredLots.length} lotes · orden{" "}
              {effectiveSort === "lot"
                ? "por número"
                : effectiveSort === "price-asc"
                  ? "precio ascendente"
                  : effectiveSort === "price-desc"
                    ? "precio descendente"
                    : "superficie"}
            </p>
            <p className="mrd-mono hidden text-[6.5px] text-[#F1E8DD]/22 sm:block">
              {isAdvisor ? "Precios en MXN" : "Cotiza por WhatsApp"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {showFeatured && featuredLot ? (
              <FeaturedLotCard
                lot={featuredLot}
                mode={mode}
                onOpenLot={onOpenLot}
                onOpenDream={onOpenDream}
              />
            ) : null}

            {filteredLots.map((lot) => (
              <LotCard
                key={lot.code}
                lot={lot}
                mode={mode}
                onOpenLot={onOpenLot}
              />
            ))}
          </div>

          {filteredLots.length === 0 ? (
            <div className="mrd-glass flex flex-col items-center justify-center rounded-3xl px-6 py-20 text-center">
              <Sparkles className="h-5 w-5 text-[#F1E8DD]/25" />
              <p className="mrd-serif mt-4 text-[28px] leading-none">
                No encontramos lotes con ese filtro.
              </p>
              <p className="mt-2 text-[10px] text-[#F1E8DD]/38">
                Prueba con otro cluster, estatus o número de lote.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClusterChange("all");
                  onStatusFilterChange("all");
                  onQueryChange("");
                }}
                className="mt-5 rounded-full border border-[#F1E8DD]/18 px-4 py-2 text-[8px] uppercase tracking-[0.1em] text-[#F1E8DD]/60 hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD]"
              >
                Limpiar filtros
              </button>
            </div>
          ) : null}

          <p className="px-1 text-[8px] leading-relaxed text-[#F1E8DD]/22">
            {isAdvisor
              ? "Precios de lista en pesos mexicanos, sujetos a cambios sin previo aviso. Superficies y planes conforme al inventario de Etapa 1. Los lotes vendidos pueden no mostrar precio."
              : "Superficies y planes conforme al inventario de Etapa 1. El precio y las condiciones se comparten en la cotización por WhatsApp."}
          </p>
        </div>
      </div>
    </section>
  );
}

function LotCard({
  lot,
  mode,
  onOpenLot,
}: {
  lot: LandLot;
  mode: MadreceibaMode;
  onOpenLot: (lot: LandLot) => void;
}) {
  const isAdvisor = mode === "advisor";
  const statusColor = LAND_STATUS_COLORS[lot.status];
  const bounds = lot.geometry.bounds;
  const width = Math.max(bounds.maxX - bounds.minX, 1);
  const height = Math.max(bounds.maxY - bounds.minY, 1);
  const padding = Math.max(width, height) * 0.12 + 3;
  const viewBox = `${bounds.minX - padding} ${bounds.minY - padding} ${width + padding * 2} ${height + padding * 2}`;

  return (
    <button
      type="button"
      onClick={() => onOpenLot(lot)}
      className="mrd-glass group relative overflow-hidden rounded-2xl text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F1E8DD]/26"
    >
      <div className="flex items-center justify-between border-b border-[#F1E8DD]/8 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="mrd-mono text-[6px] text-[#F1E8DD]/30">
            Cluster 0{lot.cluster}
          </span>
          <span className="h-2.5 w-px bg-[#F1E8DD]/12" />
          <span className="mrd-serif text-[18px] leading-none tracking-[-0.04em]">
            {lot.code}
          </span>
          {lot.featured ? (
            <span className="rounded-full bg-[#D33E00]/15 px-1.5 py-0.5 text-[5.5px] font-medium uppercase tracking-[0.08em] text-[#E8734A]">
              Muestra
            </span>
          ) : null}
        </div>
        <span
          className="flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[6px] font-medium"
          style={{ color: statusColor, background: `${statusColor}14` }}
        >
          <span
            className="h-1 w-1 rounded-full"
            style={{ background: statusColor }}
          />
          {LAND_STATUS_LABELS[lot.status]}
        </span>
      </div>

      <div className="relative h-[128px] overflow-hidden bg-[#0d1713]">
        <div className="absolute inset-0 mrd-grid opacity-50" />
        <svg
          viewBox={viewBox}
          className="absolute inset-0 h-full w-full p-4 transition-transform duration-500 group-hover:scale-[1.04]"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <path
            d={lot.geometry.d}
            fill={
              lot.status === "reserved"
                ? "rgba(211, 100, 20, 0.24)"
                : lot.status === "sold"
                  ? "rgba(241, 232, 221, 0.035)"
                  : "rgba(241, 232, 221, 0.07)"
            }
            stroke={
              lot.status === "sold"
                ? "rgba(241, 232, 221, 0.24)"
                : statusColor
            }
            strokeWidth="1.2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className="absolute bottom-2.5 left-3.5 text-[8px] text-[#F1E8DD]/35">
          {formatArea(lot.areaM2)}
        </span>
        <span className="absolute bottom-2.5 right-3.5 flex items-center gap-1 text-[8px] text-[#F1E8DD]/35">
          {lot.corner ? "Esquina" : "Interior"}
        </span>
        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-[#F1E8DD]/12 text-[#F1E8DD]/35 transition-all group-hover:border-[#F1E8DD]/30 group-hover:text-[#F1E8DD]">
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>

      <div className="flex items-end justify-between gap-3 px-3.5 py-3">
        {isAdvisor ? (
          <>
            <div>
              <p className="mrd-mono text-[5.5px] text-[#F1E8DD]/26">
                Precio de lista
              </p>
              <p className="mt-1 text-[11px] font-medium tracking-[0.005em] text-[#F1E8DD]/80">
                {lot.listPrice
                  ? formatMxn(lot.listPrice, { cents: true })
                  : "Por confirmar"}
              </p>
            </div>
            <p className="text-right text-[7px] leading-tight text-[#F1E8DD]/28">
              {lot.pricePerM2
                ? `${formatMxn(lot.pricePerM2, { cents: true })}`
                : "—"}
              <br />
              por m²
            </p>
          </>
        ) : (
          <>
            <div>
              <p className="mrd-mono text-[5.5px] text-[#F1E8DD]/30">
                Precio
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[10px] font-medium text-[#F1E8DD]/78">
                <MessageCircle className="h-3 w-3 text-[#8FC9A8]" />
                Cotizar este lote
              </p>
            </div>
            <span className="rounded-full border border-[#F1E8DD]/16 px-2 py-1 text-[6px] uppercase tracking-[0.08em] text-[#F1E8DD]/45 transition-colors group-hover:border-[#F1E8DD]/32 group-hover:text-[#F1E8DD]">
              WhatsApp
            </span>
          </>
        )}
      </div>
    </button>
  );
}

function FeaturedLotCard({
  lot,
  mode,
  onOpenLot,
  onOpenDream,
}: {
  lot: LandLot;
  mode: MadreceibaMode;
  onOpenLot: (lot: LandLot) => void;
  onOpenDream: () => void;
}) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#F1E8DD]/18 bg-[#0d1713] sm:col-span-2">
      <div className="absolute inset-0">
        <Image
          src="/madreceiba/amenities/03-noche.webp"
          alt="Casa concepto del lote C1-79"
          fill
          sizes="(max-width: 768px) 100vw, 760px"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1410]/96 via-[#0b1410]/78 to-[#0b1410]/18" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1410]/80 via-transparent to-transparent" />
      </div>

      <div className="relative flex min-h-[280px] flex-col justify-between p-5 md:min-h-[310px] md:p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-[#D33E00] px-2.5 py-1 text-[6.5px] font-semibold uppercase tracking-[0.12em] text-white">
            Lote muestra · C1-79
          </span>
          <span className="mrd-mono text-[6px] text-[#F1E8DD]/38">
            Cluster 01 · Disponible
          </span>
        </div>

        <div className="max-w-[440px]">
          <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/45">
            Una casa posible · Visualización 360°
          </p>
          <h2 className="mrd-serif mt-2 text-[clamp(2rem,4vw,3.2rem)] font-light leading-[0.9] tracking-[-0.055em]">
            Construye
            <br />
            <span className="italic text-[#F1E8DD]/72">tus sueños.</span>
          </h2>
          <p className="mt-2 max-w-[300px] text-[9px] leading-relaxed text-[#F1E8DD]/45">
            {formatArea(lot.areaM2)}
            {mode === "advisor" && lot.listPrice
              ? ` · ${formatMxn(lot.listPrice)}`
              : " · Precio a cotizar"}{" "}
            · Lote interior. Mira la animación y recorre la casa concepto.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDream}
              className="flex items-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-2.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              Vivir la experiencia
            </button>
            <button
              type="button"
              onClick={() => onOpenLot(lot)}
              className="flex items-center gap-1.5 rounded-full border border-[#F1E8DD]/22 px-4 py-2.5 text-[8px] uppercase tracking-[0.1em] text-[#F1E8DD]/62 transition-colors hover:border-[#F1E8DD]/42 hover:text-[#F1E8DD]"
            >
              Ver ficha
              <ArrowRight className="h-2.5 w-2.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
