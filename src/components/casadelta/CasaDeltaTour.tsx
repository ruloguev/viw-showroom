"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import Panorama360VR from "@/components/viewer/Panorama360VR";
import { CASADELTA_SCENES } from "@/data/casadelta";
import type { CasaDeltaSceneLink } from "@/types/casadelta.types";
import type { Hotspot, Scene360 } from "@/types/viw.types";

const IS_DEV = process.env.NODE_ENV === "development";

interface CasaDeltaTourProps {
  activeSceneId: string;
  onSceneChange: (sceneId: string) => void;
}

const HOTSPOT_RADIUS = 11.5;
const DEFAULT_PITCH_DEG = -5;
const REFERENCE_HORIZONTAL_RADIUS =
  12 * Math.cos((DEFAULT_PITCH_DEG * Math.PI) / 180);

type Calibration = { yawOffsetDeg: number; pitchDeg: number };
type CalibrationOverrides = Record<string, Record<string, Calibration>>;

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

function buildCasaDeltaScenes(
  calibrationOverrides?: CalibrationOverrides,
): Scene360[] {
  return [...CASADELTA_SCENES]
    .sort((a, b) => a.order - b.order)
    .map((scene) => {
    const sceneCalibration = calibrationOverrides?.[scene.id];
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
          position: hotspotPosition(
            link.yawDeg + (sceneCalibration?.[link.targetId]?.yawOffsetDeg ?? 0),
            sceneCalibration?.[link.targetId]?.pitchDeg ?? link.pitchDeg,
          ),
          labelVisibility: "hover",
          variant: "miravel",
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
      infoHotspots: (scene.infoTags ?? []).map((tag) => ({
        id: tag.id,
        label: tag.label,
        hint: "Clic o tap",
        position: hotspotPosition(
          tag.yawDeg +
            (sceneCalibration?.[`tag:${tag.id}`]?.yawOffsetDeg ?? 0),
          sceneCalibration?.[`tag:${tag.id}`]?.pitchDeg ?? tag.pitchDeg,
        ),
      })),
      } satisfies Scene360;
    });
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

