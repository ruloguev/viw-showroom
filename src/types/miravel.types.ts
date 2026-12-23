export type MiravelStatus = "disponible" | "apartado" | "vendido";

export type MiravelMode = "client" | "advisor" | "admin";

/** Advisor request for admin approval (demo, same-browser persistence). */
export interface MiravelLotRequest {
  id: string;
  lotId: string;
  requestedStatus: Extract<MiravelStatus, "apartado" | "vendido">;
  state: "pendiente" | "aprobada" | "declinada";
  createdAt: string;
}

export type MiravelView =
  | "masterplan"
  | "lotes"
  | "recorrido"
  | "estaciones"
  | "amenidades"
  | "ubicacion"
  | "casa-muestra-panoramica";

export type MiravelCategory = "estandar" | "plus" | "premium";

export type MiravelZone = "interior" | "ribera";

export type MiravelStatusFilter = MiravelStatus | "all";

export type MiravelZoneFilter = "all" | "interior" | "ribera" | "amenidades";

/** Extra numeric/boolean filters applied by the voice assistant. */
export interface MiravelJarvisFilter {
  priceMax?: number;
  areaMin?: number;
  lakefront?: boolean;
  amenityAdjacent?: boolean;
}

export type MiravelSort = "recomendado" | "precio-asc" | "precio-desc" | "area-desc";

export interface MiravelLot {
  id: string;
  number: number;
  street: string;
  areaM2: number;
  category: MiravelCategory;
  zone: MiravelZone;
  status: MiravelStatus;
  /** Center point in the 1804 × 1180 masterplan canvas. */
  center: readonly [number, number];
  /** SVG polygon path in the 1804 × 1180 masterplan canvas. */
  path: string;
  /** Price multiplier applied to the base price per m². */
  multiplier: number;
  basePricePerM2: number;
  pricePerM2: number;
  listPrice: number;
  lakefront: boolean;
  amenityAdjacent: boolean;
}

export interface MiravelPlanGeometry {
  perimeter: string;
  lake: string;
  house: string;
  well: string;
  forest: string;
}

export interface MiravelScene {
  id: string;
  /** Order along the route defined by puntos_rv.pdf. */
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  /** Narrative hotspot this scene belongs to, if any. */
  stationId: string | null;
  cover: string;
  panorama: string;
  /** Short film that can be played from this scene, if any. */
  videoIndex: number | null;
  /** Route point in the 1804 × 1180 masterplan canvas. */
  point: readonly [number, number];
  /** Initial view direction from the route PDF, in degrees (0° = right, 90° = down). */
  angleDeg: number;
  /**
   * Per-scene correction (degrees) added to every hotspot bearing so the
   * markers line up with the real orientation of the D5 panorama export.
   * Calibrate with the dev-only panel in MiravelTour and paste values here.
   */
  northOffsetDeg: number;
  /** Hotspot elevation in degrees (negative = below eye level). */
  hotspotPitchDeg: number;
}

export interface MiravelStation {
  id: string;
  number: number;
  name: string;
  virtue: string;
  tagline: string;
  copy: string;
  sceneId: string;
}

export interface MiravelVideo {
  id: "acceso" | "torre" | "lago" | "lluvia";
  label: string;
  title: string;
  caption: string;
  src: string;
  poster: string;
  sceneId: string;
}

export interface MiravelAmenity {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  stat?: string;
}

export interface MiravelFinancialLine {
  id: string;
  label: string;
  amountMxn: number;
  note: string;
}
