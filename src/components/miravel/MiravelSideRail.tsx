import {
  Compass,
  Home,
  LayoutGrid,
  MapPin,
  Orbit,
  SlidersHorizontal,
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
    icon: Sparkles,
  },
  {
    id: "amenidades",
    label: "Amenidades",
    shortLabel: "Amenidades",
    index: "05",
    icon: Trees,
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
  onOpenAdmin: () => void;
}

export default function MiravelSideRail({
  activeView,
  onChange,
  onOpenLobby,
  onOpenAdmin,
}: MiravelSideRailProps) {
  return (
    <>
      <nav
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-[#B5893F]/32 bg-[#2B0D15]/78 px-1.5 py-2.5 shadow-[0_24px_60px_rgba(10,3,6,0.45)] backdrop-blur-xl md:flex"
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
              className={`group relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                active
                  ? "bg-[#D9B777] text-[#3F101B]"
                  : "text-[#F4EEDF]/48 hover:bg-[#F4EEDF]/8 hover:text-[#F4EEDF]/88"
              }`}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-[15px] w-[15px] stroke-[1.45]" aria-hidden="true" />
              <span className="pointer-events-none absolute left-[50px] whitespace-nowrap rounded-full border border-[#B5893F]/32 bg-[#2B0D15]/94 px-3 py-1.5 text-[0.6rem] font-medium tracking-[0.03em] text-[#F4EEDF]/82 opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:left-[54px] group-hover:opacity-100">
                <span className="mv-num mr-1.5 text-[#D9B777]">{item.index}</span>
                {item.label}
              </span>
              {active ? (
                <span className="absolute -right-1 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-[#6B1E2E]" />
              ) : null}
            </button>
          );
        })}

        <span className="my-1.5 h-px w-5 bg-[#B5893F]/32" />

        <button
          type="button"
          onClick={onOpenLobby}
          className="group relative flex h-9 w-9 items-center justify-center rounded-full text-[#F4EEDF]/34 transition-colors hover:text-[#D9B777]"
          aria-label="Volver a la portada"
        >
          <Home className="h-3.5 w-3.5 stroke-[1.4]" aria-hidden="true" />
          <span className="pointer-events-none absolute left-[44px] whitespace-nowrap rounded-full border border-[#B5893F]/32 bg-[#2B0D15]/94 px-3 py-1.5 text-[0.6rem] text-[#F4EEDF]/82 opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:left-[48px] group-hover:opacity-100">
            Portada
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="group relative flex h-9 w-9 items-center justify-center rounded-full text-[#F4EEDF]/34 transition-colors hover:text-[#D9B777]"
          aria-label="Inventario en vivo"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 stroke-[1.4]" aria-hidden="true" />
          <span className="pointer-events-none absolute left-[44px] whitespace-nowrap rounded-full border border-[#B5893F]/32 bg-[#2B0D15]/94 px-3 py-1.5 text-[0.6rem] text-[#F4EEDF]/82 opacity-0 shadow-xl backdrop-blur-md transition-all duration-200 group-hover:left-[48px] group-hover:opacity-100">
            Inventario en vivo
          </span>
        </button>
      </nav>

      <nav
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-[22px] border border-[#B5893F]/32 bg-[#2B0D15]/88 px-1.5 py-2 shadow-[0_24px_60px_rgba(10,3,6,0.5)] backdrop-blur-xl md:hidden"
        aria-label="Navegación del showroom de Miravel"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        {MIRAVEL_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[14px] px-0.5 py-1.5 transition-colors ${
                active
                  ? "bg-[#D9B777] text-[#3F101B]"
                  : "text-[#F4EEDF]/48"
              }`}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
              <span className="text-[0.42rem] font-bold uppercase tracking-[0.04em]">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
