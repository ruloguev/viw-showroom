"use client";

import dynamic from "next/dynamic";
import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import CasaDeltaAerial from "@/components/casadelta/CasaDeltaAerial";
import CasaDeltaContact from "@/components/casadelta/CasaDeltaContact";
import CasaDeltaGallery from "@/components/casadelta/CasaDeltaGallery";
import CasaDeltaHero from "@/components/casadelta/CasaDeltaHero";
import CasaDeltaInfoModal from "@/components/casadelta/CasaDeltaInfoModal";
import CasaDeltaPlans from "@/components/casadelta/CasaDeltaPlans";
import CasaDeltaSideRail from "@/components/casadelta/CasaDeltaSideRail";
import CasaDeltaTopBar from "@/components/casadelta/CasaDeltaTopBar";
import { CASADELTA_SCENES } from "@/data/casadelta";
import type { CasaDeltaView } from "@/types/casadelta.types";

const INFO_STORAGE_KEY = "casadelta:info:v1";

const VIEW_PARAMS: Record<CasaDeltaView, string> = {
  galeria: "galeria",
  recorrido: "recorrido",
  planos: "planos",
  aereo: "aereo",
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

export default function CasaDeltaPage() {
  const [showLobby, setShowLobby] = useState(true);
  const [view, setView] = useState<CasaDeltaView>("galeria");
  const [activeSceneId, setActiveSceneId] = useState(
    CASADELTA_SCENES[0]?.id ?? "fachada",
  );
  const [infoOpen, setInfoOpen] = useState(false);
  const didReadDeepLink = useRef(false);
  const didCheckInfo = useRef(false);

  const syncUrl = useCallback(
    (nextView: CasaDeltaView | null, sceneId?: string) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (!nextView) {
        url.searchParams.delete("vista");
        url.searchParams.delete("escena");
      } else {
        url.searchParams.set("vista", VIEW_PARAMS[nextView]);
        if (nextView === "recorrido" && sceneId) {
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
    },
    [],
  );

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (didReadDeepLink.current || typeof window === "undefined") return;
    didReadDeepLink.current = true;

    const params = new URLSearchParams(window.location.search);
    const viewParam = (params.get("vista") ?? "").trim().toLowerCase();
    const mappedView = VIEW_FROM_PARAM[viewParam];
    const sceneParam = params.get("escena");
    const linkedScene = sceneParam ? normalizeScene(sceneParam) : null;

    if (linkedScene) setActiveSceneId(linkedScene);

    if (mappedView) {
      setView(mappedView);
      setShowLobby(false);
    } else if (linkedScene) {
      setView("recorrido");
      setShowLobby(false);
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

  const handleCloseInfo = useCallback(() => {
    setInfoOpen(false);
    try {
      window.localStorage.setItem(INFO_STORAGE_KEY, "1");
    } catch {
      // localStorage can be unavailable.
    }
  }, []);

  const handleNavigate = useCallback(
    (nextView: CasaDeltaView) => {
      setShowLobby(false);
      setView(nextView);
      syncUrl(nextView, nextView === "recorrido" ? activeSceneId : undefined);
    },
    [activeSceneId, syncUrl],
  );

  const handleOpenLobby = useCallback(() => {
    setShowLobby(true);
    syncUrl(null);
  }, [syncUrl]);

  const handleStartTour = useCallback(() => {
    setShowLobby(false);
    setView("recorrido");
    syncUrl("recorrido", activeSceneId);
  }, [activeSceneId, syncUrl]);

  const handleExploreGallery = useCallback(() => {
    setShowLobby(false);
    setView("galeria");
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

  if (showLobby) {
    return (
      <div className="relative min-h-dvh bg-[#1E1A17] text-[#F2ECE3]">
        <CasaDeltaHero
          onStartTour={handleStartTour}
          onExploreGallery={handleExploreGallery}
          onNavigate={handleNavigate}
          onOpenInfo={() => setInfoOpen(true)}
        />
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

          {view === "contacto" ? (
            <CasaDeltaContact
              onOpenLobby={handleOpenLobby}
              onNavigate={handleNavigate}
            />
          ) : null}
        </div>
      </main>

      {infoModal}
    </div>
  );
}
