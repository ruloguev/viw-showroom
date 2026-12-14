import type { Scene360 } from "@/types/viw.types";

export type LandStatus = "available" | "reserved" | "sold";

/** Advisor mode shows prices and inventory controls; client mode hides them. */
export type MadreceibaMode = "advisor" | "client";

export type LandCluster = 1 | 2 | 3;

export type LandView =
  | "masterplan"
  | "lots"
  | "amenities"
  | "tour"
  | "location";

export type LandPaymentPlanId =
  | "cash"
  | "80-20"
  | "12-msi"
  | "24-msi"
  | "36-msi";

export interface LandPaymentPlan {
  id: LandPaymentPlanId;
  label: string;
  shortLabel: string;
  months: number | null;
  discount: number | null;
  downPayment: number | null;
  monthlyPayment: number | null;
  deliveryPayment: number | null;
  total: number | null;
}

export interface LandLotBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface LandLotGeometry {
  /** SVG path in the official 1366 × 768 masterplan viewBox. */
  d: string;
  bounds: LandLotBounds;
  center: {
    x: number;
    y: number;
  };
}

export interface LandLot {
  id: string;
  code: string;
  cluster: LandCluster;
  lotNumber: number;
  status: LandStatus;
  areaM2: number;
  pricePerM2: number | null;
  listPrice: number | null;
  corner: boolean | null;
  lotType: string;
  imageUrl: string | null;
  plans: LandPaymentPlan[];
  geometry: LandLotGeometry;
  featured?: boolean;
}

export interface LandProject {
  id: string;
  name: string;
  developer: string;
  stage: string;
  descriptor: string;
  tagline: string;
  description: string;
  location: string;
  shortLocation: string;
  addressNote: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  delivery: string;
  totalLots: number;
  priceFromMxn: number;
  priceToMxn: number;
  areaFromM2: number;
  areaToM2: number;
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  salesOffice: string;
  amenities: LandAmenity[];
  scenes: Scene360[];
  clusters: LandClusterInfo[];
}

export interface LandAmenity {
  id: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  image: string;
  stat?: string;
}

export interface LandClusterInfo {
  id: LandCluster;
  name: string;
  label: string;
  description: string;
}

export interface LandInventorySnapshot {
  status?: LandStatus;
  listPrice?: number | null;
}
