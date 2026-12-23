import {
  Compass,
  Home,
  LayoutGrid,
  MapPin,
  Orbit,
  Sparkles,
  Trees,
  type LucideIcon,
} from "lucide-react";
import type { MiravelView } from "@/types/miravel.types";

export interface MiravelNavItem {
  id: MiravelView;
  label: string;
  shortLabel: string;
  index: string;
  icon: LucideIcon;
}

export const MIRAVEL_NAV_ITEMS: MiravelNavItem[] = [
  {
    id: "masterplan",
    label: "Masterplan",
    shortLabel: "Mapa",
    index: "01",
    icon: Compass,
  },
  {
    id: "lotes",
    label: "Lotes",
    shortLabel: "Lotes",
    index: "02",
    icon: LayoutGrid,
  },
  {
    id: "recorrido",
    label: "Recorrido virtual",
    shortLabel: "Recorrido",
    index: "03",
    icon: Orbit,
  },
  {
    id: "estaciones",
    label: "Rincones",
    shortLabel: "Rincones",
    index: "04",
    icon: Trees,
  },
  {
    id: "amenidades",
    label: "Amenidades",
    shortLabel: "Amenidades",
    index: "05",
    icon: Sparkles,
  },
  {
    id: "ubicacion",
    label: "Ubicación",
    shortLabel: "Ubicación",
    index: "06",
    icon: MapPin,
  },
];

interface MiravelSideRailProps {
  activeView: MiravelView;
  onChange: (view: MiravelView) => void;
  onOpenLobby: () => void;
  onOpenAdmin?: () => void;
}

export default function MiravelSideRail({
  activeView,
  onChange,
  onOpenLobby,
}: MiravelSideRailProps) {
  return (
    <>
      <nav
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-[28px] border border-[#B5893F]/32 bg-[#2B0D15]/78 px-1.5 py-2.5 shadow-[0_24px_60px_rgba(10,3,6,0.45)] backdrop-blur-xl md:flex"
        aria-label="Navegación del showroom de Miravel"
      >
        {MIRAVEL_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex w-[60px] flex-col items-center gap-1 rounded-[18px] px-1 py-2 transition-all duration-300 ${
                active
                  ? "bg-[#D9B777] text-[#3F101B]"
                  : "text-[#F4EEDF]/62 hover:bg-[#F4EEDF]/8 hover:text-[#F4EEDF]/92"
              }`}
              aria-label={`${item.index} · ${item.label}`}
              title={`${item.index} · ${item.label}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-[15px] w-[15px] stroke-[1.45]" aria-hidden="true" />
              <span className="whitespace-nowrap text-[0.5rem] font-bold uppercase leading-none tracking-[0.04em]">
                {item.shortLabel}
              </span>
            </button>
          );
        })}

        <span className="my-1.5 h-px w-8 bg-[#B5893F]/32" />

        <button
          type="button"
          onClick={onOpenLobby}
          className="relative flex w-[60px] flex-col items-center gap-1 rounded-[18px] px-1 py-2 text-[#F4EEDF]/48 transition-colors hover:bg-[#F4EEDF]/8 hover:text-[#D9B777]"
          aria-label="Volver a la portada"
          title="Portada"
        >
          <Home className="h-3.5 w-3.5 stroke-[1.4]" aria-hidden="true" />
          <span className="whitespace-nowrap text-[0.5rem] font-bold uppercase leading-none tracking-[0.04em]">
            Portada
          </span>
        </button>
      </nav>

      <nav
        className="fixed inset-x-3 z-40 flex items-center justify-around rounded-[20px] border border-[#B5893F]/32 bg-[#2B0D15]/88 px-1.5 py-1.5 shadow-[0_24px_60px_rgba(10,3,6,0.5)] backdrop-blur-xl md:hidden"
        aria-label="Navegación del showroom de Miravel"
        style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        {MIRAVEL_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex min-w-0 flex-1 touch-manipulation flex-col items-center gap-0.5 rounded-[14px] px-0.5 py-1 transition-colors ${
                active
                  ? "bg-[#D9B777] text-[#3F101B]"
                  : "text-[#F4EEDF]/64"
              }`}
              aria-label={`${item.index} · ${item.label}`}
              title={`${item.index} · ${item.label}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
              <span className="max-w-full truncate whitespace-nowrap text-[0.48rem] font-bold uppercase leading-none tracking-[0.02em]">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
