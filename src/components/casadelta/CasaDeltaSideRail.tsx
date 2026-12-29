import {
  Compass,
  Home,
  Images,
  Layers,
  MapPin,
  MessageCircle,
  Orbit,
  type LucideIcon,
} from "lucide-react";
import type { CasaDeltaView } from "@/types/casadelta.types";

export interface CasaDeltaNavItem {
  id: CasaDeltaView;
  label: string;
  shortLabel: string;
  index: string;
  icon: LucideIcon;
}

export const CASADELTA_NAV_ITEMS: CasaDeltaNavItem[] = [
  {
    id: "galeria",
    label: "Galería",
    shortLabel: "Galería",
    index: "01",
    icon: Images,
  },
  {
    id: "recorrido",
    label: "Recorrido 360°",
    shortLabel: "Recorrido",
    index: "02",
    icon: Orbit,
  },
  {
    id: "planos",
    label: "Plantas",
    shortLabel: "Plantas",
    index: "03",
    icon: Layers,
  },
  {
    id: "aereo",
    label: "Vista aérea",
    shortLabel: "Aéreo",
    index: "04",
    icon: Compass,
  },
  {
    id: "ubicacion",
    label: "Ubicación",
    shortLabel: "Ubicación",
    index: "05",
    icon: MapPin,
  },
  {
    id: "contacto",
    label: "Contacto",
    shortLabel: "Contacto",
    index: "06",
    icon: MessageCircle,
  },
];

interface CasaDeltaSideRailProps {
  activeView: CasaDeltaView;
  onChange: (view: CasaDeltaView) => void;
  onOpenLobby: () => void;
}

export default function CasaDeltaSideRail({
  activeView,
  onChange,
  onOpenLobby,
}: CasaDeltaSideRailProps) {
  return (
    <>
      <nav
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-[28px] border border-[#E3A857]/28 bg-[#1E1A17]/86 px-1.5 py-2.5 shadow-[0_24px_60px_rgba(10,8,6,0.45)] backdrop-blur-xl md:flex"
        aria-label="Navegación del showroom de Casa Delta"
      >
        {CASADELTA_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex w-[60px] flex-col items-center gap-1 rounded-[18px] px-1 py-2 transition-all duration-300 ${
                active
                  ? "bg-[#E3A857] text-[#1E1A17]"
                  : "text-[#F2ECE3]/64 hover:bg-[#F2ECE3]/10 hover:text-[#F2ECE3]"
              }`}
              aria-label={`${item.index} · ${item.label}`}
              title={`${item.index} · ${item.label}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon
                className="h-[15px] w-[15px] stroke-[1.5]"
                aria-hidden="true"
              />
              <span className="whitespace-nowrap text-[0.5rem] font-bold uppercase leading-none tracking-[0.04em]">
                {item.shortLabel}
              </span>
            </button>
          );
        })}

        <span className="my-1.5 h-px w-8 bg-[#E3A857]/30" />

        <button
          type="button"
          onClick={onOpenLobby}
          className="relative flex w-[60px] flex-col items-center gap-1 rounded-[18px] px-1 py-2 text-[#F2ECE3]/52 transition-colors hover:bg-[#F2ECE3]/10 hover:text-[#E3A857]"
          aria-label="Volver al inicio"
          title="Inicio"
        >
          <Home className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
          <span className="whitespace-nowrap text-[0.5rem] font-bold uppercase leading-none tracking-[0.04em]">
            Inicio
          </span>
        </button>
      </nav>

      <nav
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-[22px] border border-[#E3A857]/28 bg-[#1E1A17]/92 px-1.5 py-2 shadow-[0_24px_60px_rgba(10,8,6,0.5)] backdrop-blur-xl md:hidden"
        aria-label="Navegación del showroom de Casa Delta"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        {CASADELTA_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[14px] px-0.5 py-1.5 transition-colors ${
                active
                  ? "bg-[#E3A857] text-[#1E1A17]"
                  : "text-[#F2ECE3]/64"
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
