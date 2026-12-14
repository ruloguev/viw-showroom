import {
  Compass,
  Home,
  LayoutGrid,
  MapPin,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { LandView } from "@/types/madreceiba.types";

export interface MadreceibaNavItem {
  id: LandView;
  label: string;
  shortLabel: string;
  index: string;
  icon: LucideIcon;
}

export const MADRECEIBA_NAV: MadreceibaNavItem[] = [
  {
    id: "masterplan",
    label: "Masterplan",
    shortLabel: "Mapa",
    index: "01",
    icon: Home,
  },
  {
    id: "lots",
    label: "Lotes",
    shortLabel: "Lotes",
    index: "02",
    icon: LayoutGrid,
  },
  {
    id: "amenities",
    label: "Amenidades",
    shortLabel: "Amenidades",
    index: "03",
    icon: Sparkles,
  },
  {
    id: "tour",
    label: "Recorrido 360°",
    shortLabel: "360°",
    index: "04",
    icon: Compass,
  },
  {
    id: "location",
    label: "Ubicación",
    shortLabel: "Ubicación",
    index: "05",
    icon: MapPin,
  },
];
