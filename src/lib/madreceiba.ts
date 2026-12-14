import type { LandLot, LandPaymentPlan, LandStatus } from "@/types/madreceiba.types";
import { MADRECEIBA_PROJECT } from "@/data/madreceiba";

export const LAND_STATUS_LABELS: Record<LandStatus, string> = {
  available: "Disponible",
  reserved: "Apartado",
  sold: "Vendido",
};

export const LAND_STATUS_SHORT: Record<LandStatus, string> = {
  available: "Disponible",
  reserved: "Apartado",
  sold: "Vendido",
};

export const LAND_STATUS_COLORS: Record<LandStatus, string> = {
  available: "#8FC9A8",
  reserved: "#D9A441",
  sold: "#8F8A80",
};

/**
 * Palette used by the masterplan SVG, which sits on a cream canvas. It is
 * intentionally more saturated than `LAND_STATUS_COLORS` so the color key
 * reads at a glance.
 */
export const LAND_MAP_STYLES: Record<
  LandStatus,
  { fill: string; hoverFill: string; stroke: string; swatch: string }
> = {
  available: {
    fill: "rgba(166, 214, 188, 0.66)",
    hoverFill: "#005B43",
    stroke: "#005B43",
    swatch: "#8FC9A8",
  },
  reserved: {
    fill: "rgba(217, 164, 65, 0.8)",
    hoverFill: "#B9821F",
    stroke: "#8F5D0C",
    swatch: "#D9A441",
  },
  sold: {
    fill: "rgba(27, 37, 38, 0.68)",
    hoverFill: "#101B17",
    stroke: "#1B2526",
    swatch: "#5C5A55",
  },
};

export const MADRECEIBA_MODE_STORAGE_KEY = "madreceiba:mode:v1";

export function formatMxn(
  value: number | null | undefined,
  options: { cents?: boolean } = {},
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Por confirmar";
  }
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: options.cents ? 2 : 0,
    maximumFractionDigits: options.cents ? 2 : 0,
  }).format(value);
}

export function formatArea(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Por confirmar";
  }
  return `${new Intl.NumberFormat("es-MX", {
    maximumFractionDigits: 2,
  }).format(value)} m²`;
}

export function formatPricePerM2(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Por confirmar";
  }
  return `${formatMxn(value, { cents: true })} / m²`;
}

export function lotTypeLabel(lot: LandLot): string {
  if (lot.corner === true) return "Esquina";
  if (lot.corner === false) return "Interior";
  return "Por confirmar";
}

export function getPlan(
  lot: LandLot,
  planId: LandPaymentPlan["id"],
): LandPaymentPlan {
  return lot.plans.find((plan) => plan.id === planId) ?? lot.plans[0];
}

export function whatsappLink(message?: string): string {
  const defaultMessage = `Hola, me interesa Madreceiba ${MADRECEIBA_PROJECT.stage}. ¿Me pueden compartir información?`;
  return `https://wa.me/${MADRECEIBA_PROJECT.whatsappNumber}?text=${encodeURIComponent(
    message ?? defaultMessage,
  )}`;
}

/**
 * Client-mode link. It never includes a price: the advisor receives the lot
 * and the plan the visitor picked, then quotes it.
 */
export function lotQuoteWhatsappLink(
  lot: LandLot,
  planLabel?: string,
): string {
  const planPart = planLabel
    ? ` Quiero cotizar el plan ${planLabel}.`
    : " Quiero cotizar este lote.";
  return whatsappLink(
    `Hola, me interesa el lote ${lot.code} de Madreceiba Etapa 1 (${formatArea(
      lot.areaM2,
    )}, Cluster 0${lot.cluster}).${planPart} ¿Me pueden compartir la cotización?`,
  );
}

export function lotWhatsappLink(lot: LandLot): string {
  return whatsappLink(
    `Hola, me interesa el lote ${lot.code} de Madreceiba Etapa 1 (${formatArea(
      lot.areaM2,
    )}, ${formatMxn(lot.listPrice, { cents: true })}). ¿Está disponible?`,
  );
}

export function lotDeepLink(code: string): string {
  if (typeof window === "undefined") return `/madreceiba?lote=${code}`;
  return `${window.location.origin}/madreceiba?lote=${code}`;
}

export function mapLotPath(lot: LandLot) {
  return `/madreceiba?lote=${lot.code}`;
}

export function planBreakdown(plan: LandPaymentPlan): {
  label: string;
  value: number | null;
}[] {
  const rows: { label: string; value: number | null }[] = [];

  if (plan.downPayment !== null) {
    rows.push({ label: "Enganche", value: plan.downPayment });
  }

  if (plan.monthlyPayment !== null) {
    rows.push({
      label: `Mensualidad · ${plan.months} meses`,
      value: plan.monthlyPayment,
    });
  }

  if (plan.deliveryPayment !== null) {
    rows.push({
      label: "Pago contra entrega",
      value: plan.deliveryPayment,
    });
  }

  rows.push({
    label: plan.id === "cash" ? "Pago total de contado" : "Pago total",
    value: plan.total,
  });

  return rows;
}
