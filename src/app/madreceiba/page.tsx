"use client";

import dynamic from "next/dynamic";
import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JarvisVoiceAssistant from "@/components/JarvisVoiceAssistant";
import DreamLotExperience from "@/components/madreceiba/DreamLotExperience";
import LotDetailDrawer from "@/components/madreceiba/LotDetailDrawer";
import MadreceibaAdmin from "@/components/madreceiba/MadreceibaAdmin";
import MadreceibaAmenities from "@/components/madreceiba/MadreceibaAmenities";
import MadreceibaDisclaimerModal, {
  MADRECEIBA_DISCLAIMER_STORAGE_KEY,
} from "@/components/madreceiba/MadreceibaDisclaimerModal";
import MadreceibaLobby from "@/components/madreceiba/MadreceibaLobby";
import MadreceibaLocation from "@/components/madreceiba/MadreceibaLocation";
import MadreceibaLotsExplorer, {
  type JarvisLotFilter,
} from "@/components/madreceiba/MadreceibaLotsExplorer";
import MadreceibaMasterplan from "@/components/madreceiba/MadreceibaMasterplan";
import MadreceibaNav from "@/components/madreceiba/MadreceibaNav";
import MadreceibaTopBar from "@/components/madreceiba/MadreceibaTopBar";
import { useMadreceibaInventory } from "@/context/MadreceibaInventoryContext";
import {
  MADRECEIBA_FEATURED_LOT,
  MADRECEIBA_PROJECT,
} from "@/data/madreceiba";
import {
  LAND_STATUS_LABELS,
  MADRECEIBA_MODE_STORAGE_KEY,
} from "@/lib/madreceiba";
import type {
  LandCluster,
  LandLot,
  LandStatus,
  LandView,
  MadreceibaMode,
} from "@/types/madreceiba.types";

const Panorama360VR = dynamic(
  () => import("@/components/viewer/Panorama360VR"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0b1410]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#D33E00]" />
          <p className="mrd-mono text-[7px] text-[#F1E8DD]/40">
            Preparando recorrido 360°
          </p>
        </div>
      </div>
    ),
  },
);

type StatusFilter = LandStatus | "all";

const VIEW_PARAMS: Record<LandView, string> = {
  masterplan: "masterplan",
  lots: "lotes",
  amenities: "amenidades",
  tour: "recorrido",
  location: "ubicacion",
};

const VIEW_FROM_PARAM: Record<string, LandView> = {
  masterplan: "masterplan",
  mapa: "masterplan",
  lotes: "lots",
  lots: "lots",
  amenidades: "amenities",
  amenities: "amenities",
  recorrido: "tour",
  tour: "tour",
  "360": "tour",
  ubicacion: "location",
  location: "location",
};

