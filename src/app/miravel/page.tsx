"use client";

import dynamic from "next/dynamic";
import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JarvisVoiceAssistant from "@/components/JarvisVoiceAssistant";
import MiravelAdmin from "@/components/miravel/MiravelAdmin";
import MiravelAmenities from "@/components/miravel/MiravelAmenities";
import MiravelDisclaimerModal, {
  MIRAVEL_DISCLAIMER_STORAGE_KEY,
} from "@/components/miravel/MiravelDisclaimerModal";
import MiravelExperienceLoader, {
  useMiravelExperienceLoad,
} from "@/components/miravel/MiravelExperienceLoader";
import MiravelHero from "@/components/miravel/MiravelHero";
import MiravelLocation from "@/components/miravel/MiravelLocation";
import MiravelLotDrawer from "@/components/miravel/MiravelLotDrawer";
import MiravelLotsExplorer from "@/components/miravel/MiravelLotsExplorer";
import MiravelMasterplan from "@/components/miravel/MiravelMasterplan";
import MiravelModeSwitch from "@/components/miravel/MiravelModeSwitch";
import MiravelModelHomePanorama from "@/components/miravel/MiravelModelHomePanorama";
import MiravelSideRail from "@/components/miravel/MiravelSideRail";
import MiravelStations from "@/components/miravel/MiravelStations";
import MiravelTopBar from "@/components/miravel/MiravelTopBar";
import { useMiravelAudio } from "@/context/MiravelAudioContext";
import { useMiravelInventory } from "@/context/MiravelInventoryContext";
import {
  MIRAVEL_CATEGORY_LABELS,
  MIRAVEL_SCENES,
  MIRAVEL_ZONE_LABELS,
} from "@/data/miravel";
import { MIRAVEL_STATUS_LABELS } from "@/lib/miravel";
import type {
  MiravelJarvisFilter,
  MiravelLot,
  MiravelMode,
  MiravelSort,
  MiravelStatusFilter,
  MiravelView,
  MiravelZoneFilter,
} from "@/types/miravel.types";

const VIEW_PARAMS: Record<MiravelView, string> = {
  masterplan: "masterplan",
  lotes: "lotes",
  recorrido: "recorrido",
  estaciones: "estaciones",
  amenidades: "amenidades",
  ubicacion: "ubicacion",
  "casa-muestra-panoramica": "casa-muestra-panoramica",
};

const VIEW_FROM_PARAM: Record<string, MiravelView> = {
  masterplan: "masterplan",
  plano: "masterplan",
  mapa: "masterplan",
  lotes: "lotes",
  lots: "lotes",
  inventario: "lotes",
  recorrido: "recorrido",
  tour: "recorrido",
  "360": "recorrido",
  estaciones: "estaciones",
  stations: "estaciones",
  amenidades: "amenidades",
  amenities: "amenidades",
  ubicacion: "ubicacion",
  location: "ubicacion",
  "casa-muestra-panoramica": "casa-muestra-panoramica",
  "casa-muestra": "casa-muestra-panoramica",
};

function normalizeScene(value: string): string | null {
  const raw = value.trim().toLocaleLowerCase("es");
  if (!raw) return null;
  const byId = MIRAVEL_SCENES.find((scene) => scene.id === raw);
  if (byId) return byId.id;
  const numeric = Number(raw);
  if (Number.isInteger(numeric) && numeric >= 1 && numeric <= MIRAVEL_SCENES.length) {
    return MIRAVEL_SCENES[numeric - 1]?.id ?? null;
  }
  const byName = MIRAVEL_SCENES.find((scene) => {
    const name = scene.name.toLocaleLowerCase("es");
    const shortName = scene.shortName.toLocaleLowerCase("es");
    return name.includes(raw) || shortName.includes(raw) || raw.includes(shortName);
  });
  return byName?.id ?? null;
}

