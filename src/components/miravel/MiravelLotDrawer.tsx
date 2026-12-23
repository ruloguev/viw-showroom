"use client";

import {
  ArrowUpRight,
  CalendarClock,
  Check,
  MessageCircle,
  PencilLine,
  QrCode,
  Rotate3d,
  RotateCcw,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import {
  MIRAVEL_CATEGORY_LABELS,
  MIRAVEL_MODEL_HOME_LOT_ID,
  MIRAVEL_PROJECT,
  MIRAVEL_ZONE_LABELS,
} from "@/data/miravel";
import {
  formatArea,
  formatMxn,
  formatPricePerM2,
  lotWhatsappLink,
  MIRAVEL_STATUS_LABELS,
  MIRAVEL_STATUS_MAP,
  whatsappLink,
} from "@/lib/miravel";
import { useMiravelInventory } from "@/context/MiravelInventoryContext";
import type {
  MiravelLot,
  MiravelMode,
  MiravelStatus,
} from "@/types/miravel.types";

const FINANCING_TERMS = [12, 24, 36] as const;
type FinancingTerm = (typeof FINANCING_TERMS)[number];

interface MiravelLotDrawerProps {
  lot: MiravelLot | null;
  onClose: () => void;
  onOpenModelHomePanorama?: () => void;
  mode?: MiravelMode;
}

export default function MiravelLotDrawer({
  lot,
  onClose,
  onOpenModelHomePanorama,
  mode = "client",
}: MiravelLotDrawerProps) {
  const [selectedTerm, setSelectedTerm] = useState<FinancingTerm>(24);
  const [qrLotId, setQrLotId] = useState<string | null>(null);

  useEffect(() => {
    if (!lot) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [lot, onClose]);

  if (!lot) return null;

  const statusStyle = MIRAVEL_STATUS_MAP[lot.status];
  const mailHref = `mailto:${MIRAVEL_PROJECT.email}?subject=${encodeURIComponent(
    `Información del lote ${lot.id} de Miravel`,
  )}&body=${encodeURIComponent(
    `Hola, me interesa el lote ${lot.id} (${formatArea(lot.areaM2)}, ${lot.street}, ${formatMxn(lot.listPrice)} MXN). ¿Me pueden compartir una cotización de financiamiento a ${selectedTerm} meses?`,
  )}`;

  const financingHref = whatsappLink(
    `Hola, me interesa cotizar un plan de financiamiento a ${selectedTerm} meses para el lote ${lot.id} de Miravel (${formatArea(
      lot.areaM2,
    )}, precio de lista ${formatMxn(lot.listPrice)} MXN, ${formatPricePerM2(
      lot.pricePerM2,
    )}). ¿Me comparten enganche, condiciones y corridas?`,
  );

  return (
    <div className="fixed inset-0 z-[95]">
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar ficha del lote"
        className="mv-animate-fade absolute inset-0 bg-[#1B070D]/72 backdrop-blur-[4px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Ficha del lote ${lot.id}`}
        className="mv-lot-panel absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-[26px] border border-[#B5893F]/45 bg-[#F4EEDF] text-[#2B1D1A] shadow-[0_-30px_80px_rgba(10,3,6,0.45)] md:inset-x-auto md:inset-y-0 md:right-0 md:max-h-none md:w-full md:max-w-[460px] md:rounded-none md:border-y-0 md:border-r-0 md:shadow-[-40px_0_100px_rgba(10,3,6,0.5)]"
      >
        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-[#3F101B] px-5 pb-5 pt-4 text-[#F4EEDF] sm:px-6 sm:pb-6 sm:pt-5">
          <div className="mv-topo pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto mb-3 h-1 w-11 rounded-full bg-[#F4EEDF]/28 md:hidden" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.24em] text-[#D9B777]">
                Ficha de lote · Miravel
              </p>
              <div className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-2">
                <h2 className="mv-title text-[2.4rem] leading-none text-[#F4EEDF] sm:text-[2.8rem]">
                  {lot.id}
                </h2>
                <span
                  className={`mb-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] ${statusStyle.badgeClass}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusStyle.dotClass}`}
                  />
                  {MIRAVEL_STATUS_LABELS[lot.status]}
                </span>
                {lot.id === MIRAVEL_MODEL_HOME_LOT_ID ? (
                  <span className="mb-1 inline-flex items-center rounded-full border border-[#D9B777]/55 bg-[#D9B777]/18 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#D9B777]">
                    Casa Muestra
                  </span>
                ) : null}
              </div>
              <p className="mt-2.5 text-[0.82rem] text-[#F4EEDF]/66">
                {lot.street}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setQrLotId(lot.id)}
                aria-label={`Mostrar código QR del lote ${lot.id}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D9B777]/55 bg-[#D9B777]/14 px-3 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#D9B777] transition-colors hover:bg-[#D9B777] hover:text-[#3F101B]"
              >
                <QrCode className="h-4 w-4" />
                QR
              </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha del lote"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F4EEDF]/22 text-[#F4EEDF] transition-colors hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B]"
            >
              <X className="h-4.5 w-4.5" />
            </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="mv-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#B5893F]/30 bg-[#FBF7EC] p-4">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#6B1E2E]/70">
                Superficie
              </p>
              <p className="mv-num mt-1.5 text-[1.55rem] leading-none text-[#2B1D1A]">
                {formatArea(lot.areaM2)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#B5893F]/30 bg-[#FBF7EC] p-4">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#6B1E2E]/70">
                Precio por m²
              </p>
              <p className="mv-num mt-1.5 text-[1.35rem] leading-none text-[#2B1D1A]">
                {formatPricePerM2(lot.pricePerM2)}
              </p>
            </div>
            <div className="col-span-2 rounded-2xl bg-[#6B1E2E] p-4 text-[#F4EEDF]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#D9B777]">
                  Precio total MXN
                </p>
                {mode !== "client" ? (
                  <span className="mv-num rounded-full border border-[#D9B777]/40 px-2.5 py-0.5 text-[0.6rem] font-bold text-[#D9B777]">
                    ×{lot.multiplier.toFixed(2)}
                  </span>
                ) : null}
              </div>
              <p className="mv-num mt-2 text-[clamp(1.9rem,5vw,2.35rem)] leading-none text-[#F4EEDF]">
                {formatMxn(lot.listPrice)}
                <span className="ml-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/55">
                  MXN
                </span>
              </p>
            </div>
          </div>

          {/* Open / pending financing quote selector (12, 24, 36 meses) */}
          <div className="mt-4 rounded-2xl border border-[#B5893F]/38 bg-[#FBF7EC] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-3.5 w-3.5 text-[#6B1E2E]" />
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#6B1E2E]">
                  Plan de financiamiento
                </p>
              </div>
              <span className="rounded-full border border-[#B5893F]/40 bg-[#B5893F]/12 px-2 py-0.5 text-[0.52rem] font-bold uppercase tracking-[0.12em] text-[#6B1E2E]">
                A cotizar
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {FINANCING_TERMS.map((term) => {
                const active = selectedTerm === term;
                return (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSelectedTerm(term)}
                    aria-pressed={active}
                    className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${
                      active
                        ? "border-[#3F101B] bg-[#3F101B] text-[#F4EEDF]"
                        : "border-[#B5893F]/32 bg-white/60 text-[#2B1D1A]/75 hover:border-[#6B1E2E]"
                    }`}
                  >
                    <span className="mv-num block text-[1rem] font-bold leading-none">
                      {term}
                    </span>
                    <span
                      className={`mt-1 block text-[0.52rem] font-bold uppercase tracking-[0.12em] ${
                        active ? "text-[#D9B777]" : "text-[#6B1E2E]/65"
                      }`}
                    >
                      meses
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-[0.74rem] leading-relaxed text-[#2B1D1A]/68">
              Enganche, tasa y mensualidad definitiva se definen al momento de
              tu cotización personalizada para{" "}
              <strong className="font-semibold text-[#3F101B]">
                {selectedTerm} meses
              </strong>
              .
            </p>

            <a
              href={financingHref}
              target="_blank"
              rel="noreferrer"
              className="group mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#3F101B]/28 bg-transparent px-4 py-2.5 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#3F101B] transition-colors hover:border-[#3F101B] hover:bg-[#3F101B] hover:text-[#F4EEDF]"
            >
              Cotizar plan a {selectedTerm} meses
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          {mode === "advisor" ? (
            <>
              <AdvisorRequestPanel lot={lot} />
              <AdvisorFinancing lot={lot} selectedTerm={selectedTerm} />
            </>
          ) : null}
          {mode === "admin" ? (
            <>
              <AdminRequestsPanel lot={lot} />
              <AdvisorLotEditor lot={lot} />
              <AdvisorFinancing lot={lot} selectedTerm={selectedTerm} />
            </>
          ) : null}

          <div className="mv-rule my-5" />

          <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
            <DetailRow
              label="Categoría"
              value={MIRAVEL_CATEGORY_LABELS[lot.category]}
            />
            <DetailRow
              label="Zona"
              value={MIRAVEL_ZONE_LABELS[lot.zone]}
            />
            {mode !== "client" ? (
              <>
                <DetailRow
                  label="Precio base"
                  value={`${formatMxn(lot.basePricePerM2)} / m²`}
                />
                <DetailRow
                  label="Multiplicador"
                  value={`${lot.multiplier.toFixed(2)}× base`}
                />
              </>
            ) : null}
            <DetailRow
              label="Frente a lago"
              value={lot.lakefront ? "Sí · ribera" : "No · interior"}
            />
            <DetailRow
              label="Junto a amenidades"
              value={lot.amenityAdjacent ? "Sí" : "No"}
            />
          </dl>

          {lot.status === "vendido" ? (
            <div className="mt-5 rounded-2xl border border-[#6B1E2E]/25 bg-[#6B1E2E]/8 p-4 text-[0.8rem] leading-relaxed text-[#6B1E2E]">
              Este lote aparece como vendido y se conserva como referencia de
              inventario. Podemos compartirte lotes disponibles con
              características similares.
            </div>
          ) : null}

          <p className="mt-5 text-[0.74rem] leading-relaxed text-[#2B1D1A]/52">
            Superficie tomada del cuadro de lotes del plano conceptual, sujeta a
            verificación. Precio de lista de demostración en pesos mexicanos;
            no incluye escrituración ni gastos de cierre. Disponibilidad
            inicial asignada para el showroom.
          </p>
        </div>

        {/* Footer CTA */}
        <div className="shrink-0 border-t border-[#B5893F]/35 bg-[#FBF7EC] px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col gap-2.5">
            {lot.id === MIRAVEL_MODEL_HOME_LOT_ID &&
            onOpenModelHomePanorama ? (
              <button
                type="button"
                onClick={onOpenModelHomePanorama}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E8862E]/70 bg-[#E8862E] px-5 py-3.5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-[#2B0D15] transition-colors hover:bg-[#2B0D15] hover:text-[#E8862E]"
              >
                <Rotate3d className="h-4 w-4" />
                Iniciar vista 360°
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            ) : null}
            <a
              href={lotWhatsappLink(lot)}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#3F101B] px-5 py-3.5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF] transition-colors hover:bg-[#6B1E2E]"
            >
              <MessageCircle className="h-4 w-4" />
              Solicitar información
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <div className="flex items-center justify-between gap-3 text-[0.72rem] text-[#2B1D1A]/55">
              <a
                href={mailHref}
                className="underline decoration-[#B5893F]/50 underline-offset-4 transition-colors hover:text-[#6B1E2E]"
              >
                {MIRAVEL_PROJECT.email}
              </a>
              <span className="mv-num">{MIRAVEL_PROJECT.whatsappDisplay}</span>
            </div>
          </div>
        </div>
      </aside>

      {qrLotId === lot.id ? (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#1B070D]/78 p-4 backdrop-blur-[5px]">
          <button
            type="button"
            aria-label="Cerrar código QR"
            onClick={() => setQrLotId(null)}
            className="absolute inset-0"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Código QR del lote ${lot.id}`}
            className="relative w-full max-w-[340px] rounded-[26px] border border-[#D9B777]/50 bg-[#2B0D15] p-6 text-center text-[#F4EEDF] shadow-[0_35px_90px_rgba(0,0,0,0.55)]"
          >
            <button
              type="button"
              onClick={() => setQrLotId(null)}
              aria-label="Cerrar código QR"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#F4EEDF]/22 transition-colors hover:border-[#D9B777] hover:text-[#D9B777]"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-[0.58rem] font-bold uppercase tracking-[0.22em] text-[#D9B777]">
              Escanea la ficha
            </p>
            <h3 className="mv-title mt-2 text-[2rem] leading-none">{lot.id}</h3>
            <p className="mt-1.5 text-[0.78rem] text-[#F4EEDF]/62">{lot.street}</p>
            <div className="mx-auto mt-5 w-fit rounded-[18px] bg-[#F4EEDF] p-3 shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
              <QRCodeSVG
                value={`https://viw.ultea.space/miravel?lote=${lot.id}`}
                size={190}
                bgColor="#F4EEDF"
                fgColor="#2B0D15"
                level="M"
                marginSize={1}
                title={`Ficha del lote ${lot.id} de Miravel`}
              />
            </div>
            <p className="mt-4 break-all text-[0.66rem] leading-relaxed text-[#F4EEDF]/55">
              viw.ultea.space/miravel?lote={lot.id}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const ADVISOR_STATUS_OPTIONS: MiravelStatus[] = [
  "disponible",
  "apartado",
  "vendido",
];

/**
 * Advisor-only lot editing (status + price), persisted for the demo
 * session via MiravelInventoryContext (sessionStorage overrides).
 * Production inventory needs a backend (Supabase) with real auth;
 * the advisor password here is only a presentation gate.
 */
function AdvisorLotEditor({ lot }: { lot: MiravelLot }) {
  const { setLotStatus, setLotPrice, resetInventory } = useMiravelInventory();
  const [status, setStatus] = useState<MiravelStatus>(lot.status);
  const [totalDraft, setTotalDraft] = useState(String(lot.listPrice));
  const [perM2Draft, setPerM2Draft] = useState(String(lot.pricePerM2));
  const [saved, setSaved] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);

  // Sync drafts when the lot (or its saved values) change underneath us,
  // e.g. after saving or resetting the demo data (adjust-state-on-render).
  const signature = `${lot.id}|${lot.status}|${lot.listPrice}|${lot.pricePerM2}`;
  const [syncedSignature, setSyncedSignature] = useState(signature);
  if (signature !== syncedSignature) {
    setSyncedSignature(signature);
    setStatus(lot.status);
    setTotalDraft(String(lot.listPrice));
    setPerM2Draft(String(lot.pricePerM2));
  }

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2600);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const total = Number(totalDraft.replace(/[^\d.]/g, ""));
  const valid = Number.isFinite(total) && total > 0;
  const dirty =
    status !== lot.status || (valid && Math.round(total) !== lot.listPrice);

  function handleTotalChange(value: string) {
    setTotalDraft(value);
    const parsed = Number(value.replace(/[^\d.]/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) {
      setPerM2Draft(String(Math.round(parsed / lot.areaM2)));
    }
  }

  function handlePerM2Change(value: string) {
    setPerM2Draft(value);
    const parsed = Number(value.replace(/[^\d.]/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) {
      setTotalDraft(String(Math.round(parsed * lot.areaM2)));
    }
  }

  function save() {
    if (!valid) return;
    setLotStatus(lot.id, status);
    setLotPrice(lot.id, Math.round(total));
    setSaved(true);
  }

  function resetDemo() {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    resetInventory();
    setResetArmed(false);
    setSaved(false);
  }

  return (
    <div className="mt-4 rounded-2xl border border-[#3F101B]/30 bg-[#FBF7EC] p-4">
      <div className="flex items-center gap-2">
        <PencilLine className="h-3.5 w-3.5 text-[#6B1E2E]" />
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#6B1E2E]">
          Administrativo · Editar lote
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Estado del lote">
        {ADVISOR_STATUS_OPTIONS.map((option) => {
          const active = status === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => setStatus(option)}
              aria-pressed={active}
              className={`rounded-xl border px-2 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] transition-colors ${
                active
                  ? "border-[#3F101B] bg-[#3F101B] text-[#F4EEDF]"
                  : "border-[#B5893F]/32 bg-white/60 text-[#2B1D1A]/75 hover:border-[#6B1E2E]"
              }`}
            >
              {MIRAVEL_STATUS_LABELS[option]}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#6B1E2E]/70">
            Precio total MXN
          </span>
          <input
            inputMode="numeric"
            value={totalDraft}
            onChange={(event) => handleTotalChange(event.target.value)}
            aria-label={`Precio total del lote ${lot.id}`}
            className="mv-num mt-1 h-10 w-full rounded-xl border border-[#B5893F]/35 bg-white/70 px-3 text-[0.85rem] text-[#2B1D1A] outline-none focus:border-[#6B1E2E]"
          />
        </label>
        <label className="block">
          <span className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#6B1E2E]/70">
            Precio por m²
          </span>
          <input
            inputMode="numeric"
            value={perM2Draft}
            onChange={(event) => handlePerM2Change(event.target.value)}
            aria-label={`Precio por metro cuadrado del lote ${lot.id}`}
            className="mv-num mt-1 h-10 w-full rounded-xl border border-[#B5893F]/35 bg-white/70 px-3 text-[0.85rem] text-[#2B1D1A] outline-none focus:border-[#6B1E2E]"
          />
        </label>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={save}
          disabled={!valid || !dirty}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#3F101B] px-3 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#F4EEDF] transition-opacity hover:bg-[#6B1E2E] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : null}
          {saved ? "Guardado" : "Guardar cambios"}
        </button>
        <button
          type="button"
          onClick={resetDemo}
          className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] transition-colors ${
            resetArmed
              ? "border-[#6B1E2E] bg-[#6B1E2E] text-[#F4EEDF]"
              : "border-[#B5893F]/45 text-[#6B1E2E] hover:border-[#6B1E2E]"
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {resetArmed ? "Confirmar restablecer" : "Restablecer datos demo"}
        </button>
      </div>

      <p className="mt-2.5 text-[0.68rem] leading-relaxed text-[#2B1D1A]/55">
        Los cambios se reflejan en masterplan, lotes, filtros y conteos, y
        viven solo en esta sesión del navegador (demo). Inventario real
        requiere backend con autenticación.
      </p>
    </div>
  );
}

/** Advisor: request apartado/vendido; admin approval applies the change. */
function AdvisorRequestPanel({ lot }: { lot: MiravelLot }) {
  const { requests, requestLotStatus } = useMiravelInventory();
  const pending = requests.filter(
    (r) => r.lotId === lot.id && r.state === "pendiente",
  );
  const [sent, setSent] = useState<string | null>(null);

  function request(requested: "apartado" | "vendido") {
    requestLotStatus(lot.id, requested);
    setSent(requested);
  }

  return (
    <div className="mt-4 rounded-2xl border border-[#3F101B]/30 bg-[#FBF7EC] p-4">
      <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#6B1E2E]">
        Asesor · Solicitar cambio de estado
      </p>
      <p className="mt-2 text-[0.74rem] leading-relaxed text-[#2B1D1A]/68">
        Estado actual: <strong>{MIRAVEL_STATUS_LABELS[lot.status]}</strong>. Tu
        solicitud no cambia el lote hasta que administrativo la apruebe.
      </p>
      {pending.length > 0 ? (
        <ul className="mt-2 space-y-1 text-[0.74rem] text-[#6B1E2E]">
          {pending.map((r) => (
            <li key={r.id}>
              Solicitud pendiente: pasar a{" "}
              <strong>{MIRAVEL_STATUS_LABELS[r.requestedStatus]}</strong>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => request("apartado")}
          disabled={lot.status === "apartado" || pending.some((r) => r.requestedStatus === "apartado")}
          className="rounded-full bg-[#3F101B] px-3 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#F4EEDF] hover:bg-[#6B1E2E] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Solicitar apartado
        </button>
        <button
          type="button"
          onClick={() => request("vendido")}
          disabled={lot.status === "vendido" || pending.some((r) => r.requestedStatus === "vendido")}
          className="rounded-full border border-[#3F101B]/35 px-3 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#3F101B] hover:bg-[#3F101B] hover:text-[#F4EEDF] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Solicitar venta
        </button>
      </div>
      {sent ? (
        <p className="mt-2 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-[#6B1E2E]">
          <Check className="h-3.5 w-3.5" /> Solicitud enviada a administrativo.
        </p>
      ) : null}
    </div>
  );
}

/** Admin: pending advisor requests for this lot; approve applies status. */
function AdminRequestsPanel({ lot }: { lot: MiravelLot }) {
  const { requests, resolveRequest } = useMiravelInventory();
  const pending = requests.filter(
    (r) => r.lotId === lot.id && r.state === "pendiente",
  );
  if (pending.length === 0) return null;
  return (
    <div className="mt-4 rounded-2xl border border-[#E8862E]/55 bg-[#E8862E]/10 p-4">
      <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#6B1E2E]">
        Administrativo · Solicitudes pendientes
      </p>
      <ul className="mt-3 space-y-2">
        {pending.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FBF7EC] px-3 py-2.5"
          >
            <span className="text-[0.78rem] text-[#2B1D1A]">
              Pasar {lot.id} a{" "}
              <strong>{MIRAVEL_STATUS_LABELS[r.requestedStatus]}</strong>
            </span>
            <span className="flex gap-1.5">
              <button
                type="button"
                onClick={() => resolveRequest(r.id, true)}
                className="rounded-full bg-[#3F101B] px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#F4EEDF] hover:bg-[#6B1E2E]"
              >
                Aprobar
              </button>
              <button
                type="button"
                onClick={() => resolveRequest(r.id, false)}
                className="rounded-full border border-[#6B1E2E]/40 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#6B1E2E] hover:bg-[#6B1E2E] hover:text-[#F4EEDF]"
              >
                Declinar
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#6B1E2E]/62">
        {label}
      </dt>
      <dd className="mt-1 text-[0.88rem] font-medium text-[#2B1D1A]">
        {value}
      </dd>
    </div>
  );
}

/**
 * Advisor-only financing run generated on the fly from lot data.
 * No PDF assets exist in the repo yet, so this produces a printable /
 * downloadable corrida (open it and save as PDF, or download the file
 * ready to send). Replace with real plan PDFs when they exist.
 */
function AdvisorFinancing({
  lot,
  selectedTerm,
}: {
  lot: MiravelLot;
  selectedTerm: FinancingTerm;
}) {
  const downPayment = Math.round(lot.listPrice * 0.2);
  const balance = lot.listPrice - downPayment;
  const monthly = Math.round(balance / selectedTerm);

  function corridaHtml() {
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Corrida ${lot.id} · Miravel</title><style>body{font-family:Georgia,serif;background:#F4EEDF;color:#2B0D15;padding:48px}h1{letter-spacing:.08em}table{border-collapse:collapse;margin-top:24px}td{border-bottom:1px solid #D9B777;padding:10px 24px 10px 0}.n{text-align:right;font-variant-numeric:tabular-nums}small{color:#6B1E2E}</style></head><body><h1>MIRAVEL · Corrida financiera</h1><p>Lote ${lot.id} · ${lot.street} · ${formatArea(lot.areaM2)}</p><table><tr><td>Precio de lista</td><td class="n">${formatMxn(lot.listPrice)} MXN</td></tr><tr><td>Enganche (20%)</td><td class="n">${formatMxn(downPayment)} MXN</td></tr><tr><td>Saldo a financiar</td><td class="n">${formatMxn(balance)} MXN</td></tr><tr><td>Plazo</td><td class="n">${selectedTerm} meses</td></tr><tr><td>Mensualidad estimada</td><td class="n">${formatMxn(monthly)} MXN</td></tr></table><p><small>Corrida de demostración generada desde el showroom viw. Concepto ficticio, montos ilustrativos, no constituye oferta ni cotización vinculante. Tecnología diseñada por ULTEA.</small></p></body></html>`;
  }

  function download() {
    const blob = new Blob([corridaHtml()], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `corrida-miravel-${lot.id}-${selectedTerm}meses.html`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function printPdf() {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(corridaHtml());
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <div className="mt-4 rounded-2xl border border-[#3F101B]/30 bg-[#3F101B] p-4 text-[#F4EEDF]">
      <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#D9B777]">
        Asesor · Corrida financiera
      </p>
      <dl className="mt-3 space-y-1.5 text-[0.8rem]">
        <div className="flex justify-between"><dt>Enganche 20%</dt><dd className="mv-num">{formatMxn(downPayment)} MXN</dd></div>
        <div className="flex justify-between"><dt>Saldo</dt><dd className="mv-num">{formatMxn(balance)} MXN</dd></div>
        <div className="flex justify-between"><dt>{selectedTerm} mensualidades</dt><dd className="mv-num font-bold text-[#D9B777]">{formatMxn(monthly)} MXN</dd></div>
      </dl>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={printPdf} className="rounded-full bg-[#D9B777] px-3 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#2B0D15] hover:bg-[#F4EEDF]">
          PDF / Imprimir
        </button>
        <button type="button" onClick={download} className="rounded-full border border-[#D9B777]/50 px-3 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#D9B777] hover:bg-[#D9B777]/15">
          Descargar corrida
        </button>
      </div>
      <p className="mt-2 text-[0.68rem] leading-relaxed text-[#F4EEDF]/55">
        Generada al vuelo desde los datos del lote, lista para enviar. Cuando
        existan PDFs de planes reales, se enlazan aquí.
      </p>
    </div>
  );
}
