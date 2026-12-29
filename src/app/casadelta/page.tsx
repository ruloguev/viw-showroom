"use client";

import dynamic from "next/dynamic";
import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import CasaDeltaAerial from "@/components/casadelta/CasaDeltaAerial";
import CasaDeltaContact from "@/components/casadelta/CasaDeltaContact";
import CasaDeltaCover from "@/components/casadelta/CasaDeltaCover";
import CasaDeltaGallery from "@/components/casadelta/CasaDeltaGallery";
import CasaDeltaLocation from "@/components/casadelta/CasaDeltaLocation";
import CasaDeltaInfoModal from "@/components/casadelta/CasaDeltaInfoModal";
import CasaDeltaLobby from "@/components/casadelta/CasaDeltaLobby";
import CasaDeltaPlans from "@/components/casadelta/CasaDeltaPlans";
import CasaDeltaSideRail from "@/components/casadelta/CasaDeltaSideRail";
import CasaDeltaTopBar from "@/components/casadelta/CasaDeltaTopBar";
import CasaDeltaUlteaBadge from "@/components/casadelta/CasaDeltaUlteaBadge";
import { CASADELTA_SCENES } from "@/data/casadelta";
import type { CasaDeltaStage, CasaDeltaView } from "@/types/casadelta.types";

const INFO_STORAGE_KEY = "casadelta:info:v1";

const VIEW_PARAMS: Record<CasaDeltaView, string> = {
  galeria: "galeria",
  recorrido: "recorrido",
  planos: "planos",
  aereo: "aereo",
  ubicacion: "ubicacion",
  contacto: "contacto",
};

const VIEW_FROM_PARAM: Record<string, CasaDeltaView> = {
  galeria: "galeria",
  gallery: "galeria",
  renders: "galeria",
  fotos: "galeria",
  recorrido: "recorrido",
  tour: "recorrido",
  "360": "recorrido",
  virtual: "recorrido",
  planos: "planos",
  plano: "planos",
  plantas: "planos",
  aereo: "aereo",
  aerial: "aereo",
  aerea: "aereo",
  "vista-aerea": "aereo",
  contacto: "contacto",
  contact: "contacto",
  informes: "contacto",
};

const LOBBY_PARAMS = new Set([
  "fachada",
  "inicio",
  "lobby",
  "recepcion",
  "reception",
]);

const COVER_PARAMS = new Set(["portada", "cover"]);

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

function normalizeScene(value: string): string | null {
  const raw = fold(value.trim());
  if (!raw) return null;

  const byId = CASADELTA_SCENES.find((scene) => fold(scene.id) === raw);
  if (byId) return byId.id;

  const numeric = Number(raw);
  if (
    Number.isInteger(numeric) &&
    numeric >= 1 &&
    numeric <= CASADELTA_SCENES.length
  ) {
    return CASADELTA_SCENES[numeric - 1]?.id ?? null;
  }

  const byName = CASADELTA_SCENES.find((scene) => {
    const haystack = fold(`${scene.id} ${scene.name} ${scene.shortName}`);
    const shortName = fold(scene.shortName);
    return (
      haystack.includes(raw) || raw.includes(shortName) || shortName.includes(raw)
    );
  });
  return byName?.id ?? null;
}

const TourViewer = dynamic(
  () =>
    import("@/components/casadelta/CasaDeltaTour").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center bg-[#171815]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle
            className="h-5 w-5 animate-spin text-[#E3A857]"
            aria-hidden="true"
          />
          <p className="cd-eyebrow text-[0.54rem] text-[#F2ECE3]/50">
            Preparando recorrido 360°
          </p>
        </div>
      </div>
    ),
  },
);

type UrlTarget = CasaDeltaView | "fachada" | null;

