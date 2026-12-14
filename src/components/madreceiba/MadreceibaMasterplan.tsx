"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Minus,
  Move,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { MADRECEIBA_CLUSTER_GEOMETRY } from "@/data/madreceiba-lots";
import {
  formatArea,
  formatMxn,
  LAND_MAP_STYLES,
  LAND_STATUS_COLORS,
  LAND_STATUS_LABELS,
} from "@/lib/madreceiba";
import type {
  LandCluster,
  LandLot,
  LandStatus,
  MadreceibaMode,
} from "@/types/madreceiba.types";

interface MadreceibaMasterplanProps {
  lots: LandLot[];
  mode: MadreceibaMode;
  activeCluster: LandCluster | "all";
  onClusterChange: (cluster: LandCluster | "all") => void;
  onOpenLot: (lot: LandLot) => void;
  onOpenDream: () => void;
  onExploreLots: () => void;
}

interface MapTransform {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4.2;
const FEATURED_CODE = "C1-79";

const CLUSTER_LABELS = [
  { cluster: 1 as const, x: 632, y: 640 },
  { cluster: 2 as const, x: 760, y: 430 },
  { cluster: 3 as const, x: 738, y: 194 },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function MadreceibaMasterplan({
  lots,
  mode,
  activeCluster,
  onClusterChange,
  onOpenLot,
  onOpenDream,
  onExploreLots,
}: MadreceibaMasterplanProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    active: false,
    captured: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: 0,
  });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{
    distance: number;
    scale: number;
    midpointX: number;
    midpointY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const transformRef = useRef<MapTransform>({ x: 0, y: 0, scale: 1 });
  const movedRef = useRef(false);
  const [transform, setTransform] = useState<MapTransform>({
    x: 0,
    y: 0,
    scale: 1,
  });
  const [hoveredLot, setHoveredLot] = useState<LandLot | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const availableLots = useMemo(
    () => lots.filter((lot) => lot.status === "available"),
    [lots],
  );
  const featuredLot =
    lots.find((lot) => lot.code === FEATURED_CODE) ?? null;

  const statusCounts = useMemo(
    () => ({
      available: lots.filter((lot) => lot.status === "available").length,
      reserved: lots.filter((lot) => lot.status === "reserved").length,
      sold: lots.filter((lot) => lot.status === "sold").length,
    }),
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

  const zoomAt = useCallback(
    (nextScale: number, clientX?: number, clientY?: number) => {
      setHasInteracted(true);
      const viewport = viewportRef.current;
      const current = transformRef.current;
      const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
      if (!viewport || clientX === undefined || clientY === undefined) {
        const next = { ...current, scale };
        transformRef.current = next;
        setTransform(next);
        return;
      }
      const rect = viewport.getBoundingClientRect();
      const offsetX = clientX - rect.left - rect.width / 2;
      const offsetY = clientY - rect.top - rect.height / 2;
      const ratio = scale / current.scale;
      const next = {
        scale,
        x: offsetX - (offsetX - current.x) * ratio,
        y: offsetY - (offsetY - current.y) * ratio,
      };
      transformRef.current = next;
      setTransform(next);
    },
    [],
  );

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    const direction = event.deltaY > 0 ? -1 : 1;
    zoomAt(transform.scale * (direction > 0 ? 1.12 : 0.89), event.clientX, event.clientY);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if (pointersRef.current.size === 0) movedRef.current = false;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointersRef.current.size === 2) {
      const [first, second] = [...pointersRef.current.values()];
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const midpointX = (first.x + second.x) / 2 - rect.left - rect.width / 2;
      const midpointY = (first.y + second.y) / 2 - rect.top - rect.height / 2;
      const current = transformRef.current;
      pinchRef.current = {
        distance: Math.hypot(first.x - second.x, first.y - second.y),
        scale: current.scale,
        midpointX,
        midpointY,
        originX: current.x,
        originY: current.y,
      };
      dragRef.current.active = false;
      setDragging(false);
      movedRef.current = true;
      return;
    }
    dragRef.current = {
      active: true,
      captured: false,
      startX: event.clientX,
      startY: event.clientY,
      originX: transformRef.current.x,
      originY: transformRef.current.y,
      moved: 0,
    };
    setDragging(true);
    // Capture only once the pointer actually moves. Capturing on pointerdown
    // retargets the subsequent click to this container, which would swallow
    // the lot clicks.
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointersRef.current.has(event.pointerId)) {
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (pinchRef.current && pointersRef.current.size >= 2) {
      const [first, second] = [...pointersRef.current.values()];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const pinch = pinchRef.current;
      const scale = clamp(
        pinch.scale * (distance / Math.max(pinch.distance, 1)),
        MIN_SCALE,
        MAX_SCALE,
      );
      const ratio = scale / pinch.scale;
      const next = {
        scale,
        x: pinch.midpointX - (pinch.midpointX - pinch.originX) * ratio,
        y: pinch.midpointY - (pinch.midpointY - pinch.originY) * ratio,
      };
      transformRef.current = next;
      const canvas = viewportRef.current?.firstElementChild as HTMLDivElement | null;
      if (canvas) {
        canvas.style.transition = "none";
        canvas.style.transform = `translate(calc(-50% + ${next.x}px), calc(-50% + ${next.y}px)) scale(${next.scale})`;
      }
      return;
    }
    if (!dragRef.current.active) return;
    if (!dragRef.current.captured) {
      const travelled =
        Math.abs(event.clientX - dragRef.current.startX) +
        Math.abs(event.clientY - dragRef.current.startY);
      if (travelled > 7) {
        movedRef.current = true;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
          dragRef.current.captured = true;
        } catch {
          // Pointer capture can fail if the pointer was already released.
        }
      }
    }
    const deltaX = event.clientX - dragRef.current.startX;
    const deltaY = event.clientY - dragRef.current.startY;
    const current = transformRef.current;
    dragRef.current.moved = Math.max(
      dragRef.current.moved,
      Math.abs(deltaX) + Math.abs(deltaY),
    );
    const next = {
      ...current,
      x: dragRef.current.originX + deltaX,
      y: dragRef.current.originY + deltaY,
    };
    transformRef.current = next;
    const canvas = viewportRef.current?.firstElementChild as HTMLDivElement | null;
    if (canvas) {
      canvas.style.transition = "none";
      canvas.style.transform = `translate(calc(-50% + ${next.x}px), calc(-50% + ${next.y}px)) scale(${next.scale})`;
    }
  }

  function finishDrag(event: ReactPointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);
    if (pinchRef.current && pointersRef.current.size === 1) {
      const [[pointerId, point]] = [...pointersRef.current.entries()];
      pinchRef.current = null;
      dragRef.current = {
        active: true,
        captured: false,
        startX: point.x,
        startY: point.y,
        originX: transformRef.current.x,
        originY: transformRef.current.y,
        moved: 8,
      };
      try {
        event.currentTarget.setPointerCapture(pointerId);
        dragRef.current.captured = true;
      } catch {
        dragRef.current.captured = false;
      }
      setDragging(true);
      return;
    }
    if (pointersRef.current.size === 0) pinchRef.current = null;
    if (pointersRef.current.size > 0) return;
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    const current = transformRef.current;
    setTransform(current);
    if (movedRef.current) {
      setHasInteracted(true);
      movedRef.current = false;
    }
    if (dragRef.current.captured) {
      dragRef.current.captured = false;
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // ignore
      }
    }
  }

  function handleLotClick(lot: LandLot) {
    if (dragRef.current.moved > 7) return;
    onOpenLot(lot);
  }

  const featuredStyle = featuredLot
    ? {
        left: `${(featuredLot.geometry.center.x / 1366) * 100}%`,
        top: `${(featuredLot.geometry.center.y / 768) * 100}%`,
      }
    : undefined;

  return (
    <section className="relative h-full w-full overflow-hidden bg-[#F1E8DD] text-[#1B2526]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_56%_42%,rgba(255,255,255,0.55),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#F1E8DD] to-transparent" />

      <div
        ref={viewportRef}
        className={`absolute inset-x-0 bottom-[78px] top-[170px] overflow-hidden md:bottom-0 md:top-0 ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        style={{ touchAction: "none" }}
      >
        <div
          className="mrd-masterplan-canvas absolute left-1/2 top-1/2"
          style={{
            transform: `translate(calc(-50% + ${transform.x}px), calc(-50% + ${transform.y}px)) scale(${transform.scale})`,
            transition: dragging ? "none" : "transform 180ms ease-out",
          }}
        >
          <div className="relative aspect-[1366/768] w-full">
            <svg
              viewBox="0 0 1366 768"
              className="h-full w-full overflow-visible"
              role="img"
              aria-label="Masterplan interactivo de Madreceiba Etapa 1"
            >
              <rect width="1366" height="768" fill="#F1E8DD" />
              <image
                href="/madreceiba/masterplan.webp"
                x="0"
                y="0"
                width="1366"
                height="768"
                preserveAspectRatio="none"
                style={{ filter: "saturate(0.82) contrast(0.96)" }}
              />
              {/* Cream wash so the status colors read over the aerial photo. */}
              <rect
                width="1366"
                height="768"
                fill="#F1E8DD"
                opacity="0.16"
                pointerEvents="none"
              />

              <g className="mrd-plan-line">
                {lots.map((lot) => {
                  const inActiveCluster =
                    activeCluster === "all" || lot.cluster === activeCluster;
                  const isHovered = hoveredLot?.code === lot.code;
                  const isFeatured = lot.code === FEATURED_CODE;

                  const mapStyle = LAND_MAP_STYLES[lot.status];

                  return (
                    <path
                      key={lot.code}
                      d={lot.geometry.d}
                      fill={isHovered ? mapStyle.hoverFill : mapStyle.fill}
                      stroke={
                        isFeatured
                          ? "#D33E00"
                          : isHovered
                            ? "#F1E8DD"
                            : mapStyle.stroke
                      }
                      strokeWidth={isFeatured ? 3 : isHovered ? 2.4 : 0.9}
                      strokeLinejoin="round"
                      opacity={inActiveCluster ? 1 : 0.4}
                      pointerEvents="auto"
                      className="mrd-plan-line cursor-pointer"
                      onClick={() => handleLotClick(lot)}
                      onPointerEnter={() => setHoveredLot(lot)}
                      onPointerLeave={() =>
                        setHoveredLot((current) =>
                          current?.code === lot.code ? null : current,
                        )
                      }
                    >
                      <title>
                        {lot.code} · {formatArea(lot.areaM2)} ·{" "}
                        {LAND_STATUS_LABELS[lot.status]}
                        {mode === "advisor" && lot.listPrice
                          ? ` · ${formatMxn(lot.listPrice)}`
                          : ""}
                      </title>
                    </path>
                  );
                })}
              </g>

              {CLUSTER_LABELS.map((label) => {
                const active =
                  activeCluster === "all" || activeCluster === label.cluster;
                return (
                  <g
                    key={label.cluster}
                    pointerEvents="none"
                    opacity={active ? 0.7 : 0.16}
                  >
                    <text
                      x={label.x}
                      y={label.y}
                      fill="#1B2526"
                      fontFamily="var(--font-space-mono), monospace"
                      fontSize="8.5"
                      letterSpacing="2.2"
                    >
                      CLUSTER 0{label.cluster}
                    </text>
                    <line
                      x1={label.x}
                      y1={label.y + 6}
                      x2={label.x + 46}
                      y2={label.y + 6}
                      stroke="#1B2526"
                      strokeWidth="0.7"
                      opacity="0.5"
                    />
                  </g>
                );
              })}

              {featuredLot ? (
                <g pointerEvents="none">
                  <circle
                    cx={featuredLot.geometry.center.x}
                    cy={featuredLot.geometry.center.y}
                    r="16"
                    fill="none"
                    stroke="#D33E00"
                    strokeWidth="1.2"
                    opacity="0.65"
                  >
                    <animate
                      attributeName="r"
                      values="10;24;10"
                      dur="2.8s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.75;0;0.75"
                      dur="2.8s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle
                    cx={featuredLot.geometry.center.x}
                    cy={featuredLot.geometry.center.y}
                    r="4.5"
                    fill="#D33E00"
                    stroke="#F1E8DD"
                    strokeWidth="1.6"
                  />
                </g>
              ) : null}
            </svg>

            {featuredLot && featuredStyle ? (
              <button
                type="button"
                onClick={onOpenDream}
                onPointerDown={(event) => event.stopPropagation()}
                className="group absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+14px)]"
                style={{
                  ...featuredStyle,
                  transform: `translate(-50%, calc(-100% - 14px)) scale(${1 / transform.scale})`,
                  transformOrigin: "bottom center",
                }}
                aria-label="Abrir la experiencia Construye tus sueños del lote C1-79"
              >
                <span className="mrd-glass flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 shadow-2xl transition-transform group-hover:-translate-y-0.5 md:gap-2.5 md:py-1.5 md:pl-2 md:pr-3.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D33E00] text-white md:h-8 md:w-8">
                    <Play className="ml-0.5 h-2.5 w-2.5 fill-current md:h-3 md:w-3" />
                  </span>
                  <span className="text-left">
                    <span className="mrd-mono block text-[5.5px] text-[#F1E8DD]/45 md:text-[6px]">
                      C1-79 · Lote muestra
                    </span>
                    <span className="mrd-serif mt-0.5 block whitespace-nowrap text-[12px] leading-none text-[#F1E8DD] md:text-[15px]">
                      Construye tus sueños
                    </span>
                  </span>
                  <ArrowUpRight className="h-3 w-3 text-[#F1E8DD]/35 transition-colors group-hover:text-[#D33E00] md:h-3.5 md:w-3.5" />
                </span>
                <span className="mx-auto block h-3.5 w-px bg-[#D33E00]" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="pointer-events-auto absolute left-4 top-[86px] z-20 hidden w-[288px] flex-col gap-4 rounded-[24px] border border-[#1B2526]/10 bg-[#F1E8DD]/94 p-4 shadow-[0_28px_70px_-30px_rgba(16,27,23,0.45)] backdrop-blur-xl md:left-[88px] md:flex lg:left-[104px] lg:top-[102px] lg:w-[314px] lg:p-5">
        <div className="mrd-animate-rise">
          <div className="flex items-center gap-2">
            <span className="h-px w-6 bg-[#D33E00]" />
            <p className="mrd-mono text-[7px] text-[#1B2526]/55">
              Etapa 1 · Masterplan interactivo
            </p>
          </div>
          <h1 className="mrd-serif mt-3 text-[clamp(2.1rem,3.2vw,3.15rem)] font-light leading-[0.9] tracking-[-0.055em] text-[#1B2526]">
            La etapa
            <br />
            <span className="italic text-[#1B2526]/70">fundacional.</span>
          </h1>
          <p className="mt-3 max-w-[270px] text-[10px] leading-[1.7] text-[#1B2526]/60">
            280 lotes, tres clusters y un mismo paisaje. Toca cualquier lote,
            sin importar su color, para abrir su ficha.
          </p>
        </div>

        <div className="mrd-glass hidden rounded-2xl p-4 lg:block">
          <div className="flex items-end justify-between">
            <div>
              <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/35">
                Disponibles en vivo
              </p>
              <p className="mrd-serif mt-1 text-[38px] leading-none tracking-[-0.06em]">
                {String(statusCounts.available).padStart(2, "0")}
                <span className="ml-1.5 font-sans text-[10px] tracking-normal text-[#F1E8DD]/30">
                  / {lots.length}
                </span>
              </p>
            </div>
            <span className="mb-1 flex items-center gap-1.5 rounded-full border border-[#8FC9A8]/20 bg-[#8FC9A8]/8 px-2 py-1 text-[7px] text-[#8FC9A8]">
              <span className="h-1 w-1 rounded-full bg-[#8FC9A8]" />
              Live
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#F1E8DD]/10 pt-3">
            <div>
              <p className="mrd-mono text-[6px] text-[#F1E8DD]/30">
                {mode === "advisor" ? "Desde" : "Precios"}
              </p>
              <p className="mt-1 text-[12px] font-medium text-[#F1E8DD]/82">
                {mode === "client"
                  ? "A cotizar"
                  : Number.isFinite(priceFrom)
                    ? formatMxn(priceFrom)
                    : "Por confirmar"}
              </p>
            </div>
            <div>
              <p className="mrd-mono text-[6px] text-[#F1E8DD]/30">Superficie</p>
              <p className="mt-1 text-[11px] font-medium text-[#F1E8DD]/70">
                {Math.min(...availableLots.map((lot) => lot.areaM2)).toLocaleString(
                  "es-MX",
                )}
                –{Math.max(...availableLots.map((lot) => lot.areaM2)).toLocaleString("es-MX")}{" "}
                m²
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", 1, 2, 3] as const).map((cluster) => {
            const active = activeCluster === cluster;
            const stats =
              cluster === "all"
                ? null
                : MADRECEIBA_CLUSTER_GEOMETRY.find(
                    (item) => item.cluster === cluster,
                  );
            return (
              <button
                key={String(cluster)}
                type="button"
                onClick={() => onClusterChange(cluster)}
                className={`pointer-events-auto rounded-full border px-3 py-1.5 text-[8px] font-medium transition-colors ${
                  active
                    ? "border-[#1B2526] bg-[#1B2526] text-[#F1E8DD]"
                    : "border-[#1B2526]/16 bg-[#F1E8DD]/45 text-[#1B2526]/55 backdrop-blur-sm hover:border-[#1B2526]/32 hover:text-[#1B2526]/85"
                }`}
              >
                {cluster === "all" ? "Toda la etapa" : `Cluster 0${cluster}`}
                {stats ? (
                  <span className={active ? "text-[#F1E8DD]/55" : "text-[#1B2526]/35"}>
                    {" "}
                    · {stats.available}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pointer-events-auto absolute right-4 top-[86px] z-20 hidden w-[265px] flex-col gap-3 md:flex lg:right-6 lg:top-[106px]">
        <div className="rounded-2xl border border-[#F1E8DD]/14 bg-[#0b1511]/94 p-4 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <p className="mrd-mono text-[7px] text-[#F1E8DD]/60">
              Clave de color
            </p>
            <span className="mrd-mono text-[6px] text-[#F1E8DD]/35">
              280 lotes
            </span>
          </div>
          <div className="mt-3 flex flex-col gap-2.5">
            {(
              [
                ["available", "Disponible"],
                ["reserved", "Apartado"],
                ["sold", "Vendido"],
              ] as [LandStatus, string][]
            ).map(([status, label]) => (
              <div
                key={status}
                className="flex items-center justify-between text-[10px]"
              >
                <span className="flex items-center gap-2.5 text-[#F1E8DD]/80">
                  <span
                    className="h-3 w-3 rounded-[3px] border"
                    style={{
                      background: LAND_MAP_STYLES[status].swatch,
                      borderColor: LAND_MAP_STYLES[status].stroke,
                    }}
                  />
                  {label}
                </span>
                <span className="mrd-mono text-[8px] text-[#F1E8DD]/70">
                  {String(statusCounts[status]).padStart(2, "0")}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-2.5 text-[#F1E8DD]/80">
                <span className="flex h-3 w-3 items-center justify-center rounded-full border border-[#D33E00]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D33E00]" />
                </span>
                Lote muestra
              </span>
              <span className="mrd-mono text-[6px] text-[#F1E8DD]/40">C1-79</span>
            </div>
          </div>
          <p className="mt-3 border-t border-[#F1E8DD]/10 pt-2.5 text-[8px] leading-relaxed text-[#F1E8DD]/45">
            Toca cualquier lote para abrir su ficha.
          </p>
          <button
            type="button"
            onClick={onExploreLots}
            className="mt-2 flex w-full items-center justify-between text-[8px] text-[#F1E8DD]/45 transition-colors hover:text-[#F1E8DD]"
          >
            Ver todos los lotes
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenDream}
          className="group overflow-hidden rounded-2xl border border-[#F1E8DD]/14 bg-[#101b17]/55 text-left text-[#F1E8DD] backdrop-blur-md transition-transform hover:-translate-y-0.5"
        >
          <div className="relative h-[92px] overflow-hidden">
            <Image
              src="/madreceiba/amenities/03-noche.webp"
              alt="Casa concepto del lote C1-79"
              fill
              sizes="265px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101b17]/85 to-transparent" />
            <span className="absolute left-3 top-2.5 rounded-full bg-[#D33E00] px-2 py-0.5 text-[6px] font-semibold uppercase tracking-[0.1em] text-white">
              Lote muestra
            </span>
            <span className="absolute bottom-2 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#F1E8DD] text-[#1b2526]">
              <Play className="ml-0.5 h-3 w-3 fill-current" />
            </span>
          </div>
          <div className="p-3">
            <p className="mrd-mono text-[6px] text-[#D33E00]">
              C1-79 · Experiencia
            </p>
            <p className="mrd-serif mt-1 text-[21px] leading-none">
              Construye tus sueños
            </p>
          </div>
        </button>

        {hoveredLot ? (
          <div className="rounded-2xl border border-[#F1E8DD]/22 bg-[#08130f] p-3.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-between gap-2">
              <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/55">
                Bajo el cursor
              </p>
              <span
                className="rounded-full px-2 py-0.5 text-[6.5px] font-semibold uppercase tracking-[0.06em]"
                style={{
                  color: "#0B1511",
                  background: LAND_STATUS_COLORS[hoveredLot.status],
                }}
              >
                {LAND_STATUS_LABELS[hoveredLot.status]}
              </span>
            </div>
            <p className="mrd-serif mt-2 text-[26px] leading-none tracking-[-0.05em] text-[#F1E8DD]">
              {hoveredLot.code}
            </p>
            <p className="mt-1.5 text-[9px] text-[#F1E8DD]/72">
              {formatArea(hoveredLot.areaM2)} · Cluster 0{hoveredLot.cluster} ·{" "}
              {hoveredLot.corner ? "Esquina" : "Interior"}
            </p>
            <p className="mt-1 text-[8px] text-[#F1E8DD]/48">
              {mode === "advisor"
                ? hoveredLot.listPrice
                  ? formatMxn(hoveredLot.listPrice)
                  : "Precio por confirmar"
                : "Cotiza este lote por WhatsApp"}
            </p>
          </div>
        ) : null}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[70px] z-20 px-4 pt-4 md:hidden">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mrd-mono text-[6px] text-[#1B2526]/45">
              Etapa 1 · Masterplan
            </p>
            <h1 className="mrd-serif mt-1 text-[31px] leading-[0.9] tracking-[-0.05em] text-[#1B2526]">
              La etapa <span className="italic text-[#1B2526]/55">fundacional.</span>
            </h1>
          </div>
          <div className="mrd-glass rounded-xl px-2.5 py-2 text-right">
            <p className="mrd-serif text-[19px] leading-none text-[#8FC9A8]">
              {statusCounts.available}
            </p>
            <p className="mrd-mono mt-0.5 text-[5.5px] text-[#F1E8DD]/35">
              disponibles
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex gap-1.5 overflow-x-auto mrd-no-scrollbar">
          {(["all", 1, 2, 3] as const).map((cluster) => {
            const active = activeCluster === cluster;
            return (
              <button
                key={String(cluster)}
                type="button"
                onClick={() => onClusterChange(cluster)}
                className={`pointer-events-auto shrink-0 rounded-full border px-2.5 py-1 text-[7px] ${
                  active
                    ? "border-[#1B2526] bg-[#1B2526] text-[#F1E8DD]"
                    : "border-[#1B2526]/16 bg-[#F1E8DD]/55 text-[#1B2526]/58 backdrop-blur-md"
                }`}
              >
                {cluster === "all" ? "Toda la etapa" : `C${cluster}`}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex items-center gap-2.5">
          {(
            [
              ["available", "Disponible"],
              ["reserved", "Apartado"],
              ["sold", "Vendido"],
            ] as [LandStatus, string][]
          ).map(([status, label]) => (
            <span
              key={status}
              className="flex items-center gap-1 text-[5.5px] uppercase tracking-[0.06em] text-[#1B2526]/55"
            >
              <span
                className="h-1.5 w-1.5 rounded-[1px] border"
                style={{
                  background: LAND_MAP_STYLES[status].swatch,
                  borderColor: LAND_MAP_STYLES[status].stroke,
                }}
              />
              {label}
            </span>
          ))}
          <span className="flex items-center gap-1 text-[5.5px] uppercase tracking-[0.06em] text-[#1B2526]/55">
            <span className="flex h-1.5 w-1.5 items-center justify-center rounded-full border border-[#D33E00]">
              <span className="h-0.5 w-0.5 rounded-full bg-[#D33E00]" />
            </span>
            Muestra
          </span>
        </div>
        <p
          className={`mrd-mono mt-1.5 text-[5.5px] text-[#1B2526]/42 transition-opacity duration-300 ${
            hasInteracted ? "opacity-0" : "opacity-100"
          }`}
        >
          Arrastra y pellizca para explorar
        </p>
      </div>

      <div className="pointer-events-auto absolute bottom-[88px] left-3 z-20 flex items-center gap-1 rounded-full border border-[#F1E8DD]/12 bg-[#101b17]/72 p-1 backdrop-blur-md md:bottom-[86px] md:left-auto md:right-6 md:gap-1.5 md:p-1.5 lg:bottom-[106px]">
        <button
          type="button"
          onClick={() => zoomAt(transformRef.current.scale * 1.18)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#F1E8DD]/60 transition-colors hover:bg-[#F1E8DD]/8 hover:text-[#F1E8DD]"
          aria-label="Acercar masterplan"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <span className="mrd-mono w-8 text-center text-[7px] text-[#F1E8DD]/32">
          {Math.round(transform.scale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomAt(transformRef.current.scale * 0.85)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#F1E8DD]/60 transition-colors hover:bg-[#F1E8DD]/8 hover:text-[#F1E8DD]"
          aria-label="Alejar masterplan"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-[#F1E8DD]/12" />
        <button
          type="button"
          onClick={() => {
            const reset = { x: 0, y: 0, scale: 1 };
            transformRef.current = reset;
            setTransform(reset);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#F1E8DD]/60 transition-colors hover:bg-[#F1E8DD]/8 hover:text-[#F1E8DD]"
          aria-label="Centrar masterplan"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-[86px] left-4 z-10 hidden items-center gap-2 md:left-[88px] md:flex lg:bottom-[106px] lg:left-[104px]">
        <Move className="h-3.5 w-3.5 text-[#1B2526]/35" />
        <p className="mrd-mono text-[6px] text-[#1B2526]/40">
          Arrastra para mover · rueda o botones para acercar
        </p>
      </div>
    </section>
  );
}
