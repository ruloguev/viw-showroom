"use client";

import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Play,
  Share2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { MADRECEIBA_PROJECT } from "@/data/madreceiba";
import {
  formatArea,
  formatMxn,
  formatPricePerM2,
  getPlan,
  LAND_STATUS_COLORS,
  LAND_STATUS_LABELS,
  lotDeepLink,
  lotQuoteWhatsappLink,
  lotTypeLabel,
  lotWhatsappLink,
  planBreakdown,
} from "@/lib/madreceiba";
import type {
  LandLot,
  LandPaymentPlanId,
  MadreceibaMode,
} from "@/types/madreceiba.types";

interface LotDetailDrawerProps {
  lot: LandLot | null;
  mode: MadreceibaMode;
  onClose: () => void;
  onOpenDream: (lot: LandLot) => void;
  onOpenAdmin: () => void;
}

const PLAN_TABS: { id: LandPaymentPlanId; label: string }[] = [
  { id: "cash", label: "Contado" },
  { id: "12-msi", label: "12 MSI" },
  { id: "24-msi", label: "24 MSI" },
  { id: "36-msi", label: "36 MSI" },
];

export default function LotDetailDrawer({
  lot,
  mode,
  onClose,
  onOpenDream,
  onOpenAdmin,
}: LotDetailDrawerProps) {
  const [activePlanId, setActivePlanId] =
    useState<LandPaymentPlanId>("cash");
  const [copied, setCopied] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const isAdvisor = mode === "advisor";

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (planOpen) {
        setPlanOpen(false);
        return;
      }
      onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, planOpen]);

  const plan = useMemo(
    () => (lot ? getPlan(lot, activePlanId) : null),
    [activePlanId, lot],
  );
  const breakdown = useMemo(
    () => (plan ? planBreakdown(plan) : []),
    [plan],
  );

  if (!lot) return null;

  const statusColor = LAND_STATUS_COLORS[lot.status];
  const hasPlans = Boolean(lot.listPrice && lot.listPrice > 0);
  const activePlanLabel =
    PLAN_TABS.find((tab) => tab.id === activePlanId)?.label ?? "Contado";
  const quoteHref = lotQuoteWhatsappLink(lot, activePlanLabel);
  const planSrc = lot.featured
    ? "/madreceiba/lote-c1-79.webp"
    : lot.imageUrl;

  async function copyLink() {
    if (!lot) return;
    try {
      await navigator.clipboard.writeText(lotDeepLink(lot.code));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard can be unavailable.
    }
  }

  return (
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-[#07100c]/72 backdrop-blur-[3px] mrd-animate-fade"
        aria-label="Cerrar ficha del lote"
      />

      <aside
        className="mrd-animate-drawer absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col border-l border-[#F1E8DD]/12 bg-[#101b17] shadow-[-40px_0_100px_rgba(0,0,0,0.55)]"
        role="dialog"
        aria-modal="true"
        aria-label={`Ficha del lote ${lot.code}`}
      >
        <div className="flex items-start justify-between border-b border-[#F1E8DD]/10 px-5 py-4">
          <div>
            <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/32">
              Ficha de lote · Etapa 1
            </p>
            <div className="mt-1 flex items-end gap-3">
              <h2 className="mrd-serif text-[38px] leading-none tracking-[-0.055em]">
                {lot.code}
              </h2>
              <span
                className="mb-1 flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[7px] font-medium"
                style={{
                  color: statusColor,
                  background: `${statusColor}14`,
                }}
              >
                <span
                  className="h-1 w-1 rounded-full"
                  style={{ background: statusColor }}
                />
                {LAND_STATUS_LABELS[lot.status]}
              </span>
            </div>
            <p className="mt-1.5 text-[8px] text-[#F1E8DD]/32">
              Cluster 0{lot.cluster} · Lote {lot.lotNumber} ·{" "}
              {lotTypeLabel(lot)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F1E8DD]/14 text-[#F1E8DD]/55 transition-colors hover:border-[#F1E8DD]/32 hover:text-[#F1E8DD]"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto mrd-scrollbar">
          {lot.featured ? (
            <div className="relative h-[292px] overflow-hidden bg-[#F1E8DD] text-[#1b2526]">
              <div
                className="absolute inset-0 opacity-[0.18]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(27,37,38,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(27,37,38,0.35) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />
              <Image
                src="/madreceiba/lote-c1-79.webp"
                alt="Plano del lote C1-79"
                fill
                sizes="480px"
                className="object-contain p-5"
                priority
              />
              <span className="absolute left-4 top-4 rounded-full bg-[#D33E00] px-2.5 py-1 text-[6.5px] font-semibold uppercase tracking-[0.1em] text-white">
                Lote muestra
              </span>
              <span className="absolute bottom-3 left-4 mrd-mono text-[6px] text-[#1b2526]/40">
                Plano oficial · C1-79
              </span>
              <button
                type="button"
                onClick={() => setPlanOpen(true)}
                className="absolute bottom-2.5 right-3 flex items-center gap-1.5 rounded-full bg-[#1b2526] px-3 py-1.5 text-[7px] font-semibold uppercase tracking-[0.08em] text-[#F1E8DD] transition-colors hover:bg-[#005B43]"
              >
                <Maximize2 className="h-2.5 w-2.5" />
                Ver plano
              </button>
            </div>
          ) : (
            <div className="relative h-[230px] overflow-hidden bg-[#0c1612]">
              <div className="absolute inset-0 mrd-grid opacity-40" />
              <LotMapPreview lot={lot} />
              <span className="absolute left-4 top-4 rounded-full border border-[#F1E8DD]/12 bg-[#101b17]/65 px-2.5 py-1 text-[6.5px] uppercase tracking-[0.1em] text-[#F1E8DD]/48 backdrop-blur-md">
                Ubicación en masterplan
              </span>
              {planSrc ? (
                <button
                  type="button"
                  onClick={() => setPlanOpen(true)}
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-[#F1E8DD] px-3 py-1.5 text-[7px] font-semibold uppercase tracking-[0.08em] text-[#1b2526] transition-colors hover:bg-white"
                >
                  <Maximize2 className="h-2.5 w-2.5" />
                  Ver plano
                </button>
              ) : null}
            </div>
          )}

          {lot.featured ? (
            <div className="mx-5 mt-5 overflow-hidden rounded-2xl border border-[#D33E00]/30 bg-[#D33E00]/10">
              <div className="flex items-start gap-3 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D33E00] text-white">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="mrd-mono text-[6px] text-[#E8734A]">
                    Experiencia muestra
                  </p>
                  <p className="mrd-serif mt-1 text-[24px] leading-[0.95]">
                    Construye tus sueños
                  </p>
                  <p className="mt-1.5 text-[8px] leading-relaxed text-[#F1E8DD]/42">
                    Una casa posible para este lote. Primero la animación,
                    después el recorrido inmersivo 360°.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDream(lot)}
                    className="mt-3 flex items-center gap-2 rounded-full bg-[#F1E8DD] px-3.5 py-2 text-[7.5px] font-semibold uppercase tracking-[0.1em] text-[#1b2526]"
                  >
                    Iniciar experiencia
                    <ArrowRight className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div className="px-5 py-5">
            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
              <Fact label="Superficie" value={formatArea(lot.areaM2)} large />
              {isAdvisor ? (
                <Fact
                  label="Precio por m²"
                  value={formatPricePerM2(lot.pricePerM2)}
                  large
                />
              ) : (
                <Fact label="Planes" value="Contado · MSI" large />
              )}
              <Fact label="Tipo de lote" value={lotTypeLabel(lot)} />
              <Fact label="Cluster" value={`Cluster 0${lot.cluster}`} />
            </div>

            {isAdvisor ? (
              <div className="mt-5 rounded-2xl border border-[#F1E8DD]/12 bg-[#F1E8DD]/[0.035] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/32">
                      Precio de lista
                    </p>
                    <p className="mrd-serif mt-1 text-[31px] leading-none tracking-[-0.05em]">
                      {lot.listPrice
                        ? formatMxn(lot.listPrice, { cents: true })
                        : "Por confirmar"}
                    </p>
                    <p className="mt-1.5 text-[7.5px] text-[#F1E8DD]/30">
                      Pesos mexicanos · sujeto a cambios sin previo aviso
                    </p>
                  </div>
                  <span className="rounded-full border border-[#F1E8DD]/12 px-2 py-1 text-[6px] uppercase tracking-[0.08em] text-[#F1E8DD]/35">
                    MXN
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[#D33E00]/28 bg-[#D33E00]/10 p-4">
                <p className="mrd-mono text-[6.5px] text-[#E8734A]">
                  Cotización
                </p>
                <p className="mrd-serif mt-1.5 text-[27px] leading-[0.95] tracking-[-0.04em]">
                  Precio y plan a tu medida.
                </p>
                <p className="mt-2 text-[8px] leading-relaxed text-[#F1E8DD]/48">
                  Elige cómo quieres pagar y te compartimos la cotización
                  vigente por WhatsApp.
                </p>
              </div>
            )}

            {!isAdvisor ? (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/45">
                    Cotizar este lote
                  </p>
                  <span className="mrd-mono text-[6px] text-[#F1E8DD]/28">
                    Sin precios en pantalla
                  </span>
                </div>
                <p className="mt-1.5 text-[8px] leading-relaxed text-[#F1E8DD]/42">
                  Elige un plan de pago y enviaremos tu solicitud con el lote{" "}
                  {lot.code} para que un asesor te comparta la cotización.
                </p>

                <div className="mt-3 grid grid-cols-4 gap-1 rounded-full border border-[#F1E8DD]/10 p-1">
                  {PLAN_TABS.map((tab) => {
                    const active = activePlanId === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePlanId(tab.id)}
                        className={`rounded-full px-1 py-2 text-[7px] font-medium transition-colors ${
                          active
                            ? "bg-[#F1E8DD] text-[#1b2526]"
                            : "text-[#F1E8DD]/38 hover:text-[#F1E8DD]/75"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <a
                  href={quoteHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-3.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Cotizar {activePlanLabel} por WhatsApp
                </a>
                <p className="mt-3 text-[7px] leading-relaxed text-[#F1E8DD]/26">
                  La cotización incluye el precio vigente, enganche y
                  mensualidades del plan elegido. Sujeto a disponibilidad y
                  condiciones del inventario.
                </p>
              </div>
            ) : hasPlans ? (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/35">
                    Planes de pago
                  </p>
                  <span className="mrd-mono text-[6px] text-[#F1E8DD]/22">
                    Sin intereses
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-1 rounded-full border border-[#F1E8DD]/10 p-1">
                  {PLAN_TABS.map((tab) => {
                    const active = activePlanId === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePlanId(tab.id)}
                        className={`rounded-full px-1 py-2 text-[7px] font-medium transition-colors ${
                          active
                            ? "bg-[#F1E8DD] text-[#1b2526]"
                            : "text-[#F1E8DD]/38 hover:text-[#F1E8DD]/75"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {plan ? (
                  <div className="mt-3 rounded-2xl border border-[#F1E8DD]/10 p-4">
                    <p className="text-[10px] font-medium text-[#F1E8DD]/75">
                      {plan.label}
                    </p>
                    <div className="mt-3 flex flex-col gap-2.5">
                      {breakdown.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-3 border-b border-[#F1E8DD]/8 pb-2.5 last:border-0 last:pb-0"
                        >
                          <span className="text-[8px] text-[#F1E8DD]/38">
                            {row.label}
                          </span>
                          <span
                            className={`text-right text-[10px] font-medium ${
                              row.label === "Pago total" ||
                              row.label === "Pago total de contado"
                                ? "text-[#E8734A]"
                                : "text-[#F1E8DD]/78"
                            }`}
                          >
                            {formatMxn(row.value, { cents: true })}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[7px] leading-relaxed text-[#F1E8DD]/26">
                      Montos del inventario. Enganche y pago contra entrega
                      según el plan seleccionado. Disponibilidad y condiciones
                      por confirmar con un asesor.
                    </p>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-[#F1E8DD]/10 bg-[#F1E8DD]/[0.03] p-4">
                <p className="text-[10px] font-medium text-[#F1E8DD]/65">
                  Este lote no muestra precio en el inventario actual.
                </p>
                <p className="mt-1 text-[8px] leading-relaxed text-[#F1E8DD]/32">
                  Consulta disponibilidad, condiciones y precio vigente con un
                  asesor de Madreceiba.
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2">
              {isAdvisor ? (
                <a
                  href={lotWhatsappLink(lot)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#F1E8DD] px-4 py-3.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#1b2526] transition-colors hover:bg-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Solicitar información de {lot.code}
                </a>
              ) : null}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copyLink}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#F1E8DD]/14 px-3 py-3 text-[8px] text-[#F1E8DD]/48 transition-colors hover:border-[#F1E8DD]/30 hover:text-[#F1E8DD]"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-[#8FC9A8]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied ? "Enlace copiado" : "Copiar enlace"}
                </button>
                {isAdvisor ? (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="flex items-center justify-center gap-2 rounded-full border border-[#F1E8DD]/14 px-3 py-3 text-[8px] text-[#F1E8DD]/48 transition-colors hover:border-[#F1E8DD]/30 hover:text-[#F1E8DD]"
                  >
                    <Share2 className="h-3 w-3" />
                    Inventario
                  </button>
                ) : null}
              </div>
            </div>

            <div className="mt-6 border-t border-[#F1E8DD]/10 pt-4">
              <p className="mrd-mono text-[6px] text-[#F1E8DD]/26">
                {MADRECEIBA_PROJECT.name} · {MADRECEIBA_PROJECT.stage} ·{" "}
                {MADRECEIBA_PROJECT.shortLocation}
              </p>
              <p className="mt-2 text-[7px] leading-relaxed text-[#F1E8DD]/20">
                Imágenes de referencia. La casa concepto es una visualización
                para el lote C1-79 y no representa una vivienda construida.{" "}
                {isAdvisor
                  ? "Precios y planes sujetos a cambios sin previo aviso."
                  : "Precios y planes se comparten en la cotización y están sujetos a cambios."}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {planOpen && planSrc ? (
        <div
          className="mrd-animate-fade fixed inset-0 z-[120] flex flex-col bg-[#07100c]/95 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`Plano del lote ${lot.code}`}
        >
          <header className="flex items-center justify-between gap-3 px-4 py-4 md:px-8">
            <div>
              <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/45">
                Plano del lote
              </p>
              <div className="mt-1 flex items-end gap-3">
                <p className="mrd-serif text-[28px] leading-none tracking-[-0.05em]">
                  {lot.code}
                </p>
                <p className="mb-1 text-[8px] text-[#F1E8DD]/40">
                  {formatArea(lot.areaM2)} · Cluster 0{lot.cluster}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={planSrc}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-2 rounded-full border border-[#F1E8DD]/16 px-3.5 py-2.5 text-[8px] uppercase tracking-[0.08em] text-[#F1E8DD]/60 transition-colors hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD] sm:flex"
              >
                Abrir imagen
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => setPlanOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F1E8DD]/18 bg-[#101b17]/60 text-[#F1E8DD]/70 transition-colors hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD]"
                aria-label="Cerrar plano"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="relative flex-1 px-3 pb-4 md:px-8 md:pb-8">
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#F1E8DD]/14 bg-[#F1E8DD]">
              <div
                className="absolute inset-0 opacity-[0.16]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(27,37,38,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(27,37,38,0.35) 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={planSrc}
                alt={`Plano del lote ${lot.code}`}
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain p-2 md:p-6"
              />
              <span className="absolute bottom-3 left-4 mrd-mono text-[6px] text-[#1b2526]/45">
                {MADRECEIBA_PROJECT.name} · Etapa 1 · {lot.code}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Fact({
  label,
  value,
  large = false,
}: {
  label: string;
  value: string;
  large?: boolean;
}) {
  return (
    <div>
      <p className="mrd-mono text-[6px] text-[#F1E8DD]/28">{label}</p>
      <p
        className={`mt-1 text-[#F1E8DD]/82 ${
          large ? "text-[14px] font-medium" : "text-[10px]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function LotMapPreview({ lot }: { lot: LandLot }) {
  const bounds = lot.geometry.bounds;
  const width = Math.max(bounds.maxX - bounds.minX, 1);
  const height = Math.max(bounds.maxY - bounds.minY, 1);
  const padding = Math.max(width, height) * 1.35 + 14;
  const viewBox = `${bounds.minX - padding} ${bounds.minY - padding} ${width + padding * 2} ${height + padding * 2}`;

  return (
    <svg
      viewBox={viewBox}
      className="absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <image
        href="/madreceiba/masterplan.webp"
        x="0"
        y="0"
        width="1366"
        height="768"
        preserveAspectRatio="none"
        style={{ filter: "brightness(0.72) saturate(0.8)" }}
      />
      <path
        d={lot.geometry.d}
        fill="rgba(211, 62, 0, 0.32)"
        stroke="#D33E00"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
