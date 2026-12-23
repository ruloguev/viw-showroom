"use client";

import {
  ChevronLeft,
  ChevronRight,
  Film,
  MapPin,
  Minimize2,
  Orbit,
  Play,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Panorama360VR from "@/components/viewer/Panorama360VR";
import {
  MIRAVEL_SCENES,
  MIRAVEL_STATIONS,
  MIRAVEL_VIDEOS,
} from "@/data/miravel";
import { MIRAVEL_PLAN } from "@/data/miravel-lotes";
import {
  buildMiravelHotspots,
  calibrationForScene,
  type MiravelHotspotCalibration,
  type MiravelHotspotCalibrationOverrides,
} from "@/lib/miravel-hotspots";
import type { Scene360 } from "@/types/viw.types";

const IS_DEV = process.env.NODE_ENV === "development";

interface MiravelTourProps {
  activeSceneId: string;
  onSceneChange: (sceneId: string) => void;
}

/**
 * The 15 equirectangular panoramas mapped to the shared 360° sphere viewer.
 * `angleDeg` comes from the route points PDF (0° = right, 90° = down) and is
 * applied as the initial yaw so each stop opens looking along its route axis.
 * Spatial hotspots are derived from the point-map coordinates; see
 * src/lib/miravel-hotspots.ts for the connection criterion and geometry.
 * `calibrationOverrides` only exists in development (calibration panel).
 */
function buildMiravelScenes360(
  calibrationOverrides?: MiravelHotspotCalibrationOverrides,
): Scene360[] {
  const hotspotsByScene = buildMiravelHotspots(
    MIRAVEL_SCENES,
    calibrationOverrides,
  );
  return MIRAVEL_SCENES.map((scene) => {
    const station = MIRAVEL_STATIONS.find((item) => item.sceneId === scene.id);
    return {
      id: scene.id,
      name: scene.name,
      shortName: scene.shortName,
      caption: station
        ? `${scene.subtitle} · Rincón ${station.number} · ${station.virtue}`
        : `${scene.subtitle} · Parada complementaria`,
      image: scene.panorama,
      cover: scene.cover,
      initialYaw: (scene.angleDeg * Math.PI) / 180,
      hotspots: hotspotsByScene[scene.id] ?? [],
    };
  });
}

export default function MiravelTour({
  activeSceneId,
  onSceneChange,
}: MiravelTourProps) {
  const activeIndex = Math.max(
    0,
    MIRAVEL_SCENES.findIndex((scene) => scene.id === activeSceneId),
  );
  const activeScene = MIRAVEL_SCENES[activeIndex] ?? MIRAVEL_SCENES[0];
  const [mode, setMode] = useState<"pano" | "film">("pano");
  const [activeFilm, setActiveFilm] = useState(0);
  const [mapOpen, setMapOpen] = useState(true);
  const [mobileMapOpen, setMobileMapOpen] = useState(false);
  const [hoveredSceneId, setHoveredSceneId] = useState<string | null>(null);
  const [calibrationOverrides, setCalibrationOverrides] =
    useState<MiravelHotspotCalibrationOverrides>({});
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const scenes360 = useMemo(
    () => buildMiravelScenes360(IS_DEV ? calibrationOverrides : undefined),
    [calibrationOverrides],
  );
  const activeCalibration = calibrationForScene(
    activeScene,
    IS_DEV ? calibrationOverrides : undefined,
  );

  function updateCalibration(patch: Partial<MiravelHotspotCalibration>) {
    setCopyStatus(null);
    setCalibrationOverrides((current) => ({
      ...current,
      [activeScene.id]: { ...activeCalibration, ...patch },
    }));
  }

  function resetCalibration() {
    setCopyStatus(null);
    setCalibrationOverrides((current) => {
      const next = { ...current };
      delete next[activeScene.id];
      return next;
    });
  }

  async function copyCalibration() {
    const snippet = [
      `// ${activeScene.id} (${activeScene.shortName})`,
      `northOffsetDeg: ${round1(activeCalibration.northOffsetDeg)},`,
      `hotspotPitchDeg: ${round1(activeCalibration.hotspotPitchDeg)},`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(snippet);
      setCopyStatus("Copiado ✓ Pégalo en src/data/miravel.ts");
    } catch {
      // Clipboard API can be unavailable (permissions / insecure context):
      // fall back to a temporary textarea + execCommand.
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
          ? "Copiado ✓ Pégalo en src/data/miravel.ts"
          : `Copia manual: ${snippet.replace(/\n/g, " ")}`,
      );
    }
  }
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  const linkedFilmIndex = useMemo(
    () =>
      MIRAVEL_VIDEOS.findIndex((film) => film.sceneId === activeScene.id),
    [activeScene.id],
  );

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (mode === "film" && index === activeFilm) {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads.
        }
        const playPromise = video.play();
        if (playPromise) playPromise.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [activeFilm, mode]);

  function handleFilmEnded(index: number) {
    if (mode !== "film" || index !== activeFilm) return;
    const nextIndex = (activeFilm + 1) % MIRAVEL_VIDEOS.length;
    const nextFilm = MIRAVEL_VIDEOS[nextIndex];
    setActiveFilm(nextIndex);
    if (nextFilm && nextFilm.sceneId !== activeSceneId) {
      onSceneChange(nextFilm.sceneId);
    }
  }

  function openFilm(index: number) {
    const film = MIRAVEL_VIDEOS[index];
    if (!film) return;
    setActiveFilm(index);
    setMode("film");
    if (film.sceneId !== activeSceneId) {
      onSceneChange(film.sceneId);
    }
  }

  function openPanorama(sceneId?: string) {
    if (sceneId && sceneId !== activeSceneId) {
      onSceneChange(sceneId);
    }
    setMode("pano");
  }

  if (mode === "pano") {
    const hoveredScene = hoveredSceneId
      ? MIRAVEL_SCENES.find((scene) => scene.id === hoveredSceneId) ?? null
      : null;
    const labelScene = hoveredScene ?? activeScene;

    return (
      <section
        id="recorrido"
        className="relative h-full w-full overflow-hidden bg-[#171815] text-[#F4EEDF]"
      >
        <Panorama360VR
          scenes={scenes360}
          activeSceneId={activeSceneId}
          onSceneChange={onSceneChange}
          projectName="Miravel"
          accent="#D9B777"
          eyebrow="Recorrido virtual · 15 paradas"
          heading="360°"
          scrollableRail
          loadingTheme="wine"
          extraActions={
            <button
              type="button"
              onClick={() =>
                openFilm(linkedFilmIndex >= 0 ? linkedFilmIndex : activeFilm)
              }
              aria-label="Ver cortos de Miravel"
              className="viw-glass flex h-9 items-center gap-2 rounded-full px-3 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F4EEDF]/82 transition-colors hover:border-[#D9B777]/50 hover:text-[#D9B777]"
            >
              <Film className="h-3.5 w-3.5 text-[#D9B777]" />
              <span className="hidden sm:inline">Cortos</span>
            </button>
          }
        />

        {IS_DEV ? (
          <div
            data-ui="true"
            className="absolute bottom-[196px] left-3 z-40 w-[min(248px,calc(100vw-24px))] rounded-[16px] border border-[#D9B777]/55 bg-[#2B0D15]/94 p-3 text-[#F4EEDF] shadow-2xl backdrop-blur-xl md:bottom-[150px] md:left-[92px]"
          >
            <p className="text-[0.55rem] font-bold uppercase tracking-[0.18em] text-[#D9B777]">
              Calibración hotspots · dev
            </p>
            <p className="mt-1 truncate text-[0.68rem] font-medium">
              {String(activeScene.order).padStart(2, "0")} ·{" "}
              {activeScene.shortName}
            </p>

            <label className="mt-3 block text-[0.6rem] uppercase tracking-[0.12em] text-[#F4EEDF]/70">
              northOffset · {round1(activeCalibration.northOffsetDeg)}°
              <input
                type="range"
                min={-180}
                max={180}
                step={0.5}
                value={activeCalibration.northOffsetDeg}
                onChange={(event) =>
                  updateCalibration({
                    northOffsetDeg: Number(event.target.value),
                  })
                }
                className="mt-1 w-full accent-[#D9B777]"
              />
            </label>
            <input
              type="number"
              min={-180}
              max={180}
              step={0.1}
              value={round1(activeCalibration.northOffsetDeg)}
              onChange={(event) =>
                updateCalibration({
                  northOffsetDeg: Number(event.target.value),
                })
              }
              aria-label="northOffset en grados"
              className="mt-1 w-full rounded-md border border-[#F4EEDF]/20 bg-[#1B070D]/70 px-2 py-1 text-[0.72rem] text-[#F4EEDF]"
            />

            <label className="mt-3 block text-[0.6rem] uppercase tracking-[0.12em] text-[#F4EEDF]/70">
              pitch · {round1(activeCalibration.hotspotPitchDeg)}°
              <input
                type="range"
                min={-35}
                max={20}
                step={0.5}
                value={activeCalibration.hotspotPitchDeg}
                onChange={(event) =>
                  updateCalibration({
                    hotspotPitchDeg: Number(event.target.value),
                  })
                }
                className="mt-1 w-full accent-[#D9B777]"
              />
            </label>
            <input
              type="number"
              min={-35}
              max={20}
              step={0.1}
              value={round1(activeCalibration.hotspotPitchDeg)}
              onChange={(event) =>
                updateCalibration({
                  hotspotPitchDeg: Number(event.target.value),
                })
              }
              aria-label="pitch en grados"
              className="mt-1 w-full rounded-md border border-[#F4EEDF]/20 bg-[#1B070D]/70 px-2 py-1 text-[0.72rem] text-[#F4EEDF]"
            />

            <div className="mt-3 flex gap-1.5">
              <button
                type="button"
                onClick={copyCalibration}
                className="flex-1 rounded-full bg-[#D9B777] px-2 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#3F101B] transition-colors hover:bg-[#D9B777]/85"
              >
                Copiar valores
              </button>
              <button
                type="button"
                onClick={resetCalibration}
                className="rounded-full border border-[#F4EEDF]/25 px-2.5 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#F4EEDF]/80 transition-colors hover:border-[#D9B777] hover:text-[#D9B777]"
              >
                Reset
              </button>
            </div>
            {copyStatus ? (
              <p className="mt-2 text-[0.62rem] leading-snug text-[#D9B777]">
                {copyStatus}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Interactive 360° minimap (exact percentage coordinates over masterplan) */}
        <div
          data-ui="true"
          className="absolute right-3 top-[134px] z-30 md:right-5 md:top-[158px]"
        >
          {/* Desktop minimap toggle / panel */}
          <div className="hidden sm:block">
            {!mapOpen ? (
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                aria-expanded={false}
                aria-label="Abrir mapa de puntos del recorrido"
                className="viw-glass flex h-9 items-center gap-2 rounded-full px-3 text-[9px] font-bold uppercase tracking-[0.12em] text-[#F4EEDF]/86 transition-colors hover:border-[#D9B777]/60 hover:text-[#D9B777]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#D9B777]" />
                <span>Mapa 360°</span>
              </button>
            ) : (
              <div className="w-[256px] overflow-hidden rounded-[20px] border border-[#B5893F]/42 bg-[#2B0D15]/88 p-2.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl lg:w-[288px]">
                <div className="mb-2 flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-[#D9B777]" />
                    <p className="text-[0.52rem] font-bold uppercase tracking-[0.18em] text-[#D9B777]">
                      Mapa de puntos · 15
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMapOpen(false)}
                    aria-label="Minimizar mapa"
                    title="Minimizar mapa"
                    className="flex h-6 w-6 items-center justify-center rounded-full border border-[#F4EEDF]/16 text-[#F4EEDF]/65 transition-colors hover:border-[#D9B777] hover:text-[#D9B777]"
                  >
                    <Minimize2 className="h-3 w-3" />
                  </button>
                </div>

                <div className="relative aspect-[1804/1180] w-full overflow-hidden rounded-[12px] border border-[#B5893F]/28 bg-[#F4EEDF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/miravel/plano/master-plan.webp"
                    alt="Mapa interactivo de los 15 puntos del recorrido virtual"
                    draggable={false}
                    className="pointer-events-none absolute max-w-none select-none opacity-95"
                    style={{
                      left: `${(-250.98 / MIRAVEL_PLAN.canvasWidth) * 100}%`,
                      top: `${(-206.2 / MIRAVEL_PLAN.canvasHeight) * 100}%`,
                      width: `${(2295.98 / MIRAVEL_PLAN.canvasWidth) * 100}%`,
                      height: `${(1617.5 / MIRAVEL_PLAN.canvasHeight) * 100}%`,
                    }}
                  />

                  {MIRAVEL_SCENES.map((scene) => {
                    const isActive = scene.id === activeSceneId;
                    const leftPct = (scene.point[0] / MIRAVEL_PLAN.canvasWidth) * 100;
                    const topPct = (scene.point[1] / MIRAVEL_PLAN.canvasHeight) * 100;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => onSceneChange(scene.id)}
                        onPointerEnter={() => setHoveredSceneId(scene.id)}
                        onPointerLeave={() =>
                          setHoveredSceneId((current) =>
                            current === scene.id ? null : current,
                          )
                        }
                        aria-label={`Ir a ${String(scene.order).padStart(2, "0")} ${scene.name}`}
                        aria-current={isActive ? "true" : undefined}
                        title={`${String(scene.order).padStart(2, "0")}. ${scene.name}`}
                        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                          isActive
                            ? "z-20 scale-125"
                            : "z-10 hover:z-30 hover:scale-125"
                        }`}
                      >
                        {isActive ? (
                          <span className="pointer-events-none absolute inset-[-4px] animate-ping rounded-full bg-[#D9B777]/65" />
                        ) : null}
                        <span
                          className={`relative flex h-4 w-4 items-center justify-center rounded-full text-[0.44rem] font-bold shadow-md ring-1 transition-colors ${
                            isActive
                              ? "bg-[#D9B777] text-[#3F101B] ring-[#3F101B]"
                              : "bg-[#3F101B]/92 text-[#F4EEDF] ring-[#D9B777]/80 group-hover:bg-[#D9B777] group-hover:text-[#3F101B]"
                          }`}
                        >
                          {scene.order}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 px-1">
                  <p className="min-w-0 truncate text-[0.6rem] font-medium text-[#F4EEDF]/88">
                    <span className="mv-num mr-1.5 font-bold text-[#D9B777]">
                      {String(labelScene.order).padStart(2, "0")}
                    </span>
                    {labelScene.shortName}
                  </p>
                  <span className="shrink-0 text-[0.48rem] uppercase tracking-[0.12em] text-[#F4EEDF]/42">
                    Clic para ir
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Mobile compact toggle / dropdown card */}
          <div className="flex flex-col items-end gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => setMobileMapOpen((open) => !open)}
              aria-expanded={mobileMapOpen}
              aria-label="Mostrar u ocultar mapa de puntos"
              className="viw-glass flex h-9 items-center gap-1.5 rounded-full px-3 text-[9px] font-bold uppercase tracking-[0.12em] text-[#D9B777]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Mapa · {String(activeScene.order).padStart(2, "0")}/15</span>
            </button>
            {mobileMapOpen ? (
              <div className="w-[min(86vw,300px)] overflow-hidden rounded-[18px] border border-[#B5893F]/45 bg-[#2B0D15]/94 p-2.5 shadow-2xl backdrop-blur-xl">
                <div className="relative aspect-[1804/1180] w-full overflow-hidden rounded-[10px] border border-[#B5893F]/28 bg-[#F4EEDF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/miravel/plano/master-plan.webp"
                    alt="Mapa interactivo de los 15 puntos del recorrido virtual"
                    draggable={false}
                    className="pointer-events-none absolute max-w-none select-none opacity-95"
                    style={{
                      left: `${(-250.98 / MIRAVEL_PLAN.canvasWidth) * 100}%`,
                      top: `${(-206.2 / MIRAVEL_PLAN.canvasHeight) * 100}%`,
                      width: `${(2295.98 / MIRAVEL_PLAN.canvasWidth) * 100}%`,
                      height: `${(1617.5 / MIRAVEL_PLAN.canvasHeight) * 100}%`,
                    }}
                  />
                  {MIRAVEL_SCENES.map((scene) => {
                    const isActive = scene.id === activeSceneId;
                    const leftPct = (scene.point[0] / MIRAVEL_PLAN.canvasWidth) * 100;
                    const topPct = (scene.point[1] / MIRAVEL_PLAN.canvasHeight) * 100;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => {
                          onSceneChange(scene.id);
                          setMobileMapOpen(false);
                        }}
                        aria-label={`Ir a ${scene.name}`}
                        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                          isActive ? "z-20 scale-125" : "z-10"
                        }`}
                      >
                        <span
                          className={`flex h-4.5 w-4.5 items-center justify-center rounded-full text-[0.46rem] font-bold shadow ring-1 ${
                            isActive
                              ? "bg-[#D9B777] text-[#3F101B] ring-[#3F101B]"
                              : "bg-[#3F101B]/92 text-[#F4EEDF] ring-[#D9B777]/80"
                          }`}
                        >
                          {scene.order}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 truncate text-center text-[0.6rem] font-medium text-[#F4EEDF]/85">
                  {String(activeScene.order).padStart(2, "0")} · {activeScene.shortName}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  const film = MIRAVEL_VIDEOS[activeFilm] ?? MIRAVEL_VIDEOS[0];

  return (
    <section
      id="recorrido"
      className="mv-view bg-[#2B0D15] text-[#F4EEDF]"
    >
      <div className="mv-topo pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -left-40 top-16 h-[420px] w-[420px] rounded-full bg-[#6B1E2E]/40 blur-[130px]" />

      <div className="mv-view-inner">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[760px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#D9B777]" />
              <p className="mv-eyebrow text-[#D9B777]">
                Cortos de Miravel · 4 piezas
              </p>
            </div>
            <h2 className="mv-title mt-4 text-[clamp(2rem,4.8vw,3.9rem)] text-[#F4EEDF]">
              Miravel en
              <br />
              <span className="text-[#D9B777]">movimiento.</span>
            </h2>
            <p className="mv-body mt-4 max-w-[600px] text-[0.98rem] text-[#F4EEDF]/66">
              Cuatro cortos en secuencia continua recorren el acceso, el pilar,
              el lago y la Casa de las Virtudes. Elige cualquiera para saltar a
              ese momento o pasar a su parada en 360°.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openPanorama()}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D9B777] bg-[#D9B777] px-4 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#3F101B] transition-colors hover:bg-[#D9B777]/90"
            >
              <Orbit className="h-3.5 w-3.5" />
              Volver a 360°
            </button>
          </div>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div>
            <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[#B5893F]/35 bg-[#1B070D] shadow-[0_40px_90px_rgba(10,3,6,0.55)] sm:aspect-[16/9]">
              {MIRAVEL_VIDEOS.map((item, index) => (
                <video
                  key={item.id}
                  ref={(node) => {
                    videoRefs.current[index] = node;
                  }}
                  src={item.src}
                  poster={item.poster}
                  muted
                  playsInline
                  autoPlay={index === 0}
                  preload="auto"
                  onEnded={() => handleFilmEnded(index)}
                  aria-label={`${item.title} — corto de Miravel`}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                    index === activeFilm ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B070D]/88 via-transparent to-[#1B070D]/38" />

              <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
                <span className="rounded-full border border-[#F4EEDF]/18 bg-[#1B070D]/55 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#D9B777] backdrop-blur-md">
                  Corto {String(activeFilm + 1).padStart(2, "0")} /{" "}
                  {String(MIRAVEL_VIDEOS.length).padStart(2, "0")}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#F4EEDF]/18 bg-[#1B070D]/55 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/72 backdrop-blur-md">
                  <Play className="h-3 w-3 fill-[#D9B777] text-[#D9B777]" />
                  Secuencia continua
                </span>
              </div>

              <div className="pointer-events-none absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
                <p className="text-[0.64rem] font-bold uppercase tracking-[0.22em] text-[#D9B777]">
                  {film.label} · Corto
                </p>
                <h3 className="mv-title mt-1.5 text-[clamp(1.35rem,3.2vw,2.3rem)] leading-tight text-[#F4EEDF]">
                  {film.title}
                </h3>
                <p className="mt-2 max-w-[520px] text-[0.8rem] text-[#F4EEDF]/66">
                  {film.caption}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  openFilm(
                    (activeFilm - 1 + MIRAVEL_VIDEOS.length) %
                      MIRAVEL_VIDEOS.length,
                  )
                }
                aria-label="Corto anterior"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F4EEDF]/22 bg-[#1B070D]/55 text-[#F4EEDF] backdrop-blur-md transition-all hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B] sm:left-5 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  openFilm((activeFilm + 1) % MIRAVEL_VIDEOS.length)
                }
                aria-label="Siguiente corto"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F4EEDF]/22 bg-[#1B070D]/55 text-[#F4EEDF] backdrop-blur-md transition-all hover:border-[#D9B777] hover:bg-[#D9B777] hover:text-[#3F101B] sm:right-5 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {MIRAVEL_VIDEOS.map((item, index) => {
                const isActive = activeFilm === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openFilm(index)}
                    className={`group/film flex items-center gap-3 rounded-2xl border p-2 text-left transition-colors ${
                      isActive
                        ? "border-[#D9B777] bg-[#B5893F]/16"
                        : "border-[#F4EEDF]/12 bg-[#1B070D]/30 hover:border-[#D9B777]/50"
                    }`}
                  >
                    <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.poster}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#1B070D]/38 text-[#F4EEDF]">
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.58rem] font-bold uppercase tracking-[0.2em] text-[#D9B777]">
                        {String(index + 1).padStart(2, "0")} · {item.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.78rem] font-medium text-[#F4EEDF]/86">
                        {item.title}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="flex flex-col rounded-[22px] border border-[#B5893F]/28 bg-[#1B070D]/45 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="mv-eyebrow text-[#D9B777]">Cortos y paradas</p>
                <p className="mt-1 text-[0.78rem] text-[#F4EEDF]/52">
                  Cada corto enlaza con su panorámica 360°.
                </p>
              </div>
              <span className="mv-num rounded-full border border-[#B5893F]/35 px-2.5 py-1 text-[0.64rem] font-bold text-[#D9B777]">
                {String(MIRAVEL_VIDEOS.length).padStart(2, "0")}
              </span>
            </div>

            <div className="mv-rule mt-4" />

            <ol className="mv-scrollbar mt-3 flex flex-col gap-1 overflow-y-auto pr-1">
              {MIRAVEL_VIDEOS.map((item, index) => {
                const isActive = activeFilm === index;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openFilm(index)}
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? "bg-[#B5893F]/18 text-[#F4EEDF]"
                          : "text-[#F4EEDF]/62 hover:bg-[#F4EEDF]/6 hover:text-[#F4EEDF]"
                      }`}
                    >
                      <span
                        className={`mv-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.62rem] font-bold ${
                          isActive
                            ? "bg-[#D9B777] text-[#3F101B]"
                            : "border border-[#F4EEDF]/16 text-[#D9B777]"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.82rem] font-medium">
                          {item.title}
                        </span>
                        <span className="block truncate text-[0.64rem] text-[#F4EEDF]/42">
                          {item.label} · {item.caption}
                        </span>
                      </span>
                      <Play className="h-3 w-3 shrink-0 text-[#D9B777]" />
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mv-rule my-4" />

            <button
              type="button"
              onClick={() => openPanorama(film.sceneId)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D9B777]/55 px-4 py-2.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#D9B777] transition-colors hover:bg-[#D9B777] hover:text-[#3F101B]"
            >
              <Orbit className="h-3.5 w-3.5" />
              Ver panorámica 360° de esta parada
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}


function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