function normalizeLotId(value: string): string {
  const raw = value.trim().toUpperCase().replace(/\s+/g, "");
  if (/^\d+$/.test(raw)) return `L-${raw.padStart(2, "0")}`;
  const match = raw.match(/^L-?(\d+)$/);
  if (match) return `L-${match[1].padStart(2, "0")}`;
  return raw;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function asString(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function statusFromArg(value: unknown): MiravelStatusFilter {
  const label = (asString(value) ?? "").toLocaleLowerCase("es");
  if (label.includes("dispon")) return "disponible";
  if (label.includes("apart")) return "apartado";
  if (label.includes("vend")) return "vendido";
  return "all";
}

function zoneFromArg(value: unknown): MiravelZoneFilter {
  const label = (asString(value) ?? "").toLocaleLowerCase("es");
  if (label.includes("ribera") || label.includes("lago")) return "ribera";
  if (label.includes("amenidad")) return "amenidades";
  if (label.includes("interior")) return "interior";
  return "all";
}

const PanoramaViewer = dynamic(
  () =>
    import("@/components/miravel/MiravelTour").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="mv-view flex items-center justify-center bg-[#2B0D15]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#D9B777]" />
          <p className="mv-eyebrow text-[0.52rem] text-[#F4EEDF]/45">
            Preparando recorrido virtual
          </p>
        </div>
      </div>
    ),
  },
);

