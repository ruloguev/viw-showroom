import { MIRAVEL_PROJECT, MIRAVEL_STATUS_LABELS } from "@/data/miravel";
import type { MiravelLot, MiravelStatus } from "@/types/miravel.types";

export { MIRAVEL_STATUS_LABELS };

export const MIRAVEL_STATUS_MAP: Record<
  MiravelStatus,
  {
    fill: string;
    hoverFill: string;
    stroke: string;
    swatch: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  disponible: {
    fill: "rgba(157, 175, 139, 0.66)",
    hoverFill: "rgba(157, 175, 139, 0.92)",
    stroke: "#2B1D1A",
    swatch: "#9DAF8B",
    badgeClass: "bg-[#9DAF8B] text-[#2B1D1A]",
    dotClass: "bg-[#2B1D1A]",
  },
  apartado: {
    fill: "rgba(181, 137, 63, 0.7)",
    hoverFill: "rgba(181, 137, 63, 0.95)",
    stroke: "#2B1D1A",
    swatch: "#B5893F",
    badgeClass: "bg-[#B5893F] text-[#2B1D1A]",
    dotClass: "bg-[#2B1D1A]",
  },
  vendido: {
    fill: "rgba(107, 30, 46, 0.7)",
    hoverFill: "rgba(107, 30, 46, 0.95)",
    stroke: "#F4EEDF",
    swatch: "#6B1E2E",
    badgeClass: "bg-[#6B1E2E] text-[#F4EEDF]",
    dotClass: "bg-[#D9B777]",
  },
};

export const MIRAVEL_STATUS_FILTERS: {
  id: MiravelStatus | "all";
  label: string;
}[] = [
  { id: "all", label: "Todos" },
  { id: "disponible", label: "Disponible" },
  { id: "apartado", label: "Apartado" },
  { id: "vendido", label: "Vendido" },
];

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

export function formatNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat("es-MX", options).format(value);
}

export function formatArea(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Por confirmar";
  }
  return `${new Intl.NumberFormat("es-MX", {
    maximumFractionDigits: 1,
  }).format(value)} m²`;
}

export function formatPricePerM2(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Por confirmar";
  }
  return `${formatMxn(value)} / m²`;
}

export function formatCompactMxn(value: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function whatsappLink(message?: string): string {
  const defaultMessage =
    "Hola, me interesa conocer Miravel. ¿Me pueden compartir más información?";
  return `https://wa.me/${MIRAVEL_PROJECT.whatsappNumber}?text=${encodeURIComponent(
    message ?? defaultMessage,
  )}`;
}

export function lotWhatsappLink(lot: MiravelLot): string {
  return whatsappLink(
    `Hola, me interesa el lote ${lot.id} de Miravel (${formatArea(
      lot.areaM2,
    )}, ${lot.street}, ${formatMxn(lot.listPrice)} MXN). ¿Me pueden compartir información y disponibilidad?`,
  );
}

export function stationWhatsappLink(name: string): string {
  return whatsappLink(
    `Hola, quiero información sobre Miravel y el rincón ${name}. ¿Me pueden compartir detalles?`,
  );
}