export default function CasaDeltaPage() {
  const [stage, setStage] = useState<CasaDeltaStage>("cover");
  const [view, setView] = useState<CasaDeltaView>("galeria");
  const [activeSceneId, setActiveSceneId] = useState(
    CASADELTA_SCENES[0]?.id ?? "fachada",
  );
  const [infoOpen, setInfoOpen] = useState(false);
  const didReadDeepLink = useRef(false);
  const didCheckInfo = useRef(false);

  const syncUrl = useCallback((target: UrlTarget, sceneId?: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (!target) {
      url.searchParams.delete("vista");
      url.searchParams.delete("escena");
    } else if (target === "fachada") {
      url.searchParams.set("vista", "fachada");
      url.searchParams.delete("escena");
    } else {
      url.searchParams.set("vista", VIEW_PARAMS[target]);
      if (target === "recorrido" && sceneId) {
        url.searchParams.set("escena", sceneId);
      } else {
        url.searchParams.delete("escena");
      }
    }
    const search = url.searchParams.toString();
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${search ? `?${search}` : ""}`,
    );
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (didReadDeepLink.current || typeof window === "undefined") return;
    didReadDeepLink.current = true;

    const params = new URLSearchParams(window.location.search);
    const viewParam = fold((params.get("vista") ?? "").trim());
    const mappedView = VIEW_FROM_PARAM[viewParam];
    const sceneParam = params.get("escena");
    const linkedScene = sceneParam ? normalizeScene(sceneParam) : null;

    if (linkedScene) setActiveSceneId(linkedScene);

    if (mappedView) {
      setView(mappedView);
      setStage("view");
    } else if (linkedScene) {
      setView("recorrido");
      setStage("view");
    } else if (LOBBY_PARAMS.has(viewParam)) {
      setStage("lobby");
    } else if (COVER_PARAMS.has(viewParam)) {
      setStage("cover");
    }
  }, []);

  useEffect(() => {
    if (didCheckInfo.current || typeof window === "undefined") return;
    didCheckInfo.current = true;

    try {
      if (!window.localStorage.getItem(INFO_STORAGE_KEY)) {
        setInfoOpen(true);
      }
    } catch {
      setInfoOpen(true);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  const handleCloseInfo = useCallback(() => {
    setInfoOpen(false);
    try {
      window.localStorage.setItem(INFO_STORAGE_KEY, "1");
    } catch {
      // localStorage can be unavailable.
    }
  }, []);

  /** Enter the facade lobby ("Inicio") from the cover or any module. */
  const handleOpenLobby = useCallback(() => {
    setStage("lobby");
    syncUrl("fachada");
  }, [syncUrl]);

  /** Step back to the main door (portada). */
  const handleOpenCover = useCallback(() => {
    setStage("cover");
    syncUrl(null);
  }, [syncUrl]);

  const handleNavigate = useCallback(
    (nextView: CasaDeltaView) => {
      setView(nextView);
      setStage("view");
      syncUrl(nextView, nextView === "recorrido" ? activeSceneId : undefined);
    },
    [activeSceneId, syncUrl],
  );

  const handleStartTour = useCallback(() => {
    setView("recorrido");
    setStage("view");
    syncUrl("recorrido", activeSceneId);
  }, [activeSceneId, syncUrl]);

  const handleExploreGallery = useCallback(() => {
    setView("galeria");
    setStage("view");
    syncUrl("galeria");
  }, [syncUrl]);

  const handleSceneChange = useCallback(
    (sceneId: string) => {
      setActiveSceneId(sceneId);
      syncUrl("recorrido", sceneId);
    },
    [syncUrl],
  );

  const infoModal = (
    <CasaDeltaInfoModal open={infoOpen} onClose={handleCloseInfo} />
  );

  if (stage === "cover") {
    return (
      <div className="relative min-h-dvh bg-[#12100E] text-[#F2ECE3]">
        <CasaDeltaCover
          onEnter={handleOpenLobby}
          onStartTour={handleStartTour}
          onOpenInfo={() => setInfoOpen(true)}
          paused={infoOpen}
        />
        <CasaDeltaUlteaBadge />
        {infoModal}
      </div>
    );
  }

  if (stage === "lobby") {
    return (
      <div className="relative min-h-dvh bg-[#1E1A17] text-[#F2ECE3]">
        <CasaDeltaLobby
          onStartTour={handleStartTour}
          onExploreGallery={handleExploreGallery}
          onNavigate={handleNavigate}
          onOpenCover={handleOpenCover}
          onOpenInfo={() => setInfoOpen(true)}
        />
        <CasaDeltaUlteaBadge />
        {infoModal}
      </div>
    );
  }

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#1E1A17] text-[#F2ECE3]">
      <CasaDeltaTopBar
        view={view}
        onNavigate={handleNavigate}
        onOpenLobby={handleOpenLobby}
        onOpenInfo={() => setInfoOpen(true)}
      />

      <CasaDeltaSideRail
        activeView={view}
        onChange={handleNavigate}
        onOpenLobby={handleOpenLobby}
      />

      <main className="relative h-dvh w-full overflow-hidden">
        <div key={view} className="cd-animate-fade absolute inset-0">
          {view === "galeria" ? <CasaDeltaGallery /> : null}

          {view === "recorrido" ? (
            <TourViewer
              activeSceneId={activeSceneId}
              onSceneChange={handleSceneChange}
            />
          ) : null}

          {view === "planos" ? <CasaDeltaPlans /> : null}

          {view === "aereo" ? (
            <CasaDeltaAerial
              onOpenTour={() => handleNavigate("recorrido")}
            />
          ) : null}

          {view === "ubicacion" ? <CasaDeltaLocation /> : null}
          {view === "contacto" ? (
            <CasaDeltaContact
              onOpenLobby={handleOpenLobby}
              onNavigate={handleNavigate}
            />
          ) : null}
        </div>
      </main>

      <CasaDeltaUlteaBadge />
      {infoModal}
    </div>
  );
}
