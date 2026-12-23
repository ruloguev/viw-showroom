"use client";

import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";
import Panorama360VR from "@/components/viewer/Panorama360VR";
import { MIRAVEL_MODEL_HOME_LOT_ID, MIRAVEL_SCENES } from "@/data/miravel";
import type { Scene360 } from "@/types/viw.types";

interface MiravelModelHomePanoramaProps {
  onBackToMasterplan: () => void;
}

/**
 * Standalone model-home level, separate from the 15-stop tour: it reuses
 * the Casa Muestra panorama with no hotspots and minimal chrome, so the
 * visitor can look around the model home without entering the route.
 */
export default function MiravelModelHomePanorama({
  onBackToMasterplan,
}: MiravelModelHomePanoramaProps) {
  const scene = MIRAVEL_SCENES.find((item) => item.id === "casa-muestra");
  const [activeSceneId, setActiveSceneId] = useState(scene?.id ?? "casa-muestra");

  const scenes = useMemo<Scene360[]>(
    () =>
      scene
        ? [
            {
              id: scene.id,
              name: "Casa muestra panorámica",
              shortName: "Casa Muestra",
              caption: `Lote ${MIRAVEL_MODEL_HOME_LOT_ID} · Arquitectura posible`,
              image: scene.panorama,
              cover: scene.cover,
              initialYaw: (scene.angleDeg * Math.PI) / 180,
              hotspots: [],
            },
          ]
        : [],
    [scene],
  );

  if (!scene) return null;

  return (
    <section className="relative h-dvh w-full overflow-hidden bg-[#2B0D15] text-[#F4EEDF]">
      <Panorama360VR
        scenes={scenes}
        activeSceneId={activeSceneId}
        onSceneChange={setActiveSceneId}
        projectName="Miravel"
        accent="#D9B777"
        eyebrow={`Lote ${MIRAVEL_MODEL_HOME_LOT_ID} · Nivel aparte`}
        heading="Casa muestra panorámica"
        compactUI
        standaloneUI
        loadingTheme="wine"
        extraActions={
          <button
            type="button"
            onClick={onBackToMasterplan}
            aria-label="Volver al Masterplan"
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D9B777]/55 bg-[#2B0D15]/88 px-3 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F4EEDF] backdrop-blur-md transition-colors hover:bg-[#D9B777] hover:text-[#3F101B] sm:gap-2 sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="sm:hidden">Volver</span>
            <span className="hidden sm:inline">Volver al Masterplan</span>
          </button>
        }
      />
    </section>
  );
}