export default function CasaDeltaTour({
  activeSceneId,
  onSceneChange,
}: CasaDeltaTourProps) {
  const [calibrationOverrides, setCalibrationOverrides] =
    useState<CalibrationOverrides>({});
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [activeTagId, setActiveTagId] = useState<string | null>(null);

  const scenes = useMemo(
    () => buildCasaDeltaScenes(IS_DEV ? calibrationOverrides : undefined),
    [calibrationOverrides],
  );
  const safeSceneId =
    CASADELTA_SCENES.find((scene) => scene.id === activeSceneId)?.id ??
    CASADELTA_SCENES[0]?.id ??
    "fachada";
  const activeScene =
    CASADELTA_SCENES.find((scene) => scene.id === safeSceneId) ??
    CASADELTA_SCENES[0];
  const activeTag =
    (activeScene.infoTags ?? []).find((tag) => tag.id === activeTagId) ??
    null;
  const ficha = activeTag
    ? {
        image: activeTag.image ?? activeScene.cover,
        title: activeTag.title ?? activeTag.label,
        area: activeTag.area,
        description: activeTag.description ?? activeScene.caption,
        specs: activeTag.specs,
      }
    : {
        image: activeScene.cover,
        title: activeScene.name,
        area: activeScene.area,
        description: activeScene.caption,
        specs: activeScene.specs,
      };
  const targetId =
    selectedTargetId &&
    (activeScene.links.some((link) => link.targetId === selectedTargetId) ||
      (activeScene.infoTags ?? []).some(
        (tag) => `tag:${tag.id}` === selectedTargetId,
      ))
      ? selectedTargetId
      : (activeScene.links[0]?.targetId ?? "");
  const activeCalibration: Calibration = calibrationOverrides[safeSceneId]?.[
    targetId
  ] ?? { yawOffsetDeg: 0, pitchDeg: DEFAULT_PITCH_DEG };

  function updateCalibration(patch: Partial<Calibration>) {
    setCopyStatus(null);
    setCalibrationOverrides((current) => ({
      ...current,
      [safeSceneId]: {
        ...current[safeSceneId],
        [targetId]: { ...activeCalibration, ...patch },
      },
    }));
  }

  function resetCalibration() {
    setCopyStatus(null);
    setCalibrationOverrides((current) => {
      const next = { ...current };
      if (next[safeSceneId]) {
        const sceneNext = { ...next[safeSceneId] };
        delete sceneNext[targetId];
        next[safeSceneId] = sceneNext;
      }
      return next;
    });
  }

  async function copyCalibration() {
    const snippet = [
      `// ${activeScene.id} -> ${targetId} (${activeScene.shortName})`,
      `yawOffsetDeg: ${round1(activeCalibration.yawOffsetDeg)},`,
      `pitchDeg: ${round1(activeCalibration.pitchDeg)},`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(snippet);
      setCopyStatus("Copiado ✓ Pégalo en el chat");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = snippet;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      setCopyStatus(
        copied
          ? "Copiado ✓ Pégalo en el chat"
          : `Copia manual: ${snippet.replace(/\n/g, " ")}`,
      );
    }
  }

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
        travelStyle="walk"
        onInfoHotspot={(_sceneId, infoId) => {
          setActiveTagId(infoId);
          setInfoOpen(true);
        }}
      />

      {/* Scene info: inspect the space, game-style */}
      <button
        type="button"
        data-ui="true"
        onClick={() => {
          setActiveTagId(null);
          setInfoOpen(true);
        }}
        className="absolute right-4 top-24 z-40 inline-flex items-center gap-2 rounded-full border border-[#E3A857]/45 bg-[#171310]/72 px-4 py-2.5 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3] backdrop-blur-xl transition-colors hover:border-[#E3A857] hover:text-[#E3A857] md:top-28"
        aria-label={`Ver información de ${activeScene.name}`}
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E3A857] text-[0.7rem] font-black text-[#1E1A17]">
          i
        </span>
        {activeScene.shortName}
        {activeScene.area ? (
          <span className="text-[#E3A857]">{activeScene.area}</span>
        ) : null}
      </button>

      {infoOpen ? (
        <div
          data-ui="true"
          className="cd-animate-fade absolute inset-0 z-50 flex items-center justify-center bg-[#0E0C0A]/72 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`Información de ${activeScene.name}`}
          onClick={() => setInfoOpen(false)}
        >
          <div
            className="w-full max-w-[560px] overflow-hidden rounded-[24px] border border-[#E3A857]/30 bg-[#1E1A17] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full">
              <Image
                src={ficha.image}
                alt={ficha.title}
                fill
                sizes="560px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12100E]/72 via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#F2ECE3]/25 bg-[#12100E]/55 text-[#F2ECE3] backdrop-blur-md transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857]"
                aria-label="Cerrar información"
              >
                ✕
              </button>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <h2 className="cd-title text-[1.9rem] leading-none text-[#F2ECE3]">
                  {ficha.title}
                </h2>
                {ficha.area ? (
                  <span className="cd-mono shrink-0 rounded-full bg-[#E3A857] px-3 py-1.5 text-[0.72rem] font-bold tracking-[0.08em] text-[#1E1A17]">
                    {ficha.area}
                  </span>
                ) : null}
              </div>
            </div>
            <div className="p-5">
              <p className="text-[0.9rem] leading-[1.65] text-[#F2ECE3]/78">
                {ficha.description}
              </p>
              {ficha.specs ? (
                <ul className="mt-4 flex flex-col gap-2">
                  {ficha.specs.map((spec) => (
                    <li
                      key={spec}
                      className="flex items-center gap-2.5 text-[0.84rem] text-[#F2ECE3]/86"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E3A857]" />
                      {spec}
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-4 text-[0.66rem] uppercase tracking-[0.14em] text-[#F2ECE3]/42">
                Medidas aproximadas del concepto
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {IS_DEV ? (
        <div
          data-ui="true"
          className="absolute bottom-[196px] left-3 z-40 w-[min(248px,calc(100vw-24px))] rounded-[16px] border border-[#E3A857]/55 bg-[#1E1A17]/94 p-3 text-[#F2ECE3] shadow-2xl backdrop-blur-xl md:bottom-[150px] md:left-[92px]"
        >
          <p className="text-[0.55rem] font-bold uppercase tracking-[0.18em] text-[#E3A857]">
            Calibración hotspots · dev
          </p>
          <p className="mt-1 truncate text-[0.68rem] font-medium">
            {String(activeScene.order).padStart(2, "0")} ·{" "}
            {activeScene.shortName}
          </p>

          <div className="mt-2 flex flex-wrap gap-1">
            {activeScene.links.map((link) => {
              const dest = CASADELTA_SCENES.find(
                (item) => item.id === link.targetId,
              );
              return (
                <button
                  key={link.targetId}
                  type="button"
                  onClick={() => setSelectedTargetId(link.targetId)}
                  className={`rounded-full px-2 py-1 text-[0.58rem] font-bold uppercase tracking-[0.08em] ${
                    targetId === link.targetId
                      ? "bg-[#E3A857] text-[#241207]"
                      : "border border-[#F2ECE3]/25 text-[#F2ECE3]/80"
                  }`}
                >
                  {dest?.shortName ?? link.targetId}
                </button>
              );
            })}
            {(activeScene.infoTags ?? []).map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => setSelectedTargetId(`tag:${tag.id}`)}
                className={`rounded-full px-2 py-1 text-[0.58rem] font-bold uppercase tracking-[0.08em] ${
                  targetId === `tag:${tag.id}`
                    ? "bg-[#F2ECE3] text-[#241207]"
                    : "border border-[#E3A857]/50 text-[#E3A857]"
                }`}
              >
                i · {tag.label}
              </button>
            ))}
          </div>

          <label className="mt-3 block text-[0.6rem] uppercase tracking-[0.12em] text-[#F2ECE3]/70">
            yawOffset · {round1(activeCalibration.yawOffsetDeg)}°
            <input
              type="range"
              min={-180}
              max={180}
              step={0.5}
              value={activeCalibration.yawOffsetDeg}
              onChange={(event) =>
                updateCalibration({
                  yawOffsetDeg: Number(event.target.value),
                })
              }
              className="mt-1 w-full accent-[#E3A857]"
            />
          </label>
          <input
            type="number"
            min={-180}
            max={180}
            step={0.1}
            value={round1(activeCalibration.yawOffsetDeg)}
            onChange={(event) =>
              updateCalibration({ yawOffsetDeg: Number(event.target.value) })
            }
            aria-label="yawOffset en grados"
            className="mt-1 w-full rounded-md border border-[#F2ECE3]/20 bg-[#171310]/70 px-2 py-1 text-[0.72rem] text-[#F2ECE3]"
          />

          <label className="mt-3 block text-[0.6rem] uppercase tracking-[0.12em] text-[#F2ECE3]/70">
            pitch · {round1(activeCalibration.pitchDeg)}°
            <input
              type="range"
              min={-35}
              max={20}
              step={0.5}
              value={activeCalibration.pitchDeg}
              onChange={(event) =>
                updateCalibration({ pitchDeg: Number(event.target.value) })
              }
              className="mt-1 w-full accent-[#E3A857]"
            />
          </label>
          <input
            type="number"
            min={-35}
            max={20}
            step={0.1}
            value={round1(activeCalibration.pitchDeg)}
            onChange={(event) =>
              updateCalibration({ pitchDeg: Number(event.target.value) })
            }
            aria-label="pitch en grados"
            className="mt-1 w-full rounded-md border border-[#F2ECE3]/20 bg-[#171310]/70 px-2 py-1 text-[0.72rem] text-[#F2ECE3]"
          />

          <div className="mt-3 flex gap-1.5">
            <button
              type="button"
              onClick={copyCalibration}
              className="flex-1 rounded-full bg-[#E3A857] px-2 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#241207] transition-colors hover:bg-[#E3A857]/85"
            >
              Copiar valores
            </button>
            <button
              type="button"
              onClick={resetCalibration}
              className="rounded-full border border-[#F2ECE3]/25 px-2.5 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#F2ECE3]/80 transition-colors hover:border-[#E3A857] hover:text-[#E3A857]"
            >
              Reset
            </button>
          </div>
          {copyStatus ? (
            <p className="mt-2 text-[0.62rem] leading-snug text-[#E3A857]">
              {copyStatus}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
