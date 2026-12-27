"use client";

import { useMemo } from "react";
import Panorama360VR from "@/components/viewer/Panorama360VR";
import { CASADELTA_SCENES } from "@/data/casadelta";
import type { CasaDeltaSceneLink } from "@/types/casadelta.types";
import type { Hotspot, Scene360 } from "@/types/viw.types";

interface CasaDeltaTourProps {
  activeSceneId: string;
  onSceneChange: (sceneId: string) => void;
}

const HOTSPOT_RADIUS = 11.5;
const DEFAULT_PITCH_DEG = -5;
const REFERENCE_HORIZONTAL_RADIUS =
  12 * Math.cos((DEFAULT_PITCH_DEG * Math.PI) / 180);

function hotspotPosition(
  yawDeg: number,
  pitchDeg = DEFAULT_PITCH_DEG,
): [number, number, number] {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  const horizontal = HOTSPOT_RADIUS * Math.cos(pitch);
  const groundY = Math.tan(pitch) * REFERENCE_HORIZONTAL_RADIUS;
  return [Math.sin(yaw) * horizontal, groundY, -Math.cos(yaw) * horizontal];
}

function buildCasaDeltaScenes(): Scene360[] {
  return CASADELTA_SCENES.map((scene) => {
    const hotspots: Hotspot[] = scene.links.flatMap(
      (link: CasaDeltaSceneLink) => {
        const destination = CASADELTA_SCENES.find(
          (item) => item.id === link.targetId,
        );
        if (!destination) return [];
        const hotspot: Hotspot = {
          id: `${scene.id}-to-${destination.id}`,
          label: destination.shortName,
          targetSceneId: destination.id,
          position: hotspotPosition(link.yawDeg, link.pitchDeg),
          labelVisibility: "always",
        };
        return [hotspot];
      },
    );

    return {
      id: scene.id,
      name: scene.name,
      shortName: scene.shortName,
      caption: scene.caption,
      image: scene.panorama,
      cover: scene.cover,
      initialYaw: (scene.initialYawDeg * Math.PI) / 180,
      hotspots,
    } satisfies Scene360;
  });
}

export default function CasaDeltaTour({
  activeSceneId,
  onSceneChange,
}: CasaDeltaTourProps) {
  const scenes = useMemo(() => buildCasaDeltaScenes(), []);
  const safeSceneId =
    CASADELTA_SCENES.find((scene) => scene.id === activeSceneId)?.id ??
    CASADELTA_SCENES[0]?.id ??
    "fachada";

  return (
    <section
      id="recorrido"
      className="relative h-full w-full overflow-hidden bg-[#171815] text-[#F2ECE3]"
      aria-label="Recorrido virtual 360° de Casa Delta"
    >
      <Panorama360VR
        scenes={scenes}
        activeSceneId={safeSceneId}
        onSceneChange={onSceneChange}
        projectName="Casa Delta"
        accent="#E3A857"
        eyebrow="Recorrido virtual · Casa Delta"
        heading="360°"
        scrollableRail
        loadingTheme="dark"
      />
    </section>
  );
}
