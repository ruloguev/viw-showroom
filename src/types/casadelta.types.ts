export type CasaDeltaView =
  | "galeria"
  | "recorrido"
  | "planos"
  | "aereo"
  | "contacto";

export type CasaDeltaTimeOfDay = "day" | "night";

export type CasaDeltaMediaCategory = "exteriores" | "interiores" | "cine";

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
  initialYawDeg: number;
  links: CasaDeltaSceneLink[];
}

export interface CasaDeltaLevel {
  id: "baja" | "alta";
  label: string;
  title: string;
  description: string;
  image: string;
  rooms: Array<{ name: string; note: string }>;
}

export interface CasaDeltaAerialPin {
  id: string;
  label: string;
  /** Position in percent over the square aerial image. */
  x: number;
  y: number;
  description: string;
}
