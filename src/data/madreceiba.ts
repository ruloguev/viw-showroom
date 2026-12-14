import type {
  LandAmenity,
  LandClusterInfo,
  LandProject,
} from "@/types/madreceiba.types";
import type { Scene360 } from "@/types/viw.types";
import { MADRECEIBA_CLUSTER_GEOMETRY, MADRECEIBA_LOTS } from "@/data/madreceiba-lots";

const availableLots = MADRECEIBA_LOTS.filter((lot) => lot.status === "available");
const availablePrices = availableLots
  .map((lot) => lot.listPrice)
  .filter((value): value is number => typeof value === "number" && value > 0);

export const MADRECEIBA_STATS = {
  total: MADRECEIBA_LOTS.length,
  available: availableLots.length,
  reserved: MADRECEIBA_LOTS.filter((lot) => lot.status === "reserved").length,
  sold: MADRECEIBA_LOTS.filter((lot) => lot.status === "sold").length,
  priceMin: Math.min(...availablePrices),
  priceMax: Math.max(...availablePrices),
  areaMin: Math.min(...availableLots.map((lot) => lot.areaM2)),
  areaMax: Math.max(...availableLots.map((lot) => lot.areaM2)),
  clusters: MADRECEIBA_CLUSTER_GEOMETRY,
} as const;

export const MADRECEIBA_AMENITIES: LandAmenity[] = [
  {
    id: "seguridad",
    name: "Seguridad 24/7",
    shortName: "Seguridad",
    category: "Acceso",
    description:
      "Control de acceso y vigilancia permanente en todo el desarrollo.",
    image: "/madreceiba/amenities/01-llegada.webp",
  },
  {
    id: "casa-club",
    name: "Casa Club",
    shortName: "Casa Club",
    category: "Social",
    description:
      "Un pabellón social rodeado de jardines, terrazas y albercas. Casa Club y canchas deportivas suman más de 5,000 m².",
    image: "/madreceiba/amenities/02-casa-club.webp",
    stat: "5,000 m²",
  },
  {
    id: "motor-lobby",
    name: "Motor Lobby y Recepción",
    shortName: "Motor Lobby",
    category: "Llegada",
    description:
      "Llegada techada y recepción para recibir a tus visitantes.",
    image: "/madreceiba/amenities/03-noche.webp",
  },
  {
    id: "wellness",
    name: "Wellness Center",
    shortName: "Wellness",
    category: "Bienestar",
    description:
      "Gimnasio equipado y espacios dedicados al cuidado personal.",
    image: "/madreceiba/amenities/04-wellness.webp",
  },
  {
    id: "piscinas",
    name: "Variedad de piscinas",
    shortName: "Piscinas",
    category: "Bienestar",
    description:
      "Albercas para nadar, convivir y refrescarte durante todo el año.",
    image: "/madreceiba/amenities/05-piscinas.webp",
  },
  {
    id: "restaurante",
    name: "Bar y restaurante exclusivo",
    shortName: "Restaurante",
    category: "Social",
    description:
      "Un punto de encuentro para comer y convivir dentro del desarrollo.",
    image: "/madreceiba/amenities/06-restaurante.webp",
  },
  {
    id: "kids",
    name: "Kids Club y Jr's Club",
    shortName: "Kids Club",
    category: "Familia",
    description:
      "Espacios diseñados para que los niños y jóvenes tengan su propio lugar.",
    image: "/madreceiba/amenities/07-kids.webp",
  },
  {
    id: "canchas",
    name: "Canchas deportivas",
    shortName: "Canchas",
    category: "Deporte",
    description:
      "Canchas para mantenerte activo sin salir del desarrollo.",
    image: "/madreceiba/amenities/08-canchas.webp",
  },
  {
    id: "parques",
    name: "Amplios parques y áreas verdes",
    shortName: "Parques",
    category: "Naturaleza",
    description:
      "Más de 8,000 m² de parques y áreas verdes para caminar, jugar y respirar.",
    image: "/madreceiba/amenities/09-parques.webp",
    stat: "8,000 m²",
  },
];

export const MADRECEIBA_SCENES: Scene360[] = [
  {
    id: "pano-general",
    name: "Acceso y Casa Club",
    shortName: "Casa Club",
    caption:
      "El corazón social de Madreceiba: casa club, albercas, jardines y terrazas.",
    image: "/madreceiba/pano-general.webp",
    cover: "/madreceiba/amenities/02-casa-club.webp",
    initialYaw: 0,
    hotspots: [],
  },
  {
    id: "pano-casa",
    name: "Casa concepto · C1-79",
    shortName: "C1-79",
    caption:
      "Visualización de una casa posible para el lote C1-79, dentro de la Etapa 1.",
    image: "/madreceiba/pano-casa.webp",
    cover: "/madreceiba/amenities/03-noche.webp",
    initialYaw: 0,
    hotspots: [],
  },
];

export const MADRECEIBA_CLUSTERS: LandClusterInfo[] = MADRECEIBA_CLUSTER_GEOMETRY.map(
  (cluster) => ({
    id: cluster.cluster as 1 | 2 | 3,
    name: `Cluster ${String(cluster.cluster).padStart(2, "0")}`,
    label: `C${cluster.cluster}`,
    description: `${cluster.count} lotes · ${cluster.available} disponibles · ${cluster.areaMin.toLocaleString("es-MX")}–${cluster.areaMax.toLocaleString("es-MX")} m²`,
  }),
);

export const MADRECEIBA_PROJECT: LandProject = {
  id: "madreceiba",
  name: "Madreceiba",
  developer: "Ekasa",
  stage: "Etapa 1",
  descriptor: "Terrenos residenciales premium en Mérida",
  tagline: "Paraíso místico",
  description:
    "Madreceiba redefine el bienestar, confort, conciencia y modernidad en armonía con la naturaleza. Una comunidad de terrenos residenciales premium en San Ignacio, al norte de Mérida, a 12 minutos de la ciudad y del Puerto de Progreso.",
  location: "San Ignacio, Mérida, Yucatán",
  shortLocation: "San Ignacio · Norte de Mérida",
  addressNote: "Sobre el corredor Mérida–Progreso",
  coordinates: {
    lat: 21.1722053,
    lng: -89.6884977,
  },
  delivery: "Diciembre 2028",
  totalLots: MADRECEIBA_STATS.total,
  priceFromMxn: MADRECEIBA_STATS.priceMin,
  priceToMxn: MADRECEIBA_STATS.priceMax,
  areaFromM2: MADRECEIBA_STATS.areaMin,
  areaToM2: MADRECEIBA_STATS.areaMax,
  whatsappNumber: "529901013425",
  whatsappDisplay: "+52 990 101 3425",
  email: "ventas@madreceiba.mx",
  salesOffice: "Oficina de ventas en Itzimná, Mérida",
  amenities: MADRECEIBA_AMENITIES,
  scenes: MADRECEIBA_SCENES,
  clusters: MADRECEIBA_CLUSTERS,
};

export const MADRECEIBA_FEATURED_LOT =
  MADRECEIBA_LOTS.find((lot) => lot.code === "C1-79") ?? null;
