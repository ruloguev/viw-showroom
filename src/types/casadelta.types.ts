export type CasaDeltaView =
  | "galeria"
  | "recorrido"
  | "planos"
  | "aereo"
  | "ubicacion"
  | "contacto";

/** Portada (main door) → Fachada lobby ("Inicio") → showroom modules. */
export type CasaDeltaStage = "cover" | "lobby" | "view";

export type CasaDeltaTimeOfDay = "day" | "night";

export type CasaDeltaMediaCategory = "exteriores" | "interiores" | "cine";

export interface CasaDeltaCoverSlide {
  id: string;
  kind: "image" | "video";
  label: string;
  title: string;
  /** Image source, or video source when `kind === "video"`. */
  src: string;
  /** Poster frame shown while a cover video loads. */
  poster?: string;
  subtitle?: string;
}

export interface CasaDeltaMediaItem {
  id: string;
  kind: "image" | "video";
  title: string;
  subtitle: string;
  category: CasaDeltaMediaCategory;
  /** Image source, or poster frame for videos. */
  src: string;
  /** Only for `kind === "video"`. */
  videoSrc?: string;
  featured?: boolean;
}

export interface CasaDeltaSceneLink {
  targetId: string;
  /** Horizontal bearing relative to the scene's initial yaw, in degrees. */
  yawDeg: number;
  pitchDeg?: number;
}

export interface CasaDeltaScene {
  id: string;
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  caption: string;
  cover: string;
  panorama: string;
  /** Approx. area label for the info card, e.g. "30.3 m²". */
  area?: string;
  /** Short spec lines shown in the scene info card. */
  specs?: string[];
  initialYawDeg: number;
  links: CasaDeltaSceneLink[];
  /** Anchored info tags fixed to visible spots in this scene. */
  infoTags?: Array<{
    id: string;
    label: string;
    yawDeg: number;
    pitchDeg: number;
    /** Ficha shown when the tag is tapped. */
    image?: string;
    title?: string;
    area?: string;
    description?: string;
    specs?: string[];
  }>;
}

export interface CasaDeltaLevel {
  id: "baja" | "alta";
  label: string;
  title: string;
  description: string;
  image: string;
  rooms: Array<{
    name: string;
    note: string;
    /** Highlight zone over the plan image, in % of the image box. */
    zone?: { x: number; y: number; w: number; h: number };
  }>;
}

export interface CasaDeltaAerialPin {
  id: string;
  label: string;
  /** Position in percent over the square aerial image. */
  x: number;
  y: number;
  description: string;
}