function MiravelUlteaBadge() {
  return (
    <div
      className="pointer-events-none fixed bottom-2 right-4 z-30 hidden select-none items-center gap-2.5 rounded-full border border-[#D9B777]/24 bg-[#2B0D15]/58 px-3.5 py-1.5 text-[#F4EEDF] shadow-[0_10px_30px_rgba(20,5,10,0.28)] backdrop-blur-md md:flex md:right-5"
      aria-label="viw, una tecnología diseñada por ULTEA. Concepto imaginado por ULTEA"
    >
      {/* viw lockup: same mark + Poppins wordmark as MadreceibaSeal */}
      <span className="flex items-center gap-1.5">
        <svg
          viewBox="0 0 26 26"
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <path
            d="M4 8.5 8.4 20 12 10.7 15.6 20 20 8.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="22.4" cy="7.3" r="1.7" fill="#D9B777" />
        </svg>
        <span
          className="text-[17px] font-semibold leading-none tracking-[-0.06em] text-[#F4EEDF]/95"
          style={{ fontFamily: "var(--font-poppins), ui-sans-serif, sans-serif" }}
        >
          viw
        </span>
      </span>

      <span aria-hidden="true" className="h-5 w-px bg-[#F4EEDF]/24" />

      <span className="text-[5.5px] font-medium uppercase leading-[1.7] tracking-[0.16em] text-[#F4EEDF]/58">
        Una tecnología diseñada por
        <br />
        Concepto imaginado por
      </span>

      {/* ULTEA wordmark supplied by Rulo (public/brand/ultea-wordmark.svg) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/ultea-wordmark.svg"
        alt="ULTEA"
        className="h-[13px] w-auto shrink-0"
      />
    </div>
  );
}

export default function MiravelPage() {
  const { lots } = useMiravelInventory();

  const [showLobby, setShowLobby] = useState(true);
  const [view, setView] = useState<MiravelView>("masterplan");
  const [statusFilter, setStatusFilter] = useState<MiravelStatusFilter>("all");
  const [zoneFilter, setZoneFilter] = useState<MiravelZoneFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<MiravelSort>("recomendado");
  const [jarvisFilter, setJarvisFilter] = useState<MiravelJarvisFilter | null>(
    null,
  );
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [mode, setMode] = useState<MiravelMode>("client");
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);
  const [activeSceneId, setActiveSceneId] = useState(
    MIRAVEL_SCENES[0]?.id ?? "arcos-del-asombro",
  );
  const didReadDeepLink = useRef(false);

  const selectedLot = useMemo(
    () => lots.find((lot) => lot.id === selectedLotId) ?? null,
    [lots, selectedLotId],
  );

  const availableLots = useMemo(
    () => lots.filter((lot) => lot.status === "disponible"),
    [lots],
  );

  const priceFrom = useMemo(() => {
    const prices = availableLots
      .map((lot) => lot.listPrice)
      .filter((price): price is number => typeof price === "number");
    return prices.length ? Math.min(...prices) : 0;
  }, [availableLots]);

  const experienceLoad = useMiravelExperienceLoad(showLobby);

  const syncUrl = useCallback(
    (nextView: MiravelView, lotId?: string | null) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (nextView === "masterplan") {
        url.searchParams.delete("vista");
      } else {
        url.searchParams.set("vista", VIEW_PARAMS[nextView]);
      }
      if (lotId) {
        url.searchParams.set("lote", lotId);
      } else {
        url.searchParams.delete("lote");
      }
      const search = url.searchParams.toString();
      window.history.replaceState(
        null,
        "",
        `${url.pathname}${search ? `?${search}` : ""}`,
      );
    },
    [],
  );

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (didReadDeepLink.current || typeof window === "undefined") return;
    didReadDeepLink.current = true;

    const params = new URLSearchParams(window.location.search);
    const viewParam = (params.get("vista") ?? "").toLowerCase();
    const mappedView = VIEW_FROM_PARAM[viewParam];
    const lotParam = params.get("lote");
    const linkedLot = lotParam
      ? lots.find(
          (lot) =>
            lot.id.toLowerCase() === normalizeLotId(lotParam).toLowerCase(),
        ) ?? null
      : null;
    const sceneParam = params.get("escena");
    const linkedScene = sceneParam ? normalizeScene(sceneParam) : null;

    if (linkedScene) setActiveSceneId(linkedScene);

    if (mappedView) {
      setView(mappedView);
      setShowLobby(false);
    }

    if (linkedLot) {
      setSelectedLotId(linkedLot.id);
      setShowLobby(false);
    }
  }, [lots]);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(
        MIRAVEL_DISCLAIMER_STORAGE_KEY,
      );
      if (!seen) {
        setDisclaimerOpen(true);
      }
    } catch {
      setDisclaimerOpen(true);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleCloseDisclaimer = useCallback(() => {
    // Music unlocks on first genuine interaction (see MiravelAudioContext);
    // closing this modal must not start it.
    setDisclaimerOpen(false);
    try {
      window.localStorage.setItem(MIRAVEL_DISCLAIMER_STORAGE_KEY, "1");
    } catch {
      // localStorage can be unavailable.
    }
  }, []);

  const handleOpenDisclaimer = useCallback(() => {
    setDisclaimerOpen(true);
  }, []);

  const handleNavigateView = useCallback(
    (nextView: MiravelView) => {
      setShowLobby(false);
      setView(nextView);
      setSelectedLotId(null);
      setAdminOpen(false);
      syncUrl(nextView, null);
    },
    [syncUrl],
  );

  const handleOpenLot = useCallback(
    (lot: MiravelLot) => {
      setShowLobby(false);
      setSelectedLotId(lot.id);
      syncUrl(view, lot.id);
    },
    [syncUrl, view],
  );

  const handleCloseLot = useCallback(() => {
    setSelectedLotId(null);
    syncUrl(view, null);
  }, [syncUrl, view]);

  const handleOpenLobby = useCallback(() => {
    setShowLobby(true);
    setSelectedLotId(null);
    setAdminOpen(false);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const handleEnterShowroom = useCallback(() => {
    setShowLobby(false);
    setView("masterplan");
    setSelectedLotId(null);
    syncUrl("masterplan", null);
  }, [syncUrl]);

  const handleStartTour = useCallback(() => {
    setShowLobby(false);
    setView("recorrido");
    setSelectedLotId(null);
    syncUrl("recorrido", null);
  }, [syncUrl]);

  const handleExploreLots = useCallback(() => {
    setShowLobby(false);
    setView("lotes");
    setSelectedLotId(null);
    setAdminOpen(false);
    syncUrl("lotes", null);
  }, [syncUrl]);

  const handleOpenModelHomePanorama = useCallback(() => {
    setShowLobby(false);
    setView("casa-muestra-panoramica");
    setSelectedLotId(null);
    setAdminOpen(false);
    syncUrl("casa-muestra-panoramica", null);
  }, [syncUrl]);

  const handleOpenScene = useCallback(
    (sceneId: string) => {
      setActiveSceneId(sceneId);
      setShowLobby(false);
      setView("recorrido");
      setSelectedLotId(null);
      syncUrl("recorrido", null);
    },
    [syncUrl],
  );

  const compactInventory = useCallback(
    (inventory: unknown[]) =>
      (inventory as MiravelLot[]).map((lot) => ({
        id: lot.id,
        numero: lot.number,
        calle: lot.street,
        superficieM2: lot.areaM2,
        estatus: MIRAVEL_STATUS_LABELS[lot.status],
        zona: MIRAVEL_ZONE_LABELS[lot.zone],
        categoria: MIRAVEL_CATEGORY_LABELS[lot.category],
        frenteAlLago: lot.lakefront,
        juntoAAmenidades: lot.amenityAdjacent,
        precioMXN: lot.listPrice,
        precioPorM2: Math.round(lot.pricePerM2),
      })),
    [],
  );

  const handleJarvisAction = useCallback(
    (name: string, args: Record<string, unknown>) => {
      setShowLobby(false);
      setAdminOpen(false);

      if (name === "filtrarLotes") {
        setStatusFilter(statusFromArg(args.estatus));
        setZoneFilter(zoneFromArg(args.zona));
        setQuery("");
        const nextFilter: MiravelJarvisFilter = {};
        const priceMax = asNumber(args.precioMax);
        const areaMin = asNumber(args.superficieMin);
        if (priceMax !== undefined) nextFilter.priceMax = priceMax;
        if (areaMin !== undefined) nextFilter.areaMin = areaMin;
        if (typeof args.frenteAlLago === "boolean") {
          nextFilter.lakefront = args.frenteAlLago;
        }
        if (typeof args.juntoAAmenidades === "boolean") {
          nextFilter.amenityAdjacent = args.juntoAAmenidades;
        }
        setJarvisFilter(
          Object.keys(nextFilter).length > 0 ? nextFilter : null,
        );
        setSelectedLotId(null);
        setView("lotes");
        syncUrl("lotes", null);
        return;
      }

      if (name === "seleccionarLote") {
        const raw =
          asString(args.loteId) ??
          asString(args.id) ??
          asString(args.lote) ??
          "";
        const match = lots.find(
          (lot) => lot.id.toUpperCase() === normalizeLotId(raw),
        );
        if (match) {
          setSelectedLotId(match.id);
          syncUrl(view, match.id);
        } else {
          setView("lotes");
          setSelectedLotId(null);
          syncUrl("lotes", null);
        }
        return;
      }

      if (name === "abrirRecorrido") {
        const scene = asString(args.escena);
        const sceneId = scene ? normalizeScene(scene) : null;
        if (sceneId) setActiveSceneId(sceneId);
        setSelectedLotId(null);
        setView("recorrido");
        syncUrl("recorrido", null);
        return;
      }

      if (name === "abrirEstaciones") {
        setSelectedLotId(null);
        setView("estaciones");
        syncUrl("estaciones", null);
        return;
      }

      if (name === "verAmenidades") {
        setSelectedLotId(null);
        setView("amenidades");
        syncUrl("amenidades", null);
        return;
      }

      if (name === "verUbicacion") {
        setSelectedLotId(null);
        setView("ubicacion");
        syncUrl("ubicacion", null);
        return;
      }

      if (name === "verMasterplan") {
        setSelectedLotId(null);
        setView("masterplan");
        syncUrl("masterplan", null);
        return;
      }

      if (name === "verLotes") {
        setSelectedLotId(null);
        setView("lotes");
        syncUrl("lotes", null);
        return;
      }

      if (name === "reiniciarVista" || name === "reiniciar") {
        setStatusFilter("all");
        setZoneFilter("all");
        setQuery("");
        setJarvisFilter(null);
        setSelectedLotId(null);
        setActiveSceneId(MIRAVEL_SCENES[0]?.id ?? "arcos-del-asombro");
        setView("masterplan");
        syncUrl("masterplan", null);
      }
    },
    [lots, syncUrl, view],
  );

  const jarvisProps = {
    inventoryContext: lots,
    onExecuteAction: handleJarvisAction,
    endpoint: "/api/miravel-jarvis",
    assistantLabel: "Asistente Miravel",
    compactInventory,
    pronunciations: {
      Miravel: "Mi-ra-vel",
      "m²": "metros cuadrados",
      "L-": "lote ",
    },
    theme: {
      accent: "#D9B777",
      surface: "rgba(43, 13, 21, 0.9)",
      border: "rgba(217, 183, 119, 0.42)",
      text: "#F4EEDF",
      muted: "rgba(244, 238, 223, 0.42)",
    },
  };

  const sharedOverlays = (
    <>
      <MiravelAdmin open={adminOpen && mode === "admin"} onClose={() => setAdminOpen(false)} />
      <MiravelDisclaimerModal
        open={disclaimerOpen}
        onClose={handleCloseDisclaimer}
      />
    </>
  );

  if (showLobby) {
    return (
      <div className="relative min-h-dvh bg-[#3F101B] text-[#F4EEDF]">
        <MiravelHero
          onStartTour={handleStartTour}
          onEnter={handleEnterShowroom}
          onExploreLots={handleExploreLots}
          onOpenDisclaimer={handleOpenDisclaimer}
        />
        <MiravelUlteaBadge />
        {!disclaimerOpen ? (
          <MiravelExperienceLoader
            progress={experienceLoad.progress}
            ready={experienceLoad.ready}
            visible={experienceLoad.visible}
          />
        ) : null}
        {sharedOverlays}
      </div>
    );
  }

  if (view === "casa-muestra-panoramica") {
    return (
      <div className="relative h-dvh w-full overflow-hidden bg-[#2B0D15] text-[#F4EEDF]">
        <MiravelModelHomePanorama
          onBackToMasterplan={() => handleNavigateView("masterplan")}
        />
        {sharedOverlays}
      </div>
    );
  }

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#3F101B] text-[#F4EEDF]">
      <MiravelTopBar
        view={view}
        availableCount={availableLots.length}
        priceFrom={priceFrom}
        onNavigate={handleNavigateView}
        onOpenLobby={handleOpenLobby}
        onOpenAdmin={mode === "admin" ? () => setAdminOpen(true) : undefined}
        onOpenDisclaimer={handleOpenDisclaimer}
        mobileAssistant={
          <JarvisVoiceAssistant {...jarvisProps} variant="inline" />
        }
      />

      <MiravelSideRail
        activeView={view}
        onChange={handleNavigateView}
        onOpenLobby={handleOpenLobby}
        onOpenAdmin={mode === "admin" ? () => setAdminOpen(true) : undefined}
      />

      <main className="relative h-dvh w-full overflow-hidden">
        <div key={view} className="mv-animate-fade absolute inset-0">
          {view === "masterplan" ? (
            <MiravelMasterplan
              lots={lots}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              zoneFilter={zoneFilter}
              onZoneFilterChange={setZoneFilter}
              selectedLotId={selectedLotId}
              onSelectLot={handleOpenLot}
              onExploreLots={handleExploreLots}
              onOpenAdmin={mode === "admin" ? () => setAdminOpen(true) : undefined}
              onOpenModelHomePanorama={handleOpenModelHomePanorama}
              mode={mode}
            />
          ) : null}

          {view === "lotes" ? (
            <MiravelLotsExplorer
              lots={lots}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              zoneFilter={zoneFilter}
              onZoneFilterChange={setZoneFilter}
              query={query}
              onQueryChange={setQuery}
              sort={sort}
              onSortChange={setSort}
              jarvisFilter={jarvisFilter}
              onClearJarvisFilter={() => setJarvisFilter(null)}
              onOpenLot={handleOpenLot}
              onOpenMasterplan={() => handleNavigateView("masterplan")}
              onOpenAdmin={mode === "admin" ? () => setAdminOpen(true) : undefined}
              mode={mode}
            />
          ) : null}

          {view === "recorrido" ? (
            <PanoramaViewer
              activeSceneId={activeSceneId}
              onSceneChange={setActiveSceneId}
            />
          ) : null}

          {view === "estaciones" ? (
            <MiravelStations onOpenScene={handleOpenScene} />
          ) : null}

          {view === "amenidades" ? <MiravelAmenities /> : null}

          {view === "ubicacion" ? (
            <MiravelLocation onNavigate={handleNavigateView} />
          ) : null}
        </div>
      </main>

      {view !== "ubicacion" ? <MiravelUlteaBadge /> : null}

      <MiravelLotDrawer
        lot={selectedLot}
        onClose={handleCloseLot}
        onOpenModelHomePanorama={handleOpenModelHomePanorama}
        mode={mode}
      />

      {sharedOverlays}

      <MiravelModeSwitch mode={mode} onChange={(next) => { setMode(next); if (next !== "admin") setAdminOpen(false); }} />

      <JarvisVoiceAssistant
        {...jarvisProps}
        className="hidden md:flex md:bottom-6 md:left-6 md:translate-x-0"
      />
    </div>
  );
}
