"use client";

import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  Minus,
  Mountain,
  Move,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trees,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MIRAVEL_CATEGORY_LABELS,
  MIRAVEL_MODEL_HOME_LOT_ID,
} from "@/data/miravel";
import {
  formatArea,
  formatCompactMxn,
  formatMxn,
  formatPricePerM2,
  MIRAVEL_STATUS_FILTERS,
  MIRAVEL_STATUS_LABELS,
  MIRAVEL_STATUS_MAP,
} from "@/lib/miravel";
import { MIRAVEL_PLAN } from "@/data/miravel-lotes";
import type {
  MiravelLot,
  MiravelStatus,
  MiravelStatusFilter,
  MiravelZoneFilter,
} from "@/types/miravel.types";

const MIN_SCALE = 0.5;
const MAX_SCALE = 4;
const PAN_PADDING = 320;

const ZONE_FILTERS: { id: MiravelZoneFilter; label: string }[] = [
  { id: "all", label: "Todas las zonas" },
  { id: "interior", label: "Interior" },
  { id: "ribera", label: "Ribera del lago" },
  { id: "amenidades", label: "Junto a amenidades" },
];

interface MiravelMasterplanProps {
  lots: MiravelLot[];
  statusFilter: MiravelStatusFilter;
  onStatusFilterChange: (filter: MiravelStatusFilter) => void;
  zoneFilter: MiravelZoneFilter;
  onZoneFilterChange: (zone: MiravelZoneFilter) => void;
  selectedLotId: string | null;
  onSelectLot: (lot: MiravelLot) => void;
  onExploreLots: () => void;
  onOpenAdmin: () => void;
  onOpenModelHomePanorama: () => void;
  mode?: import("@/types/miravel.types").MiravelMode;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function MiravelMasterplan({
  lots,
  statusFilter,
  onStatusFilterChange,
  zoneFilter,
  onZoneFilterChange,
  selectedLotId,
  onSelectLot,
  onExploreLots,
  onOpenModelHomePanorama,
  mode = "client",
}: MiravelMasterplanProps) {
  const [showStations, setShowStations] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Mobile parameter panel starts expanded so the filters are discoverable;
  // one tap on its header collapses it to a slim summary bar.
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(true);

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

  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [hoveredLotId, setHoveredLotId] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const didInitialFitRef = useRef(false);
  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const visibleLots = useMemo(
    () =>
      lots.filter((lot) => {
        if (statusFilter !== "all" && lot.status !== statusFilter) return false;
        if (zoneFilter === "interior" && lot.zone !== "interior") return false;
        if (zoneFilter === "ribera" && lot.zone !== "ribera") return false;
        if (zoneFilter === "amenidades" && !lot.amenityAdjacent) return false;
        return true;
      }),
    [lots, statusFilter, zoneFilter],
  );

  const visibleIds = useMemo(
    () => new Set(visibleLots.map((lot) => lot.id)),
    [visibleLots],
  );

  const visibleArea = useMemo(
    () => visibleLots.reduce((total, lot) => total + lot.areaM2, 0),
    [visibleLots],
  );

  const visibleRevenue = useMemo(
    () => visibleLots.reduce((total, lot) => total + lot.listPrice, 0),
    [visibleLots],
  );

  const activeFilterCount =
    (statusFilter !== "all" ? 1 : 0) + (zoneFilter !== "all" ? 1 : 0);

  const hoveredLot = useMemo(
    () => lots.find((lot) => lot.id === hoveredLotId) ?? null,
    [hoveredLotId, lots],
  );

  const computeFitTransform = useCallback(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!viewport || !canvas) return { scale: 1, x: 0, y: 0 };

    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const cw = canvas.offsetWidth || vw;
    const ch = canvas.offsetHeight || vh;
    const isDesktop = window.innerWidth >= 768;

    // Reserve breathing room for the nav bar, side rail, and right summary card.
    const safeLeft = isDesktop ? 124 : 12;
    const safeRight = isDesktop ? 256 : 12;
    const safeTop = isDesktop ? 104 : 12;
    const safeBottom = isDesktop ? 76 : 16;

    const freeWidth = Math.max(240, vw - safeLeft - safeRight);
    const freeHeight = Math.max(200, vh - safeTop - safeBottom);

    const scale = clamp(
      Math.min(freeWidth / cw, freeHeight / ch) * 0.96,
      MIN_SCALE,
      1.15,
    );

    const centerX = safeLeft + freeWidth / 2;
    const centerY = safeTop + freeHeight / 2;

    return {
      scale,
      x: isDesktop ? centerX - vw / 2 : 0,
      y: isDesktop ? centerY - vh / 2 : 0,
    };
  }, []);

  useEffect(() => {
    if (didInitialFitRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      setTransform(computeFitTransform());
      didInitialFitRef.current = true;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [computeFitTransform]);

  useEffect(() => {
    function handleResize() {
      if (!hasInteracted) {
        setTransform(computeFitTransform());
      }
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [computeFitTransform, hasInteracted]);

  const getPanLimits = useCallback((scale: number) => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!viewport) return { limitX: PAN_PADDING, limitY: PAN_PADDING };
    const canvasWidth = canvas?.offsetWidth ?? viewport.clientWidth;
    const canvasHeight = canvas?.offsetHeight ?? viewport.clientHeight;
    return {
      limitX: Math.max(
        PAN_PADDING,
        (canvasWidth * scale - viewport.clientWidth) / 2 + PAN_PADDING,
      ),
      limitY: Math.max(
        PAN_PADDING,
        (canvasHeight * scale - viewport.clientHeight) / 2 + PAN_PADDING,
      ),
    };
  }, []);

  const zoomAt = useCallback(
    (nextScale: number, clientX?: number, clientY?: number) => {
      const viewport = viewportRef.current;
      setHasInteracted(true);
      setTransform((current) => {
        const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
        const { limitX, limitY } = getPanLimits(scale);
        if (!viewport || clientX === undefined || clientY === undefined) {
          return {
            scale,
            x: clamp(current.x, -limitX, limitX),
            y: clamp(current.y, -limitY, limitY),
          };
        }
        const rect = viewport.getBoundingClientRect();
        const offsetX = clientX - rect.left - rect.width / 2;
        const offsetY = clientY - rect.top - rect.height / 2;
        const ratio = scale / current.scale;
        const rawX = offsetX - (offsetX - current.x) * ratio;
        const rawY = offsetY - (offsetY - current.y) * ratio;
        return {
          scale,
          x: clamp(rawX, -limitX, limitX),
          y: clamp(rawY, -limitY, limitY),
        };
      });
    },
    [getPanLimits],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    function handleWheel(event: WheelEvent) {
      event.preventDefault();
      setHasInteracted(true);
      const direction = event.deltaY > 0 ? -1 : 1;
      setTransform((current) => {
        const nextScale = clamp(
          current.scale * (direction > 0 ? 1.14 : 0.88),
          MIN_SCALE,
          MAX_SCALE,
        );
        const rect = viewport!.getBoundingClientRect();
        const offsetX = event.clientX - rect.left - rect.width / 2;
        const offsetY = event.clientY - rect.top - rect.height / 2;
        const ratio = nextScale / current.scale;
        const rawX = offsetX - (offsetX - current.x) * ratio;
        const rawY = offsetY - (offsetY - current.y) * ratio;
        const canvas = canvasRef.current;
        const canvasWidth = canvas?.offsetWidth ?? rect.width;
        const canvasHeight = canvas?.offsetHeight ?? rect.height;
        const limitX = Math.max(
          PAN_PADDING,
          (canvasWidth * nextScale - rect.width) / 2 + PAN_PADDING,
        );
        const limitY = Math.max(
          PAN_PADDING,
          (canvasHeight * nextScale - rect.height) / 2 + PAN_PADDING,
        );
        return {
          scale: nextScale,
          x: clamp(rawX, -limitX, limitX),
          y: clamp(rawY, -limitY, limitY),
        };
      });
    }

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, []);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      active: true,
      captured: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.x,
      originY: transform.y,
    };
    suppressClickRef.current = false;
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || !drag.active || drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.captured) {
      if (Math.hypot(deltaX, deltaY) <= 6) return;
      drag.captured = true;
      suppressClickRef.current = true;
      setHasInteracted(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture can fail if the pointer was already released.
      }
    }
    const { limitX, limitY } = getPanLimits(transform.scale);
    setTransform((current) => ({
      ...current,
      x: clamp(drag.originX + deltaX, -limitX, limitX),
      y: clamp(drag.originY + deltaY, -limitY, limitY),
    }));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      if (drag.captured) {
        try {
          event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
          // ignore
        }
      }
      dragRef.current = null;
    }
    setDragging(false);
  }

  function resetView() {
    setHasInteracted(false);
    setTransform(computeFitTransform());
  }

  function handleLotClick(lot: MiravelLot) {
    if (suppressClickRef.current) return;
    onSelectLot(lot);
  }

  const activeLot = hoveredLot;

  return (
    <section
      id="masterplan"
      className="relative h-full w-full overflow-hidden bg-[#F4EEDF] text-[#2B1D1A]"
    >
      {/* Subtle architectural topo & warm parchment shading */}
      <div
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 14% 18%, transparent 0 22%, rgba(181,137,63,0.14) 22.4% 22.8%, transparent 23.2% 31%, rgba(181,137,63,0.09) 31.4% 31.8%, transparent 32.2%), radial-gradient(ellipse at 86% 82%, transparent 0 20%, rgba(181,137,63,0.13) 20.4% 20.8%, transparent 21.2% 30%, rgba(181,137,63,0.08) 30.4% 30.8%, transparent 31.2%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,247,236,0.7),transparent_68%)]" />

      {/* Draggable map surface */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`absolute inset-x-0 bottom-[88px] touch-none select-none overflow-hidden transition-[top] duration-300 md:inset-0 ${
          mobileFiltersOpen ? "top-[224px]" : "top-[148px]"
        } ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ touchAction: "none" }}
      >
        <div
          ref={canvasRef}
          className="mv-masterplan-canvas absolute left-1/2 top-1/2"
          style={{
            transform: `translate(calc(-50% + ${transform.x}px), calc(-50% + ${transform.y}px)) scale(${transform.scale})`,
            transition: dragging ? "none" : "transform 200ms ease-out",
          }}
        >
          <div className="relative aspect-[1804/1180] w-full">
            <svg
              viewBox={`0 0 ${MIRAVEL_PLAN.canvasWidth} ${MIRAVEL_PLAN.canvasHeight}`}
              className="h-full w-full overflow-visible"
              role="img"
              aria-label="Plano maestro conceptual e interactivo de Miravel con 45 lotes; orientación narrativa hacia el volcán y los bosques de la falda, sin norte geográfico"
            >
              {/*
                master-plan.webp is the transparent-background version of
                the plan. Its affine registration against distribucion.png
                places it at x=-250.98, y=-206.20, 2295.98 × 1617.5 inside
                the 1804 × 1180 canvas shared by the lot paths.
              */}
              <image
                href="/miravel/plano/master-plan.webp"
                x={-250.98}
                y={-206.2}
                width={2295.98}
                height={1617.5}
                preserveAspectRatio="none"
              />

              {/* Lots */}
              <g>
                {lots.map((lot) => {
                  const style = MIRAVEL_STATUS_MAP[lot.status];
                  const visible = visibleIds.has(lot.id);
                  const selected = selectedLotId === lot.id;
                  const hovered = hoveredLotId === lot.id;
                  const isModelHome = lot.id === MIRAVEL_MODEL_HOME_LOT_ID;
                  return (
                    <path
                      key={lot.id}
                      d={lot.path}
                      className="mv-lot-path"
                      fill={isModelHome ? "#E8862E" : selected || hovered ? style.hoverFill : style.fill}
                      fillOpacity={visible ? (selected || hovered ? 1 : 0.82) : 0.08}
                      stroke={isModelHome ? "#B45309" : selected ? "#3F101B" : "#F4EEDF"}
                      strokeWidth={isModelHome ? 4 : selected ? 5 : hovered ? 3 : 1.6}
                      strokeOpacity={visible ? 1 : 0.3}
                      vectorEffect="non-scaling-stroke"
                      pointerEvents={visible ? "auto" : "none"}
                      role="button"
                      tabIndex={visible ? 0 : -1}
                      aria-label={`Lote ${lot.id}${isModelHome ? ", casa muestra" : ""}: ${formatArea(lot.areaM2)}, ${lot.street}`}
                      onClick={() => handleLotClick(lot)}
                      onPointerEnter={() => setHoveredLotId(lot.id)}
                      onPointerLeave={() =>
                        setHoveredLotId((current) =>
                          current === lot.id ? null : current,
                        )
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onSelectLot(lot);
                        }
                      }}
                    />
                  );
                })}
              </g>

              {/* Lot numbers */}
              <g pointerEvents="none" aria-hidden="true">
                {lots.map((lot) => {
                  if (!visibleIds.has(lot.id)) return null;
                  const selected = selectedLotId === lot.id;
                  return (
                    <g
                      key={`label-${lot.id}`}
                      transform={`translate(${lot.center[0]} ${lot.center[1]})`}
                    >
                      <rect
                        x={-17}
                        y={-11}
                        width={34}
                        height={22}
                        rx={7}
                        fill={selected ? "#3F101B" : "#F4EEDF"}
                        fillOpacity={selected ? 1 : 0.94}
                        stroke={selected ? "#D9B777" : "rgba(43,29,26,0.16)"}
                        strokeWidth={1}
                      />
                      <text
                        textAnchor="middle"
                        y={5.5}
                        fontSize={15}
                        fontWeight={700}
                        fill={
                          selected
                            ? "#F4EEDF"
                            : lot.status === "vendido"
                              ? "#6B1E2E"
                              : "#2B1D1A"
                        }
                        style={{ fontFamily: "var(--miravel-font-body)" }}
                      >
                        {lot.number}
                      </text>
                      {lot.id === MIRAVEL_MODEL_HOME_LOT_ID ? (
                        <>
                          <circle r={7} fill="#E8862E" opacity={0.35}>
                            <animate attributeName="r" values="7;16;7" dur="2.2s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.35;0;0.35" dur="2.2s" repeatCount="indefinite" />
                          </circle>
                          <circle r={4.5} fill="#E8862E" stroke="#F4EEDF" strokeWidth={1.6} />
                        </>
                      ) : null}
                      {lot.id === MIRAVEL_MODEL_HOME_LOT_ID ? (
                        <g transform="translate(0 22)">
                          <rect
                            x={-48}
                            y={-9}
                            width={96}
                            height={18}
                            rx={9}
                            fill="#3F101B"
                            stroke="#D9B777"
                            strokeWidth={1.2}
                          />
                          <text
                            textAnchor="middle"
                            y={4}
                            fontSize={9.5}
                            fontWeight={700}
                            letterSpacing="0.06em"
                            fill="#F4EEDF"
                            style={{ fontFamily: "var(--miravel-font-body)" }}
                          >
                            CASA MUESTRA
                          </text>
                        </g>
                      ) : null}
                    </g>
                  );
                })}
              </g>

              {/* Station markers — visual reference only (non-interactive) */}
              {showStations ? (
                <g pointerEvents="none" aria-hidden="true">
                  {STATION_POINTS.map((station) => (
                    <g
                      key={station.id}
                      transform={`translate(${station.point[0]} ${station.point[1]})`}
                    >
                      <circle
                        r={19}
                        fill="#3F101B"
                        stroke="#D9B777"
                        strokeWidth={2.2}
                        vectorEffect="non-scaling-stroke"
                      />
                      <text
                        textAnchor="middle"
                        y={6.5}
                        fontSize={18}
                        fontWeight={700}
                        fill="#F4EEDF"
                        style={{ fontFamily: "var(--miravel-font-body)" }}
                      >
                        {station.number}
                      </text>
                    </g>
                  ))}
                </g>
              ) : null}
            </svg>
          </div>
        </div>

        {/* Mobile drag hint */}
        <div
          className={`pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full border border-[#B5893F]/35 bg-[#FBF7EC]/90 px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#3F101B]/72 backdrop-blur-md transition-opacity duration-500 md:hidden ${
            hasInteracted ? "opacity-0" : "opacity-100"
          }`}
        >
          Arrastra para explorar el plano
        </div>
      </div>

      {/* Desktop collapsible left filters drawer */}
      <aside className="absolute left-[100px] top-[96px] z-20 hidden md:flex md:flex-col md:items-start lg:left-[108px]">
        {!filtersOpen ? (
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            aria-expanded={false}
            className="inline-flex h-11 items-center gap-2.5 rounded-full border border-[#B5893F]/45 bg-[#2B0D15]/92 px-4 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#F4EEDF] shadow-[0_18px_45px_-16px_rgba(43,13,21,0.5)] backdrop-blur-xl transition-colors hover:border-[#D9B777] hover:text-[#D9B777]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#D9B777]" />
            Filtros
            {activeFilterCount > 0 ? (
              <span className="mv-num flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D9B777] px-1.5 text-[0.56rem] font-bold text-[#3F101B]">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        ) : (
          <div className="mv-scrollbar max-h-[calc(100dvh-132px)] w-[256px] overflow-y-auto rounded-[22px] border border-[#B5893F]/38 bg-[#2B0D15]/94 p-4 text-[#F4EEDF] shadow-[0_28px_70px_-28px_rgba(43,13,21,0.65)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-px w-5 bg-[#D9B777]" />
                  <p className="mv-eyebrow text-[0.46rem] text-[#D9B777]/85">
                    Masterplan · 45 lotes
                  </p>
                </div>
                <h2 className="mv-title mt-2 text-[1.35rem] leading-[1.06] text-[#F4EEDF]">
                  Elige tu lugar{" "}
                  <span className="text-[#D9B777]">en el plano.</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Minimizar panel de filtros"
                title="Minimizar filtros"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F4EEDF]/18 text-[#F4EEDF]/70 transition-colors hover:border-[#D9B777] hover:text-[#D9B777]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            <div className="mv-rule my-3" />

            <div className="flex flex-col gap-1.5">
              {(["disponible", "apartado", "vendido"] as MiravelStatus[]).map(
                (status) => (
                  <div key={status} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-[3px] border border-[#F4EEDF]/30"
                      style={{ background: MIRAVEL_STATUS_MAP[status].swatch }}
                    />
                    <span className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#F4EEDF]/68">
                      {MIRAVEL_STATUS_LABELS[status]}
                    </span>
                    <span className="mv-num ml-auto text-[0.64rem] font-bold text-[#D9B777]">
                      {statusCounts[status]}
                    </span>
                  </div>
                ),
              )}
            </div>

            <div className="mv-rule my-3" />

            <div className="flex flex-wrap items-center gap-1">
              {MIRAVEL_STATUS_FILTERS.map((filter) => {
                const isActive = statusFilter === filter.id;
                const count =
                  filter.id === "all" ? lots.length : statusCounts[filter.id];
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onStatusFilterChange(filter.id)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.08em] transition-colors ${
                      isActive
                        ? "border-[#D9B777] bg-[#D9B777] text-[#3F101B]"
                        : "border-[#F4EEDF]/16 text-[#F4EEDF]/68 hover:border-[#D9B777]/55 hover:text-[#F4EEDF]"
                    }`}
                  >
                    {filter.label}
                    <span
                      className={`mv-num text-[0.52rem] ${
                        isActive ? "text-[#3F101B]/65" : "text-[#D9B777]/80"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1">
              {ZONE_FILTERS.map((filter) => {
                const isActive = zoneFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onZoneFilterChange(filter.id)}
                    aria-pressed={isActive}
                    className={`rounded-full px-2.5 py-1 text-[0.58rem] font-medium transition-colors ${
                      isActive
                        ? "bg-[#6B1E2E] text-[#F4EEDF] ring-1 ring-[#D9B777]/50"
                        : "text-[#F4EEDF]/56 hover:bg-[#F4EEDF]/8 hover:text-[#F4EEDF]"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setShowStations((current) => !current)}
                aria-pressed={showStations}
                className={`inline-flex h-8 w-fit items-center gap-2 rounded-full border px-3 text-[0.56rem] font-bold uppercase tracking-[0.1em] transition-colors ${
                  showStations
                    ? "border-[#D9B777]/60 bg-[#B5893F]/14 text-[#D9B777]"
                    : "border-[#F4EEDF]/14 text-[#F4EEDF]/45 hover:text-[#F4EEDF]/75"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    showStations ? "bg-[#D9B777]" : "bg-[#F4EEDF]/30"
                  }`}
                />
                Rincones 1–10
              </button>

              <div className="mv-rule my-0.5" />

              <button
                type="button"
                onClick={onExploreLots}
                className="group flex w-full items-center justify-between gap-2.5 rounded-2xl border border-[#D9B777]/45 bg-[#D9B777]/12 px-3.5 py-2.5 text-left transition-colors hover:bg-[#D9B777] hover:text-[#3F101B]"
              >
                <span>
                  <span className="mv-eyebrow block text-[0.44rem] text-[#D9B777] group-hover:text-[#3F101B]/70">
                    Vista de lista
                  </span>
                  <span className="mv-title mt-0.5 block text-[0.86rem] leading-tight text-[#F4EEDF] group-hover:text-[#3F101B]">
                    Explorar {visibleLots.length} lotes
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#D9B777] group-hover:text-[#3F101B]" />
              </button>

            </div>
          </div>
        )}
      </aside>

      {/* Desktop right panel (slimmer) */}
      <aside className="pointer-events-none absolute right-5 top-[96px] z-20 hidden w-[224px] flex-col gap-2.5 md:flex">
        <div className="rounded-[20px] border border-[#B5893F]/36 bg-[#2B0D15]/92 p-3.5 text-[#F4EEDF] shadow-[0_24px_60px_-26px_rgba(43,13,21,0.55)] backdrop-blur-xl">
          <p className="mv-eyebrow text-[0.46rem] text-[#D9B777]/85">
            Selección actual
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2.5">
            <div>
              <p className="mv-num mv-soft-shadow text-[1.35rem] leading-none text-[#F4EEDF]">
                {visibleLots.length}
              </p>
              <p className="mt-1 mv-soft-shadow text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[#F4EEDF]/70">
                lotes
              </p>
            </div>
            <div>
              <p className="mv-num mv-soft-shadow text-[1.15rem] leading-none text-[#F4EEDF]">
                {formatArea(visibleArea)}
              </p>
              <p className="mt-1 mv-soft-shadow text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[#F4EEDF]/70">
                superficie
              </p>
            </div>
            {mode === "advisor" ? (
            <div className="col-span-2 border-t border-[#B5893F]/22 pt-2.5">
              <p className="mv-num mv-soft-shadow text-[1.3rem] leading-none text-[#D9B777]">
                {formatCompactMxn(visibleRevenue)}
              </p>
              <p className="mt-1 mv-soft-shadow text-[0.5rem] font-bold uppercase tracking-[0.12em] text-[#F4EEDF]/70">
                valor de lista en filtro (MXN)
              </p>
            </div>
            ) : null}
          </div>
        </div>

        {activeLot ? (
          <div className="rounded-[20px] border border-[#D9B777]/50 bg-[#1B070D]/94 p-3.5 text-[#F4EEDF] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <p className="mv-eyebrow text-[0.44rem] text-[#F4EEDF]/55">
                Bajo el cursor
              </p>
              <span
                className={`rounded-full px-2 py-0.5 text-[0.48rem] font-bold uppercase tracking-[0.08em] ${MIRAVEL_STATUS_MAP[activeLot.status].badgeClass}`}
              >
                {MIRAVEL_STATUS_LABELS[activeLot.status]}
              </span>
            </div>
            <p className="mv-title mt-1.5 text-[1.4rem] leading-none text-[#F4EEDF]">
              {activeLot.id}
              {activeLot.id === MIRAVEL_MODEL_HOME_LOT_ID ? (
                <span className="ml-2 inline-block rounded-full border border-[#D9B777]/50 bg-[#D9B777]/18 px-2 py-0.5 align-middle font-sans text-[0.46rem] font-bold uppercase tracking-[0.1em] text-[#D9B777]">
                  Casa Muestra
                </span>
              ) : null}
            </p>
            <p className="mt-1 truncate text-[0.68rem] text-[#F4EEDF]/62">
              {activeLot.street}
            </p>
            <p className="mt-1.5 text-[0.68rem] text-[#F4EEDF]/78">
              {formatArea(activeLot.areaM2)} ·{" "}
              {MIRAVEL_CATEGORY_LABELS[activeLot.category]}
            </p>
            <p className="mv-num mt-1.5 text-[0.76rem] font-bold text-[#D9B777]">
              {formatMxn(activeLot.listPrice)} MXN
            </p>
            <p className="mv-num text-[0.62rem] text-[#F4EEDF]/58">
              {formatPricePerM2(activeLot.pricePerM2)}
            </p>
          </div>
        ) : null}

        <div className="rounded-[18px] border border-[#B5893F]/30 bg-[#FBF7EC]/92 p-3 text-[#2B1D1A] shadow-[0_14px_34px_-22px_rgba(43,13,21,0.35)] backdrop-blur-md">
          <p className="mv-eyebrow text-[0.44rem] text-[#6B1E2E]">
            Leyenda · Plano conceptual
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-[0.66rem] leading-snug text-[#2B1D1A]/82">
            {(["disponible", "apartado", "vendido"] as MiravelStatus[]).map(
              (status) => (
                <li key={status} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[3px] border border-[#2B1D1A]/25"
                    style={{ background: MIRAVEL_STATUS_MAP[status].swatch }}
                  />
                  {MIRAVEL_STATUS_LABELS[status]}
                  <span className="mv-num ml-auto font-bold text-[#6B1E2E]">
                    {statusCounts[status]}
                  </span>
                </li>
              ),
            )}
            <li className="flex items-center gap-2">
              <span className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E8862E] opacity-45" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E8862E] ring-1 ring-[#B45309]" />
              </span>
              Lote muestra
              <span className="mv-num ml-auto font-bold text-[#6B1E2E]">
                {MIRAVEL_MODEL_HOME_LOT_ID}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#3F101B] text-[0.44rem] font-bold text-[#F4EEDF] ring-1 ring-[#D9B777]">
                1
              </span>
              Rincones 1–10 (referencia)
            </li>
          </ul>
          <div className="mv-rule my-2.5" />
          <p className="flex items-start gap-1.5 text-[0.62rem] leading-snug text-[#2B1D1A]/78">
            <Mountain className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B1E2E]" aria-hidden="true" />
            <span>
              Orientación conceptual:{" "}
              <strong className="font-bold text-[#3F101B]">
                hacia el volcán / bosques de la falda
              </strong>{" "}
              — referencia narrativa, no norte geográfico ni ubicación real.
            </span>
          </p>
        </div>
      </aside>

      {/* Mobile top overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-[68px] z-20 px-3 pt-3 md:hidden">
        <div className="pointer-events-auto rounded-[22px] border border-[#B5893F]/34 bg-[#2B0D15]/92 p-3.5 text-[#F4EEDF] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              aria-expanded={mobileFiltersOpen}
              aria-label={
                mobileFiltersOpen
                  ? "Achicar panel de filtros"
                  : "Agrandar panel de filtros"
              }
              className="flex min-w-0 flex-1 items-start gap-2 text-left"
            >
              <span className="min-w-0">
                <span className="mv-eyebrow block text-[0.44rem] text-[#D9B777]/80">
                  Masterplan · 45 lotes
                </span>
                <span className="mv-title mt-1.5 block text-[1.25rem] leading-[1.02] text-[#F4EEDF]">
                  Elige tu lugar{" "}
                  <span className="text-[#D9B777]">en el plano.</span>
                </span>
                {!mobileFiltersOpen ? (
                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[0.56rem] font-bold uppercase tracking-[0.08em] text-[#F4EEDF]/62">
                    <span className="rounded-full border border-[#D9B777]/45 bg-[#D9B777]/14 px-2 py-0.5 text-[#D9B777]">
                      {statusFilter === "all"
                        ? "Todos"
                        : MIRAVEL_STATUS_LABELS[statusFilter]}{" "}
                      · {visibleLots.length}
                    </span>
                    <span className="rounded-full border border-[#F4EEDF]/16 px-2 py-0.5">
                      {ZONE_FILTERS.find((zone) => zone.id === zoneFilter)
                        ?.label ?? "Todas las zonas"}
                    </span>
                    {showStations ? (
                      <span className="rounded-full border border-[#F4EEDF]/16 px-2 py-0.5">
                        Rincones
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D9B777]/45 text-[#D9B777]">
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${
                    mobileFiltersOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>
            <div className="shrink-0 rounded-xl border border-[#9DAF8B]/40 bg-[#9DAF8B]/12 px-2.5 py-2 text-right">
              <p className="mv-num text-[1.05rem] leading-none text-[#9DAF8B]">
                {statusCounts.disponible}
              </p>
              <p className="mt-1 text-[0.4rem] font-bold uppercase tracking-[0.1em] text-[#F4EEDF]/50">
                disponibles
              </p>
            </div>
          </div>

          {mobileFiltersOpen ? (
            <>
          <div className="mv-no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto">
            {MIRAVEL_STATUS_FILTERS.map((filter) => {
              const isActive = statusFilter === filter.id;
              const count =
                filter.id === "all" ? lots.length : statusCounts[filter.id];
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => onStatusFilterChange(filter.id)}
                  aria-pressed={isActive}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[0.54rem] font-bold uppercase tracking-[0.08em] transition-colors ${
                    isActive
                      ? "border-[#D9B777] bg-[#D9B777] text-[#3F101B]"
                      : "border-[#F4EEDF]/16 text-[#F4EEDF]/62"
                  }`}
                >
                  {filter.label}
                  <span
                    className={`mv-num text-[0.5rem] ${
                      isActive ? "text-[#3F101B]/65" : "text-[#D9B777]/80"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mv-no-scrollbar mt-1.5 flex items-center gap-1.5 overflow-x-auto">
            {ZONE_FILTERS.map((filter) => {
              const isActive = zoneFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => onZoneFilterChange(filter.id)}
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[0.56rem] font-medium transition-colors ${
                    isActive
                      ? "bg-[#6B1E2E] text-[#F4EEDF] ring-1 ring-[#D9B777]/50"
                      : "text-[#F4EEDF]/50"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowStations((current) => !current)}
              aria-pressed={showStations}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.54rem] font-bold uppercase tracking-[0.08em] transition-colors ${
                showStations
                  ? "border-[#D9B777]/55 bg-[#B5893F]/14 text-[#D9B777]"
                  : "border-[#F4EEDF]/14 text-[#F4EEDF]/45"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  showStations ? "bg-[#D9B777]" : "bg-[#F4EEDF]/30"
                }`}
              />
              Rincones
            </button>
          </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Mobile legend + conceptual orientation */}
      <div className="pointer-events-none absolute bottom-[98px] left-3 z-20 max-w-[62vw] rounded-[16px] border border-[#B5893F]/35 bg-[#FBF7EC]/92 px-3 py-2 text-[#2B1D1A] shadow-[0_14px_34px_-22px_rgba(43,13,21,0.4)] backdrop-blur-md md:hidden">
        <p className="mv-eyebrow text-[0.4rem] text-[#6B1E2E]">
          Leyenda · Plano conceptual
        </p>
        <ul className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[0.58rem] font-medium leading-snug text-[#2B1D1A]/85">
          {(["disponible", "apartado", "vendido"] as MiravelStatus[]).map(
            (status) => (
              <li key={status} className="flex items-center gap-1">
                <span
                  className="h-2 w-2 shrink-0 rounded-[2px] border border-[#2B1D1A]/25"
                  style={{ background: MIRAVEL_STATUS_MAP[status].swatch }}
                />
                {MIRAVEL_STATUS_LABELS[status]}{" "}
                <span className="mv-num font-bold text-[#6B1E2E]">
                  {statusCounts[status]}
                </span>
              </li>
            ),
          )}
          <li className="flex items-center gap-1">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#E8862E] ring-1 ring-[#B45309]" />
            Lote muestra {MIRAVEL_MODEL_HOME_LOT_ID}
          </li>
        </ul>
        <p className="mt-1 flex items-center gap-1 text-[0.56rem] leading-snug text-[#2B1D1A]/75">
          <Trees className="h-3 w-3 shrink-0 text-[#6B1E2E]" aria-hidden="true" />
          Hacia el volcán / bosques de la falda · sin norte geográfico
        </p>
      </div>

      {/* Model-home floating access: compact pill on mobile (above the
          legend, clear of the zoom column), wide button on desktop. */}
      <button
        type="button"
        onClick={onOpenModelHomePanorama}
        aria-label="Casa muestra, ver panorámica 360°"
        className="group absolute bottom-[202px] left-3 z-20 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E8862E]/70 bg-[#2B0D15]/94 py-1.5 pl-1.5 pr-3 text-left text-[#F4EEDF] shadow-[0_18px_45px_-14px_rgba(180,83,9,0.65)] backdrop-blur-xl transition-colors hover:bg-[#E8862E] hover:text-[#2B0D15] md:bottom-7 md:left-1/2 md:right-auto md:-translate-x-1/2 md:gap-2.5 md:py-2 md:pl-2 md:pr-4"
      >
        <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8862E] text-[#2B0D15] group-hover:bg-[#2B0D15] group-hover:text-[#E8862E] md:h-8 md:w-8">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E8862E] opacity-35" />
          <svg viewBox="0 0 12 12" className="relative ml-0.5 h-2.5 w-2.5 md:h-3 md:w-3" aria-hidden="true">
            <path d="M3 1.5v9l7.5-4.5z" fill="#FFFFFF" />
          </svg>
        </span>
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.08em] md:hidden">
          Casa muestra 360°
        </span>
        <span className="hidden md:block">
          <span className="block text-[0.5rem] font-bold uppercase tracking-[0.16em] text-[#D9B777] group-hover:text-[#2B0D15]/70">
            {MIRAVEL_MODEL_HOME_LOT_ID} · Lote muestra
          </span>
          <span className="mv-title block text-[0.92rem] leading-tight">
            Casa muestra · Ver panorámica
          </span>
        </span>
      </button>

      {/* Zoom controls */}
      <div
        className="pointer-events-auto absolute bottom-[98px] right-3 z-20 flex flex-col items-center gap-1 rounded-full border border-[#B5893F]/40 bg-[#2B0D15]/92 p-1.5 text-[#F4EEDF] shadow-[0_18px_40px_rgba(43,13,21,0.32)] backdrop-blur-md md:bottom-12 md:right-5 md:flex-row md:gap-1.5"
        onPointerDown={(event) => event.stopPropagation()}
        onPointerMove={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        style={{ touchAction: "none", overscrollBehavior: "contain" }}
      >
        <button
          type="button"
          onClick={() => zoomAt(transform.scale * 1.25)}
          aria-label="Acercar plano"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4EEDF]/12 text-[#F4EEDF] transition-colors hover:bg-[#D9B777] hover:text-[#3F101B] md:h-8 md:w-8"
        >
          <Plus className="h-4 w-4 md:h-3.5 md:w-3.5" />
        </button>
        <span className="mv-num min-w-9 text-center text-[0.6rem] font-bold text-[#F4EEDF]/90">
          {Math.round(transform.scale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomAt(transform.scale / 1.25)}
          aria-label="Alejar plano"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4EEDF]/12 text-[#F4EEDF] transition-colors hover:bg-[#D9B777] hover:text-[#3F101B] md:h-8 md:w-8"
        >
          <Minus className="h-4 w-4 md:h-3.5 md:w-3.5" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-[#B5893F]/30" />
        <button
          type="button"
          onClick={resetView}
          aria-label="Restablecer vista del plano"
          title="Encuadrar plano completo"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#F4EEDF]/70 transition-colors hover:bg-[#F4EEDF]/10 hover:text-[#F4EEDF]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Desktop hint */}
      <div className="pointer-events-none absolute bottom-5 left-[100px] z-10 hidden items-center gap-2 md:flex lg:left-[108px]">
        <Move className="h-3.5 w-3.5 text-[#3F101B]/45" />
        <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#3F101B]/52">
          Arrastra para mover · rueda o botones para zoom (50%–400%)
        </p>
      </div>

    </section>
  );
}

/**
 * Ten narrative stations plotted with the route coordinates extracted from
 * `puntos_rv.pdf` (same 1804 × 1180 coordinate space as the plan).
 * Rendered as non-interactive visual reference markers.
 */
const STATION_POINTS = [
  { id: "arcos", number: 1, name: "Los Arcos del Asombro", point: [34.4, 604.4] },
  { id: "pilar", number: 2, name: "El Pilar de la Templanza", point: [253.6, 608.7] },
  { id: "lago", number: 3, name: "El Lago de la Compasión", point: [915.2, 725.8] },
  { id: "muelle", number: 4, name: "El Muelle de los Susurros", point: [1020.9, 660.4] },
  { id: "bosque", number: 5, name: "El Bosque de Miravel", point: [1650.0, 671.1] },
  { id: "arbol", number: 6, name: "El Árbol de la Cordura", point: [1511.1, 507.9] },
  { id: "casa", number: 7, name: "La Casa de las Virtudes", point: [1381.2, 567.7] },
  { id: "auditorio", number: 8, name: "El Auditorio de los Suspiros", point: [1511.1, 663.2] },
  { id: "escalera", number: 9, name: "La Escalera de la Sabiduría", point: [1484.9, 611.5] },
  { id: "pozo", number: 10, name: "El Pozo de las Tormentas", point: [1537.3, 404.0] },
] as const;