function compactLotInventory(inventory: unknown[], includePrices: boolean) {
  return (inventory as LandLot[]).map((lot) => ({
    codigo: lot.code,
    cluster: lot.cluster,
    estatus: LAND_STATUS_LABELS[lot.status],
    superficieM2: lot.areaM2,
    precioMXN: includePrices ? lot.listPrice : null,
    esquina: lot.corner,
  }));
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function asString(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function statusFromArg(value: unknown): StatusFilter {
  const label = asString(value)?.toLowerCase() ?? "";
  if (label.includes("dispon")) return "available";
  if (label.includes("apart")) return "reserved";
  if (label.includes("vend")) return "sold";
  return "available";
}

export default function MadreceibaPage() {
  const { lots } = useMadreceibaInventory();

  const [showLobby, setShowLobby] = useState(true);
  const [mode, setMode] = useState<MadreceibaMode>("advisor");
  const [view, setView] = useState<LandView>("masterplan");
  const [activeCluster, setActiveCluster] = useState<LandCluster | "all">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("available");
  const [query, setQuery] = useState("");
  const [jarvisFilter, setJarvisFilter] = useState<JarvisLotFilter | null>(
    null,
  );
  const [selectedLotCode, setSelectedLotCode] = useState<string | null>(null);
  const [dreamOpen, setDreamOpen] = useState(false);
  const [dreamLotCode, setDreamLotCode] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);
  const [activeSceneId, setActiveSceneId] = useState(
    MADRECEIBA_PROJECT.scenes[0]?.id ?? "pano-general",
  );
  const didReadDeepLink = useRef(false);

  const selectedLot = useMemo(
    () => lots.find((lot) => lot.code === selectedLotCode) ?? null,
    [lots, selectedLotCode],
  );
  const dreamLot = useMemo(
    () => lots.find((lot) => lot.code === dreamLotCode) ?? null,
    [dreamLotCode, lots],
  );
  const availableLots = useMemo(
    () => lots.filter((lot) => lot.status === "available"),
    [lots],
  );
  const priceFrom = useMemo(() => {
    const prices = availableLots
      .map((lot) => lot.listPrice)
      .filter((price): price is number => typeof price === "number");
    return prices.length ? Math.min(...prices) : MADRECEIBA_PROJECT.priceFromMxn;
  }, [availableLots]);

  const syncUrl = useCallback(
    (nextView: LandView, lotCode?: string | null) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (nextView === "masterplan") {
        url.searchParams.delete("vista");
      } else {
        url.searchParams.set("vista", VIEW_PARAMS[nextView]);
      }
      if (lotCode) {
        url.searchParams.set("lote", lotCode);
      } else {
        url.searchParams.delete("lote");
      }
      const search = url.searchParams.toString();
      window.history.replaceState(
        null,
        "",
        `${url.pathname}${search ? `?${search}` : ""}${url.hash}`,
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
    const lotCode = params.get("lote");
    const linkedLot = lotCode
      ? lots.find(
          (lot) => lot.code.toLowerCase() === lotCode.toLowerCase(),
        ) ?? null
      : null;
    const sceneParam = (params.get("escena") ?? "").toLowerCase();

    if (mappedView) {
      setView(mappedView);
      setShowLobby(false);
      if (mappedView === "tour") {
        setActiveSceneId(
          sceneParam.includes("casa") ? "pano-casa" : "pano-general",
        );
      }
    }

    if (linkedLot) {
      setSelectedLotCode(linkedLot.code);
      setShowLobby(false);
    }
  }, [lots]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(
        MADRECEIBA_MODE_STORAGE_KEY,
      );
      if (stored === "advisor" || stored === "client") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMode(stored);
      }
    } catch {
      // sessionStorage can be unavailable.
    }
  }, []);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(
        MADRECEIBA_DISCLAIMER_STORAGE_KEY,
      );
      if (!seen) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDisclaimerOpen(true);
      }
    } catch {
      // localStorage can be unavailable.
    }
  }, []);

  const handleCloseDisclaimer = useCallback(() => {
    setDisclaimerOpen(false);
    try {
      window.localStorage.setItem(MADRECEIBA_DISCLAIMER_STORAGE_KEY, "1");
    } catch {
      // localStorage can be unavailable.
    }
  }, []);

  const handleModeChange = useCallback((nextMode: MadreceibaMode) => {
    setMode(nextMode);
    if (nextMode === "client") setAdminOpen(false);
    try {
      window.sessionStorage.setItem(MADRECEIBA_MODE_STORAGE_KEY, nextMode);
    } catch {
      // sessionStorage can be unavailable.
    }
  }, []);

  const compactInventoryForMode = useCallback(
    (inventory: unknown[]) =>
      compactLotInventory(inventory, mode === "advisor"),
    [mode],
  );

  const handleNavigateView = useCallback(
    (nextView: LandView) => {
      setShowLobby(false);
      setView(nextView);
      setSelectedLotCode(null);
      setAdminOpen(false);
      if (nextView === "tour") {
        setActiveSceneId("pano-general");
      }
      syncUrl(nextView, null);
    },
    [syncUrl],
  );

  const handleOpenLot = useCallback(
    (lot: LandLot) => {
      setShowLobby(false);
      setSelectedLotCode(lot.code);
      syncUrl(view, lot.code);
    },
    [syncUrl, view],
  );

  const handleCloseLot = useCallback(() => {
    setSelectedLotCode(null);
    syncUrl(view, null);
  }, [syncUrl, view]);

  const handleOpenDream = useCallback(
    (lot?: LandLot | null) => {
      setDreamLotCode(
        lot?.code ?? MADRECEIBA_FEATURED_LOT?.code ?? null,
      );
      setDreamOpen(true);
      setAdminOpen(false);
    },
    [],
  );

  const handleCloseDream = useCallback(() => {
    setDreamOpen(false);
  }, []);

  const handleOpenLobby = useCallback(() => {
    setShowLobby(true);
    setSelectedLotCode(null);
    setAdminOpen(false);
    setDreamOpen(false);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const handleEnterShowroom = useCallback(() => {
    setShowLobby(false);
    setView("masterplan");
    syncUrl("masterplan", null);
  }, [syncUrl]);

  const handleExploreLots = useCallback(() => {
    setShowLobby(false);
    setView("lots");
    setStatusFilter("available");
    setJarvisFilter(null);
    syncUrl("lots", null);
  }, [syncUrl]);

  const handleJarvisAction = useCallback(
    (name: string, args: Record<string, unknown>) => {
      setShowLobby(false);
      setDreamOpen(false);
      setAdminOpen(false);

      if (name === "filtrarLotes" || name === "filtrarUnidades") {
        const clusterValue = asNumber(args.cluster);
        setActiveCluster(
          clusterValue === 1 || clusterValue === 2 || clusterValue === 3
            ? (clusterValue as LandCluster)
            : "all",
        );
        setStatusFilter(statusFromArg(args.estatus));
        setQuery("");
        const nextFilter: JarvisLotFilter = {};
        const priceMax = asNumber(args.precioMax);
        const areaMin = asNumber(args.superficieMin);
        const corner =
          typeof args.esquina === "boolean" ? args.esquina : undefined;
        if (priceMax !== undefined) nextFilter.priceMax = priceMax;
        if (areaMin !== undefined) nextFilter.areaMin = areaMin;
        if (corner !== undefined) nextFilter.corner = corner;
        setJarvisFilter(
          Object.keys(nextFilter).length > 0 ? nextFilter : null,
        );
        setSelectedLotCode(null);
        setView("lots");
        syncUrl("lots", null);
        return;
      }

      if (name === "seleccionarLote" || name === "seleccionarUnidad") {
        const code = asString(args.loteId) ?? asString(args.unidadId);
        const match = code
          ? lots.find(
              (lot) => lot.code.toLowerCase() === code.toLowerCase(),
            )
          : null;
        if (match) {
          handleOpenLot(match);
        } else {
          setView("lots");
          setSelectedLotCode(null);
          syncUrl("lots", null);
        }
        return;
      }

      if (
        name === "abrirExperienciaLote" ||
        name === "abrirExperiencia" ||
        name === "abrirCasaMuestra"
      ) {
        const code = asString(args.loteId);
        const match = code
          ? lots.find(
              (lot) => lot.code.toLowerCase() === code.toLowerCase(),
            )
          : MADRECEIBA_FEATURED_LOT;
        handleOpenDream(match ?? MADRECEIBA_FEATURED_LOT);
        return;
      }

      if (name === "abrirTour360" || name === "abrirTour") {
        const scene = (asString(args.escena) ?? "").toLowerCase();
        setView("tour");
        setActiveSceneId(
          scene.includes("casa") ? "pano-casa" : "pano-general",
        );
        setSelectedLotCode(null);
        syncUrl("tour", null);
        return;
      }

      if (name === "verAmenidades") {
        handleNavigateView("amenities");
        return;
      }

      if (name === "verUbicacion") {
        handleNavigateView("location");
        return;
      }

      if (name === "verMasterplan") {
        handleNavigateView("masterplan");
        return;
      }

      if (name === "reiniciarVista" || name === "reiniciar") {
        setView("masterplan");
        setActiveCluster("all");
        setStatusFilter("available");
        setQuery("");
        setJarvisFilter(null);
        setSelectedLotCode(null);
        setActiveSceneId("pano-general");
        syncUrl("masterplan", null);
      }
    },
    [
      handleNavigateView,
      handleOpenDream,
      handleOpenLot,
      lots,
      syncUrl,
    ],
  );

  const sharedOverlays = (
    <>
      {dreamOpen ? (
        <DreamLotExperience
          open={dreamOpen}
          lot={dreamLot}
          mode={mode}
          onClose={handleCloseDream}
          onBackToMasterplan={() => {
            setDreamOpen(false);
            handleNavigateView("masterplan");
          }}
          onOpenLot={(lot) => {
            setDreamOpen(false);
            handleOpenLot(lot);
          }}
        />
      ) : null}
      {mode === "advisor" ? (
        <MadreceibaAdmin
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
        />
      ) : null}
      <MadreceibaDisclaimerModal
        open={disclaimerOpen}
        onClose={handleCloseDisclaimer}
      />
    </>
  );

  const jarvisProps = {
    inventoryContext: lots,
    onExecuteAction: handleJarvisAction,
    endpoint: "/api/madreceiba-jarvis",
    assistantLabel: "Asistente Madreceiba",
    compactInventory: compactInventoryForMode,
    pronunciations: {
      Madreceiba: "Mad-re-sei-ba",
      "C1-79": "lote C uno setenta y nueve",
      MSI: "meses sin intereses",
      "m²": "metros cuadrados",
    },
    theme: {
      accent: "#E8734A",
      surface: "rgba(16, 27, 23, 0.86)",
      border: "rgba(232, 115, 74, 0.42)",
      text: "#F1E8DD",
      muted: "rgba(241, 232, 221, 0.36)",
    },
  };

  if (showLobby) {
    return (
      <>
        <MadreceibaLobby
          mode={mode}
          onModeChange={handleModeChange}
          onEnter={handleEnterShowroom}
          onExploreLots={handleExploreLots}
          onOpenDream={() => handleOpenDream()}
          onOpenDisclaimer={() => setDisclaimerOpen(true)}
        />
        {sharedOverlays}
      </>
    );
  }

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#101b17] text-[#F1E8DD]">
      <MadreceibaTopBar
        view={view}
        mode={mode}
        availableCount={availableLots.length}
        priceFrom={priceFrom}
        onModeChange={handleModeChange}
        onNavigate={handleNavigateView}
        onOpenLobby={handleOpenLobby}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenDisclaimer={() => setDisclaimerOpen(true)}
        mobileAssistant={
          <JarvisVoiceAssistant {...jarvisProps} variant="inline" />
        }
      />

      <MadreceibaNav
        activeView={view}
        mode={mode}
        onChange={handleNavigateView}
        onOpenLobby={handleOpenLobby}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main className="relative h-dvh w-full overflow-hidden">
        <div key={view} className="absolute inset-0 mrd-animate-fade">
          {view === "masterplan" ? (
            <MadreceibaMasterplan
              lots={lots}
              mode={mode}
              activeCluster={activeCluster}
              onClusterChange={setActiveCluster}
              onOpenLot={handleOpenLot}
              onOpenDream={() => handleOpenDream()}
              onExploreLots={handleExploreLots}
            />
          ) : null}

          {view === "lots" ? (
            <MadreceibaLotsExplorer
              lots={lots}
              mode={mode}
              activeCluster={activeCluster}
              onClusterChange={setActiveCluster}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              query={query}
              onQueryChange={setQuery}
              onOpenLot={handleOpenLot}
              onOpenDream={() => handleOpenDream()}
              onOpenMasterplan={() => handleNavigateView("masterplan")}
              onOpenAdmin={() => setAdminOpen(true)}
              jarvisFilter={jarvisFilter}
              onClearJarvisFilter={() => setJarvisFilter(null)}
            />
          ) : null}

          {view === "amenities" ? (
            <MadreceibaAmenities
              onOpenTour={() => handleNavigateView("tour")}
            />
          ) : null}

          {view === "tour" ? (
            <Panorama360VR
              scenes={MADRECEIBA_PROJECT.scenes}
              activeSceneId={activeSceneId}
              onSceneChange={setActiveSceneId}
              projectName="Madreceiba"
              accent="#E8734A"
              eyebrow="Etapa 1 · Recorrido inmersivo"
              heading="360°"
            />
          ) : null}

          {view === "location" ? (
            <MadreceibaLocation
              onOpenMasterplan={() => handleNavigateView("masterplan")}
            />
          ) : null}
        </div>
      </main>

      <LotDetailDrawer
        lot={selectedLot}
        mode={mode}
        onClose={handleCloseLot}
        onOpenDream={(lot) => handleOpenDream(lot)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      {sharedOverlays}

      <JarvisVoiceAssistant
        {...jarvisProps}
        className="hidden md:flex"
      />
    </div>
  );
}
