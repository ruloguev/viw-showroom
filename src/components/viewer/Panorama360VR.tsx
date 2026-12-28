"use client";

import {
  Canvas,
  useFrame,
  useLoader,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  ArrowRight,
  Glasses,
  LoaderCircle,
  MousePointer2,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import type { Hotspot, Scene360 } from "@/types/viw.types";

interface Panorama360VRProps {
  scenes: Scene360[];
  activeSceneId: string;
  onSceneChange: (sceneId: string) => void;
  /** Project name used for accessible labels. */
  projectName?: string;
  /** Accent color for markers, labels and interactive states. */
  accent?: string;
  /** Small uppercase label above the 360° heading. */
  eyebrow?: string;
  /** Large heading shown in the overlay. */
  heading?: string;
  /**
   * Replaces the scene thumbnail rail with a slim hint pill. Useful when the
   * viewer shows a single scene (e.g. the Madreceiba house experience), where
   * a full-width thumbnail would cover the panorama.
   */
  compactUI?: boolean;
  /**
   * Standalone single-scene level (e.g. Miravel model home): the heading is
   * the only title — the per-scene name block below it is hidden so the
   * title is not duplicated — and the top-right actions move to the very
   * top so they never overlap the heading on mobile.
   */
  standaloneUI?: boolean;
  /** Optional extra action(s) rendered in the top-right control cluster. */
  extraActions?: React.ReactNode;
  /** When true, the scene rail scrolls horizontally with fixed-width cards. */
  scrollableRail?: boolean;
  /**
   * Shows the viewer's own "Entrar en VR" access. Defaults to true so other
   * projects keep it; a host that already exposes its own single VR entry
   * (or wants exactly one VR access in its UI) can pass false to avoid a
   * duplicated VR button. Exiting an active session stays available.
   */
  showVRButton?: boolean;
  /**
   * Loading/transition cover palette. "wine" is Miravel's dark-wine +
   * gold-glow treatment; "dark" keeps the neutral shared look.
   */
  loadingTheme?: "wine" | "dark";
  /**
   * Ring travel style. "warp" is Miravel's luminous magic teleport;
   * "walk" is a sober architectural push: camera advances toward the
   * ring, a thin accent veil holds while the next panorama loads,
   * and arrival lands facing the direction of travel. No streaks,
   * no flash.
   */
  travelStyle?: "warp" | "walk";
  /** Called when an anchored info tag is tapped. */
  onInfoHotspot?: (sceneId: string, infoId: string) => void;
}

const BASE_FOV = 78;
/**
 * Magic-teleport warp: FOV OPENS past base so the periphery stretches
 * radially (light-speed pull toward the clicked ring) instead of a dark
 * tunnel vignette, which read as video-game damage.
 */
const TRAVEL_WARP_FOV = 98;
/** Widest FOV while holding the luminous stretch on a slow load. */
const TRAVEL_HOLD_FOV = 104;
/** FOV the destination opens with before settling back to base. */
const TRAVEL_ARRIVAL_FOV = 88;
/** Warp stretch duration before landing (or holding). */
const TRAVEL_WARP_MS = 750;
/** Arrival settle duration (golden flash dissipates, FOV eases home). */
const TRAVEL_ARRIVAL_MS = 650;
/** Show a minimal indicator only if the warp hold lasts this long. */
const TRAVEL_SLOW_INDICATOR_MS = 1400;
/** Walk: gentler FOV push and longer advance, like crossing a doorway. */
const WALK_FOV = 82;
const WALK_HOLD_FOV = 84;
const WALK_ARRIVAL_FOV = 80;
const WALK_MS = 1100;
const WALK_ARRIVAL_MS = 800;

function shortestAngleDelta(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

type RotationTarget = {
  yaw: number;
  pitch: number;
};

const PANORAMA_RADIUS = 500;

type XRNavigator = Navigator & {
  xr?: XRSystem;
};

type VRApi = {
  enter: () => Promise<void>;
  exit: () => Promise<void>;
};

function getSceneIndex(scenes: Scene360[], sceneId: string) {
  const index = scenes.findIndex((scene) => scene.id === sceneId);
  return index >= 0 ? index : 0;
}


/**
 * Luminous magic-teleport overlay (2D canvas, DPR capped for mobile).
 * Warp phase: light streaks race radially outward past the camera
 * (light-speed pull) while golden motes spiral into the ring at screen
 * center and a warm glow grows — bright, never a dark damage tunnel.
 * Flash phase: cream-gold bloom that dissipates on arrival.
 */
function MagicWarpOverlay({
  phase,
  slow,
  accent,
}: {
  phase: "warp" | "flash";
  slow: boolean;
  accent: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = parent?.clientWidth ?? window.innerWidth;
    let height = parent?.clientHeight ?? window.innerHeight;
    const resize = () => {
      width = parent?.clientWidth ?? window.innerWidth;
      height = parent?.clientHeight ?? window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    const gold = accent === "#5CE1E6" ? "#D9B777" : accent;
    const start = performance.now();
    // Streaks: angle + radial position, accelerating outward.
    const streaks = Array.from({ length: 90 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: Math.random(),
      speed: 0.55 + Math.random() * 0.9,
      width: 0.6 + Math.random() * 1.6,
    }));
    // Motes: spiral inward toward the ring.
    const motes = Array.from({ length: 46 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.25 + Math.random() * 0.75,
      speed: 0.35 + Math.random() * 0.6,
      size: 0.8 + Math.random() * 2.1,
    }));
    let raf = 0;
    let last = start;
    const draw = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      const elapsed = (now - start) / 1000;
      const cx = width / 2;
      const cy = height / 2;
      const maxR = Math.hypot(cx, cy);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "screen";

      if (phase === "flash") {
        const t = Math.min(1, elapsed / (TRAVEL_ARRIVAL_MS / 1000));
        const alpha = (1 - t) * 0.55;
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
        glow.addColorStop(0, `rgba(244,238,223,${alpha})`);
        glow.addColorStop(0.35, `rgba(217,183,119,${alpha * 0.55})`);
        glow.addColorStop(1, "rgba(217,183,119,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
        if (t < 1) raf = requestAnimationFrame(draw);
        return;
      }

      // Intensity ramps in fast, then holds luminous while loading.
      const intensity = Math.min(1, elapsed / 0.45);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.85);
      glow.addColorStop(0, `rgba(244,238,223,${0.34 * intensity})`);
      glow.addColorStop(0.28, `rgba(217,183,119,${0.20 * intensity})`);
      glow.addColorStop(1, "rgba(217,183,119,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Light streaks racing past, stretched radially.
      ctx.lineCap = "round";
      for (const streak of streaks) {
        streak.radius += dt * streak.speed * (0.35 + streak.radius * 1.9);
        if (streak.radius > 1.08) {
          streak.radius = 0.03 + Math.random() * 0.1;
          streak.angle = Math.random() * Math.PI * 2;
        }
        const r0 = streak.radius * maxR;
        const r1 = r0 + (14 + streak.radius * streak.radius * 190) * intensity;
        const cos = Math.cos(streak.angle);
        const sin = Math.sin(streak.angle);
        ctx.strokeStyle = gold;
        ctx.globalAlpha = Math.min(0.75, streak.radius * 1.1) * intensity;
        ctx.lineWidth = streak.width;
        ctx.beginPath();
        ctx.moveTo(cx + cos * r0, cy + sin * r0);
        ctx.lineTo(cx + cos * r1, cy + sin * r1);
        ctx.stroke();
      }

      // Golden motes spiraling into the ring.
      for (const mote of motes) {
        mote.radius -= dt * mote.speed * 0.55;
        mote.angle += dt * (1.6 + (1 - mote.radius) * 3.2);
        if (mote.radius < 0.04) {
          mote.radius = 0.55 + Math.random() * 0.5;
          mote.angle = Math.random() * Math.PI * 2;
        }
        const r = mote.radius * maxR * 0.62;
        const x = cx + Math.cos(mote.angle) * r;
        const y = cy + Math.sin(mote.angle) * r * 0.82;
        ctx.globalAlpha = (1 - mote.radius) * 0.9 * intensity;
        ctx.fillStyle = "#F4EEDF";
        ctx.shadowColor = gold;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(x, y, mote.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [phase, accent]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      style={{ mixBlendMode: "screen" }}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
      {slow && phase === "warp" ? (
        <div className="absolute inset-x-0 bottom-28 flex items-center justify-center gap-2">
          <span
            className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-[#D9B777]"
            style={{ boxShadow: "0 0 12px #D9B777" }}
          />
          <span className="text-[8px] font-medium uppercase tracking-[0.2em] text-[#F4EEDF]/80">
            Un momento
          </span>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Walk veil: a thin accent-tinted wash that deepens while the camera
 * advances and lifts on arrival. Sober and futuristic — it buys load
 * time without streaks, flash, or a cover card.
 */
function WalkVeil({ phase, accent }: { phase: "warp" | "flash"; accent: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-500 ease-in-out"
      style={{
        opacity: phase === "warp" ? 0.92 : 0,
        background:
          "radial-gradient(ellipse at center, rgba(23,20,17,0.88) 0%, rgba(23,20,17,0.97) 100%)",
      }}
    />
  );
}

export default function Panorama360VR({
  scenes,
  activeSceneId,
  onSceneChange,
  projectName = "Zpyra",
  accent,
  eyebrow = "Vista 03 · Tour inmersivo",
  heading = "360°",
  compactUI = false,
  standaloneUI = false,
  extraActions,
  scrollableRail = false,
  showVRButton = true,
  loadingTheme = "dark",
  travelStyle = "warp",
  onInfoHotspot,
}: Panorama360VRProps) {
  const accentStyle = accent
    ? ({ "--color-viw-accent": accent } as React.CSSProperties)
    : undefined;
  const vrApiRef = useRef<VRApi | null>(null);
  const activeIndex = getSceneIndex(scenes, activeSceneId);
  const activeScene = scenes[activeIndex];
  const rotationTarget = useRef<RotationTarget>({
    yaw: activeScene.initialYaw,
    pitch: 0,
  });
  const dragState = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const dragDistance = useRef(0);
  const transitionTimers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const transitionRaf = useRef<number | null>(null);
  const transitioningRef = useRef(false);
  /** Animated camera FOV target, consumed inside the Canvas. */
  const fovTarget = useRef(BASE_FOV);
  /**
   * Arrival yaw for a point-to-point trip, consumed by the scene-change
   * effect below instead of the destination's default initialYaw.
   */
  const arrivalYawRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [ready, setReady] = useState(false);
  /** Real panorama texture count reported by THREE's loading manager. */
  const [loadProgress, setLoadProgress] = useState<{
    loaded: number;
    total: number;
  } | null>(null);
  /** Destination cover shown while crossfading between panoramas. */
  const [transitionCover, setTransitionCover] = useState<{
    scene: Scene360;
    visible: boolean;
  } | null>(null);
  /**
   * Point-to-point magic warp. `phase: "warp"` = luminous radial stretch
   * toward the clicked ring (never a destination cover, never a dark
   * vignette); `phase: "flash"` = brief golden arrival flash dissipating.
   * `slow` adds a minimal indicator when the destination loads slowly.
   */
  const [travelWarp, setTravelWarp] = useState<{
    phase: "warp" | "flash";
    slow: boolean;
  } | null>(null);
  const [supportsVR, setSupportsVR] = useState(false);
  const [enteringVR, setEnteringVR] = useState(false);
  const [vrActive, setVrActive] = useState(false);
  const [vrError, setVrError] = useState(false);
  const [focusedHotspotId, setFocusedHotspotId] = useState<string | null>(
    null,
  );

  const handleReady = useCallback(() => setReady(true), []);

  const activeInitialYaw = activeScene.initialYaw;
  useEffect(() => {
    rotationTarget.current = {
      yaw: arrivalYawRef.current ?? activeInitialYaw,
      pitch: 0,
    };
    arrivalYawRef.current = null;
  }, [activeSceneId, activeInitialYaw]);

  // Honest loading progress: count panorama textures as THREE finishes
  // them. TextureLoader uses the default loading manager, so its
  // onProgress reports real loaded/total items (no invented percentage).
  useEffect(() => {
    if (ready) return;
    const manager = THREE.DefaultLoadingManager;
    const previous = manager.onProgress;
    manager.onProgress = (_url, loaded, total) => {
      previous?.(_url, loaded, total);
      if (total > 0) {
        setLoadProgress({ loaded: Math.min(loaded, total), total });
      }
    };
    return () => {
      manager.onProgress = previous;
    };
  }, [ready]);

  useEffect(() => {
    if (!scrollableRail) return;
    const rail = railRef.current;
    if (!rail) return;
    const activeThumb = rail.querySelector<HTMLElement>('[aria-current="true"]');
    if (!activeThumb) return;
    const railRect = rail.getBoundingClientRect();
    const thumbRect = activeThumb.getBoundingClientRect();
    const target =
      rail.scrollLeft +
      (thumbRect.left - railRect.left) -
      (railRect.width - thumbRect.width) / 2;
    if (typeof rail.scrollTo === "function") {
      rail.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
    }
  }, [activeSceneId, scrollableRail]);

  useEffect(() => {
    const xr = (navigator as XRNavigator).xr;
    if (!xr?.isSessionSupported) return;

    let mounted = true;
    xr.isSessionSupported("immersive-vr")
      .then((supported) => {
        if (mounted) setSupportsVR(supported);
      })
      .catch(() => {
        if (mounted) setSupportsVR(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    function handlePointerMove(event: PointerEvent) {
      if (!dragState.current.active) return;

      const deltaX = event.clientX - dragState.current.lastX;
      const deltaY = event.clientY - dragState.current.lastY;
      dragState.current.lastX = event.clientX;
      dragState.current.lastY = event.clientY;
      dragDistance.current += Math.abs(deltaX) + Math.abs(deltaY);

      rotationTarget.current.yaw -= deltaX * 0.0044;
      rotationTarget.current.pitch = THREE.MathUtils.clamp(
        rotationTarget.current.pitch - deltaY * 0.0032,
        -0.52,
        0.52,
      );
    }

    function finishDrag() {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      setIsDragging(false);
    }

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
    };
  }, []);

  useEffect(() => {
    return () => {
      transitionTimers.current.forEach(clearTimeout);
      if (transitionRaf.current !== null) {
        cancelAnimationFrame(transitionRaf.current);
      }
    };
  }, []);

  function handlePointerDown(event: React.PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    if (transitioningRef.current) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-ui='true']")) return;

    dragState.current = {
      active: true,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    dragDistance.current = 0;
    setIsDragging(true);
    setHasInteracted(true);
  }

  /**
   * Scene change. Rail/keyboard navigation keeps the normal cover
   * crossfade and the destination's initialYaw.
   *
   * A clicked ring (`viaHotspot`) becomes a magic-teleport warp: the
   * outgoing panorama centers the ring (shortest arc) while FOV opens
   * past base, stretching the periphery radially like light speed, with
   * golden streaks/motes converging on the ring — no dark tunnel
   * vignette (read as damage) and no destination cover (read as a
   * detour). The luminous stretch holds while the destination loads,
   * then a brief golden flash lands directly on the new panorama,
   * facing the direction of travel (calibrated reciprocal ring), and
   * FOV settles home. Reduced-motion and VR skip the warp entirely.
   */
  function transitionToScene(sceneId: string, viaHotspot?: Hotspot) {
    if (sceneId === activeSceneId || transitioningRef.current) return;
    const destination = scenes[getSceneIndex(scenes, sceneId)];
    const origin = activeScene;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const travel = Boolean(viaHotspot) && !reducedMotion && !vrActive;

    transitioningRef.current = true;
    transitionTimers.current.forEach(clearTimeout);
    transitionTimers.current = [];
    const later = (ms: number, fn: () => void) => {
      transitionTimers.current.push(setTimeout(fn, ms));
    };

    const swapScene = () => {
      if (travel) {
        // Calibrated bearing back to the origin, from the destination's
        // own ring for it (position already includes northOffset and any
        // per-destination bearing override). A ring at local angle φ is
        // centered when group yaw = φ, so facing the direction of travel
        // (origin behind you) is φ + π. No reciprocal ring → fall back to
        // the destination's normal initialYaw.
        const backRing = destination.hotspots.find(
          (hotspot) => hotspot.targetSceneId === origin.id,
        );
        if (backRing) {
          const [bx, , bz] = backRing.position;
          arrivalYawRef.current = Math.atan2(bx, -bz) + Math.PI;
        }
        fovTarget.current =
          travelStyle === "walk" ? WALK_ARRIVAL_FOV : TRAVEL_ARRIVAL_FOV;
      }
      onSceneChange(sceneId);
      if (travel) {
        // Land directly: golden flash dissipates, FOV settles home.
        setTravelWarp({ phase: "flash", slow: false });
        const start = performance.now();
        const arrivalFov =
          travelStyle === "walk" ? WALK_ARRIVAL_FOV : TRAVEL_ARRIVAL_FOV;
        const arrivalMs =
          travelStyle === "walk" ? WALK_ARRIVAL_MS : TRAVEL_ARRIVAL_MS;
        const reopen = (now: number) => {
          const t = Math.min(1, (now - start) / arrivalMs);
          fovTarget.current =
            arrivalFov + (BASE_FOV - arrivalFov) * easeInOutCubic(t);
          if (t < 1) {
            transitionRaf.current = requestAnimationFrame(reopen);
          }
        };
        transitionRaf.current = requestAnimationFrame(reopen);
        later(
          travelStyle === "walk" ? WALK_ARRIVAL_MS : TRAVEL_ARRIVAL_MS,
          () => {
            setTravelWarp(null);
            transitioningRef.current = false;
          },
        );
      } else {
        setTransitionCover({ scene: destination, visible: false });
        later(420, () => {
          setTransitionCover(null);
          transitioningRef.current = false;
        });
      }
    };

    if (!travel || !viaHotspot) {
      setTransitionCover({ scene: destination, visible: true });
      later(240, swapScene);
      return;
    }

    // Warp out: center the clicked ring (shortest arc) while FOV opens
    // into a luminous radial stretch. No cover, no dark vignette.
    setTravelWarp({ phase: "warp", slow: false });
    const [hx, hy, hz] = viaHotspot.position;
    const ringYaw = Math.atan2(hx, -hz);
    const ringPitch = THREE.MathUtils.clamp(
      Math.atan2(-hy, Math.hypot(hx, hz)),
      -0.35,
      0.35,
    );
    const fromYaw = rotationTarget.current.yaw;
    const yawDelta = shortestAngleDelta(fromYaw, ringYaw);
    const fromPitch = rotationTarget.current.pitch;
    const start = performance.now();
    let warpDone = false;
    let destinationReady = false;
    let landed = false;

    const land = () => {
      if (landed || !warpDone || !destinationReady) return;
      landed = true;
      swapScene();
    };

    // Hold the warp until the destination panorama is actually loaded.
    // Textures are normally preloaded, so this resolves from cache; on a
    // slow network the luminous stretch holds instead of a cover.
    const preload = new window.Image();
    const markReady = () => {
      destinationReady = true;
      land();
    };
    preload.onload = () => {
      if (typeof preload.decode === "function") {
        preload.decode().then(markReady).catch(markReady);
      } else {
        markReady();
      }
    };
    preload.onerror = markReady;
    preload.src = destination.image;

    // Minimal indicator only if the hold drags on.
    later(TRAVEL_SLOW_INDICATOR_MS, () => {
      if (!landed) {
        setTravelWarp((warp) => (warp ? { ...warp, slow: true } : warp));
      }
    });

    const walk = travelStyle === "walk";
    const pushMs = walk ? WALK_MS : TRAVEL_WARP_MS;
    const pushFov = walk ? WALK_FOV : TRAVEL_WARP_FOV;
    const holdFov = walk ? WALK_HOLD_FOV : TRAVEL_HOLD_FOV;
    const pushIn = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / pushMs);
      const eased = easeInOutCubic(t);
      rotationTarget.current = {
        yaw: fromYaw + yawDelta * eased,
        // Walk keeps the camera level: pitching toward the ring read
        // as a strange turn. Warp keeps its dive toward the ring.
        pitch: walk
          ? fromPitch + (0 - fromPitch) * eased
          : fromPitch + (ringPitch - fromPitch) * eased,
      };
      if (t < 1) {
        fovTarget.current = BASE_FOV + (pushFov - BASE_FOV) * eased;
        transitionRaf.current = requestAnimationFrame(pushIn);
        return;
      }
      warpDone = true;
      land();
      if (!landed) {
        // Holding: keep stretching very slowly, light held open.
        const holdStart = performance.now();
        const hold = (holdNow: number) => {
          if (landed) return;
          const holdT = Math.min(1, (holdNow - holdStart) / 2400);
          fovTarget.current =
            pushFov + (holdFov - pushFov) * easeInOutCubic(holdT);
          if (holdT < 1) {
            transitionRaf.current = requestAnimationFrame(hold);
          }
        };
        transitionRaf.current = requestAnimationFrame(hold);
      }
    };
    transitionRaf.current = requestAnimationFrame(pushIn);
  }

  function resetView() {
    const currentScene = scenes[getSceneIndex(scenes, activeSceneId)];
    rotationTarget.current = {
      yaw: currentScene.initialYaw,
      pitch: 0,
    };
  }

  async function enterVR() {
    setVrError(false);
    setEnteringVR(true);
    try {
      const api = vrApiRef.current;
      if (!api) {
        throw new Error(
          "El visor 360° todavía se está preparando. Intenta de nuevo en un momento.",
        );
      }
      await api.enter();
    } catch (error) {
      console.error("[viw] No se pudo iniciar la sesión XR", error);
      setVrError(true);
    } finally {
      setEnteringVR(false);
    }
  }

  async function exitVR() {
    try {
      await vrApiRef.current?.exit();
    } catch (error) {
      console.error("[viw] No se pudo cerrar la sesión XR", error);
    }
  }

  const isWine = loadingTheme === "wine";
  const coverBg = isWine ? "#2B0D15" : "#171815";
  const glowAccent = accent ?? "#5CE1E6";
  const loadPct = loadProgress
    ? Math.round((loadProgress.loaded / loadProgress.total) * 100)
    : null;

  return (
    <section
      className={`relative h-full w-full select-none overflow-hidden bg-[#171815] ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      onPointerDown={handlePointerDown}
      style={{ touchAction: "none", ...accentStyle }}
      aria-label={`Tour virtual 360 grados de ${projectName}`}
    >
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform:
            travelWarp?.phase === "warp" ? "scale(1.14)" : "scale(1)",
          filter:
            travelWarp?.phase === "warp"
              ? "blur(1.6px) saturate(1.18) brightness(1.06)"
              : "blur(0px) saturate(1) brightness(1)",
          transition:
            travelWarp?.phase === "warp"
              ? `transform ${TRAVEL_WARP_MS}ms cubic-bezier(0.55,0,0.85,0.36), filter ${TRAVEL_WARP_MS}ms ease-in`
              : `transform ${TRAVEL_ARRIVAL_MS}ms cubic-bezier(0.16,1,0.3,1), filter ${TRAVEL_ARRIVAL_MS}ms ease-out`,
        }}
      >
        <Canvas
          camera={{ position: [0, 0, 0], fov: BASE_FOV, near: 0.05, far: 2000 }}
          dpr={[1, 1.75]}
          flat
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.setClearColor("#171815", 1);
          }}
        >
          <color attach="background" args={["#171815"]} />
          <VRBridge apiRef={vrApiRef} onActiveChange={setVrActive} />
          <Suspense fallback={null}>
            <PanoramaScene
              scenes={scenes}
              activeIndex={activeIndex}
              rotationTarget={rotationTarget}
              dragDistance={dragDistance}
              onNavigate={transitionToScene}
              fovTarget={fovTarget}
              onReady={handleReady}
              accent={accent}
              focusedHotspotId={focusedHotspotId}
              onInfoHotspot={onInfoHotspot}
            />
          </Suspense>
        </Canvas>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-72 bg-gradient-to-b from-[#242321]/85 via-[#242321]/35 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[440px] bg-gradient-to-r from-[#101210]/55 via-[#101210]/15 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-64 bg-gradient-to-t from-[#101210]/85 via-[#101210]/25 to-transparent" />

      <div
        className={`pointer-events-none absolute z-20 text-shadow-soft ${
          standaloneUI
            ? "left-4 top-[68px] max-w-[86%] md:left-[104px] md:top-[112px] md:max-w-[68%] lg:left-[116px] lg:top-[122px]"
            : "left-4 top-[91px] max-w-[68%] md:left-[104px] md:top-[112px] lg:left-[116px] lg:top-[122px]"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-viw-accent/70" />
          <p className="text-[8px] font-medium uppercase tracking-[0.22em] text-white/55">
            {eyebrow}
          </p>
        </div>

        <div className="mt-3 flex items-end gap-3">
          <span
            className={`font-display font-medium leading-[0.95] tracking-[-0.065em] text-white/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] ${
              standaloneUI
                ? "text-[clamp(1.85rem,9vw,4.7rem)]"
                : "text-[clamp(2.45rem,4.7vw,4.7rem)] leading-[0.9]"
            }`}
          >
            {heading}
          </span>
          <div className="mb-1 hidden items-center gap-2 rounded-full border border-white/12 bg-black/15 px-2.5 py-1.5 backdrop-blur-sm sm:flex">
            <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-viw-accent" />
            <span className="text-[7px] font-medium uppercase tracking-[0.16em] text-white/45">
              Panorama navegable
            </span>
          </div>
        </div>

        {!standaloneUI ? (
          <div className="mt-4 border-l border-white/15 pl-3">
            <p className="text-[8px] font-medium uppercase tracking-[0.16em] text-viw-accent/85">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(scenes.length).padStart(2, "0")} · {activeScene.shortName}
            </p>
            <h1 className="mt-1.5 font-display text-[19px] font-medium tracking-[-0.035em] text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-[24px]">
              {activeScene.name}
            </h1>
            <p className="mt-1.5 hidden max-w-[270px] text-[9px] leading-[1.65] text-white/50 lg:block">
              {activeScene.caption}
            </p>
          </div>
        ) : null}
      </div>

      <div
        data-ui="true"
        className={`absolute z-30 flex items-center gap-1.5 ${
          standaloneUI
            ? "right-3 top-4 md:right-5 md:top-[112px]"
            : "right-3 top-[88px] md:right-5 md:top-[112px]"
        }`}
      >
        {extraActions}
        {(showVRButton && supportsVR) || vrActive ? (
          <button
            type="button"
            onClick={vrActive ? exitVR : enterVR}
            disabled={enteringVR}
            className="viw-glass flex h-9 items-center gap-2 rounded-full px-3 text-[8px] font-medium uppercase tracking-[0.1em] text-viw-text/70 transition-colors hover:border-viw-accent/30 hover:text-viw-accent disabled:opacity-50"
          >
            {enteringVR ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Glasses className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {enteringVR
                ? "Conectando"
                : vrActive
                  ? "Salir de VR"
                  : "Entrar en VR"}
            </span>
            <span className="sm:hidden">VR</span>
          </button>
        ) : null}
        <button
          type="button"
          onClick={resetView}
          className="viw-glass flex h-9 w-9 items-center justify-center rounded-full text-viw-text/55 transition-colors hover:border-viw-accent/30 hover:text-viw-accent"
          aria-label="Centrar vista"
          title="Centrar vista"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {vrError ? (
        <div
          data-ui="true"
          className="absolute right-3 top-[132px] z-30 rounded-xl border border-status-reserved/25 bg-[#242321]/75 px-3 py-2 text-[8px] text-status-reserved/90 backdrop-blur-xl md:right-5 md:top-[158px]"
        >
          No fue posible iniciar WebXR en este dispositivo.
        </div>
      ) : null}

      <div
        data-ui="true"
        className="absolute inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-[640px] md:bottom-5"
      >
        {compactUI ? (
          <div className="flex justify-center">
            <div className="viw-glass flex items-center gap-2.5 rounded-full px-3.5 py-2">
              <MousePointer2 className="h-3 w-3 text-white/30" />
              <span className="text-[7px] font-medium uppercase tracking-[0.15em] text-white/42">
                Arrastra para mirar
              </span>
              <span className="h-3 w-px bg-white/15" />
              <span className="text-[7px] font-medium uppercase tracking-[0.12em] text-viw-accent/85">
                {activeScene.shortName}
              </span>
            </div>
          </div>
        ) : (
          <>
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="flex items-center gap-1.5 text-[7px] font-medium uppercase tracking-[0.15em] text-white/32">
            <MousePointer2 className="h-3 w-3 text-white/25" />
            Arrastra para mirar
          </p>
          <p className="text-[7px] font-medium uppercase tracking-[0.15em] text-white/25">
            {activeScene.shortName} ·{" "}
            {activeScene.hotspots.length > 0
              ? `${activeScene.hotspots.length} conexiones`
              : "Panorama inmersivo"}
          </p>
        </div>

        <div
          ref={railRef}
          className={`viw-glass flex items-stretch gap-1 rounded-[18px] p-1.5 ${
            scrollableRail
              ? "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              : ""
          }`}
        >
          {scenes.map((scene, index) => {
            const isActive = scene.id === activeSceneId;

            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => transitionToScene(scene.id)}
                aria-current={isActive ? "true" : undefined}
                aria-label={`Ir a ${scene.name}`}
                className={`group relative overflow-hidden rounded-[12px] border p-1 text-left transition-all duration-300 ${
                  scrollableRail
                    ? "w-[72px] shrink-0 md:w-[86px]"
                    : "min-w-0 flex-1"
                } ${
                  isActive
                    ? "border-viw-accent/35 bg-viw-accent/[0.08]"
                    : "border-transparent hover:bg-white/[0.045]"
                }`}
              >
                <div className="relative aspect-[16/8] overflow-hidden rounded-[8px]">
                  <Image
                    src={scene.cover ?? scene.image}
                    alt={scene.name}
                    fill
                    sizes="160px"
                    className={`object-cover transition-all duration-700 ${
                      isActive
                        ? "opacity-90"
                        : "opacity-52 group-hover:opacity-75"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                  <span className="absolute left-1.5 top-1.5 rounded bg-black/35 px-1 py-0.5 font-display text-[6px] font-medium text-white/55 backdrop-blur-sm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {isActive ? (
                    <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-viw-accent shadow-[0_0_8px_rgba(92,225,230,0.9)]" />
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-1 px-0.5 pb-0.5 pt-1.5">
                  <span
                    className={`truncate text-[8px] font-medium tracking-[-0.01em] ${
                      isActive ? "text-viw-accent" : "text-white/40"
                    }`}
                  >
                    {scene.shortName}
                  </span>
                  {isActive ? (
                    <ArrowRight className="h-2.5 w-2.5 shrink-0 text-viw-accent/60" />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
          </>
        )}
      </div>

      <div
        data-ui="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${
          hasInteracted ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="viw-glass flex items-center gap-2 rounded-full px-4 py-2.5 shadow-2xl">
          <MousePointer2 className="h-3.5 w-3.5 text-viw-accent" />
          <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-white/75">
            Arrastra para explorar en 360°
          </span>
        </div>
      </div>

      {/* Magic-teleport warp: golden light streaks + motes converging on
          the clicked ring, then a brief cream-gold arrival flash. No
          dark vignette, no destination cover. */}
      {travelWarp ? (
        travelStyle === "walk" ? (
          <WalkVeil phase={travelWarp.phase} accent={glowAccent} />
        ) : (
          <MagicWarpOverlay
            phase={travelWarp.phase}
            slow={travelWarp.slow}
            accent={glowAccent}
          />
        )
      ) : null}

      {/* Transition cover: destination still crossfades over the panorama
          instead of a black flash; rail/keyboard navigation only. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-40 transition-opacity duration-300 ${
          transitionCover?.visible ? "opacity-100" : "opacity-0"
        }`}
        style={{ background: coverBg }}
      >
        {transitionCover?.scene.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={transitionCover.scene.cover}
            alt=""
            draggable={false}
            className="h-full w-full scale-105 object-cover opacity-80"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background: isWine
              ? "linear-gradient(to top, rgba(43,13,21,0.88), rgba(43,13,21,0.25) 55%, rgba(43,13,21,0.55))"
              : "linear-gradient(to top, rgba(15,16,14,0.85), rgba(15,16,14,0.25) 55%, rgba(15,16,14,0.5))",
          }}
        />
      </div>

      {/* Initial loading: static cover of the stop, gold glow progress bar
          over dark wine, honest texture count. Never a bare dark screen. */}
      <div
        role={ready ? undefined : "status"}
        aria-live={ready ? undefined : "polite"}
        aria-hidden={ready}
        className={`pointer-events-none absolute inset-0 z-50 overflow-hidden transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        style={{ background: coverBg }}
      >
        {activeScene.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeScene.cover}
            alt=""
            draggable={false}
            className="animate-slow-zoom absolute inset-0 h-full w-full object-cover opacity-75"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background: isWine
              ? "linear-gradient(to top, rgba(43,13,21,0.94) 8%, rgba(43,13,21,0.35) 52%, rgba(43,13,21,0.62))"
              : "linear-gradient(to top, rgba(23,24,21,0.94) 8%, rgba(23,24,21,0.35) 52%, rgba(23,24,21,0.62))",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-6 pb-16 text-center">
          <p
            className="text-[8px] font-bold uppercase tracking-[0.22em]"
            style={{ color: glowAccent }}
          >
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(scenes.length).padStart(2, "0")} · {activeScene.shortName}
          </p>
          <p className="font-display text-[20px] font-medium tracking-[-0.03em] text-white/90">
            {activeScene.name}
          </p>
          <div
            role="progressbar"
            aria-label="Carga del recorrido 360"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={loadPct ?? undefined}
            className="relative h-[3px] w-[min(320px,72vw)] overflow-hidden rounded-full bg-white/14"
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ease-out"
              style={{
                width: loadPct !== null ? `${loadPct}%` : "38%",
                background: `linear-gradient(90deg, ${glowAccent}99, ${glowAccent}, #FFF3D6)`,
                boxShadow: `0 0 14px ${glowAccent}, 0 0 4px ${glowAccent}`,
              }}
            >
              <span className="absolute inset-0 animate-pulse bg-white/35" />
            </div>
            {loadPct === null ? (
              <span className="absolute inset-y-0 w-1/3 animate-[panoramaShimmer_1.4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            ) : null}
          </div>
          <style>{`@keyframes panoramaShimmer { from { transform: translateX(-110%);} to { transform: translateX(320%);} }`}</style>
          <p className="text-[8px] font-medium uppercase tracking-[0.18em] text-white/45">
            {loadProgress
              ? `Cargando panoramas · ${loadProgress.loaded}/${loadProgress.total}`
              : "Preparando recorrido inmersivo"}
          </p>
        </div>
      </div>

      {activeScene.hotspots.some(
        (hotspot) => hotspot.labelVisibility === "hover",
      ) ? (
        <div
          data-ui="true"
          className="absolute left-1/2 top-[76px] z-30 flex -translate-x-1/2 gap-1.5 md:top-[100px]"
        >
          {activeScene.hotspots
            .filter((hotspot) => hotspot.labelVisibility === "hover")
            .map((hotspot) => (
              <button
                key={hotspot.id}
                type="button"
                onFocus={() => setFocusedHotspotId(hotspot.id)}
                onBlur={() => setFocusedHotspotId(null)}
                onClick={() => transitionToScene(hotspot.targetSceneId, hotspot)}
                className="sr-only rounded-full border border-[#D9B777]/70 bg-[#3F101B]/92 px-3 py-1.5 text-[10px] font-semibold text-[#F4EEDF] backdrop-blur-md focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-[#D9B777]"
              >
                Ir a {hotspot.label}
              </button>
            ))}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Escena actual: {activeScene.name}. {activeScene.caption}
      </p>
    </section>
  );
}

function VRBridge({
  apiRef,
  onActiveChange,
}: {
  apiRef: { current: VRApi | null };
  onActiveChange: (active: boolean) => void;
}) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    let session: XRSession | null = null;
    let disposed = false;

    async function enter() {
      const xr = (navigator as XRNavigator).xr;
      if (!xr?.requestSession) {
        throw new Error("WebXR no está disponible en este dispositivo.");
      }
      if (gl.xr.isPresenting) return;

      let referenceSpaceType: XRReferenceSpaceType = "local-floor";
      let nextSession: XRSession;

      try {
        nextSession = await xr.requestSession("immersive-vr", {
          requiredFeatures: ["local-floor"],
        });
      } catch (error) {
        // Some runtimes expose immersive-vr without local-floor. A "local"
        // reference space is always available for immersive sessions and is
        // enough for a static 360° panorama.
        if (
          !(error instanceof DOMException) ||
          error.name !== "NotSupportedError"
        ) {
          throw error;
        }
        referenceSpaceType = "local";
        nextSession = await xr.requestSession("immersive-vr");
      }

      if (disposed) {
        await nextSession.end().catch(() => {});
        return;
      }

      session = nextSession;
      gl.xr.enabled = true;
      gl.xr.setReferenceSpaceType(referenceSpaceType);

      try {
        await gl.xr.setSession(nextSession);
      } catch (error) {
        await nextSession.end().catch(() => {});
        session = null;
        throw error;
      }

      onActiveChange(true);
      nextSession.addEventListener(
        "end",
        () => {
          session = null;
          if (!disposed) onActiveChange(false);
        },
        { once: true },
      );
    }

    async function exit() {
      if (session) {
        await session.end().catch(() => {});
      }
    }

    apiRef.current = { enter, exit };

    return () => {
      disposed = true;
      apiRef.current = null;
      const activeSession = gl.xr.getSession();
      if (activeSession) void activeSession.end().catch(() => {});
    };
  }, [apiRef, gl, onActiveChange]);

  return null;
}

function PanoramaScene({
  scenes,
  activeIndex,
  rotationTarget,
  dragDistance,
  onNavigate,
  fovTarget,
  onReady,
  accent,
  focusedHotspotId,
  onInfoHotspot,
}: {
  scenes: Scene360[];
  activeIndex: number;
  rotationTarget: { current: RotationTarget };
  dragDistance: { current: number };
  onNavigate: (sceneId: string, viaHotspot?: Hotspot) => void;
  fovTarget: { current: number };
  onReady: () => void;
  accent?: string;
  focusedHotspotId?: string | null;
  onInfoHotspot?: (sceneId: string, infoId: string) => void;
}) {
  const desktopGroup = useRef<THREE.Group>(null);
  const immersiveSphere = useRef<THREE.Mesh>(null);
  const textures = useLoader(
    THREE.TextureLoader,
    scenes.map((scene) => scene.image),
  ) as THREE.Texture[];

  useEffect(() => {
    textures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.minFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
    });
    onReady();
  }, [textures, onReady]);

  useFrame(({ gl, camera }, delta) => {
    const isImmersive = gl.xr.isPresenting;

    // Point-to-point travel zoom (flat screen only; never touch the XR
    // camera). The parent animates fovTarget; ease toward it here.
    if (!isImmersive && camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(
        camera.fov,
        fovTarget.current,
        1 - Math.exp(-10 * delta),
      );
      if (Math.abs(nextFov - camera.fov) > 0.01) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    // Desktop: the panorama (and its hotspots) rotates around the fixed camera.
    if (desktopGroup.current) {
      desktopGroup.current.visible = !isImmersive;
      const easing = 1 - Math.exp(-9 * delta);
      desktopGroup.current.rotation.y = THREE.MathUtils.lerp(
        desktopGroup.current.rotation.y,
        rotationTarget.current.yaw,
        easing,
      );
      desktopGroup.current.rotation.x = THREE.MathUtils.lerp(
        desktopGroup.current.rotation.x,
        rotationTarget.current.pitch,
        easing,
      );
    }

    // Immersive VR: a huge sphere follows the headset so the viewer is always
    // at its exact center, with no exterior geometry in sight.
    if (immersiveSphere.current) {
      immersiveSphere.current.visible = isImmersive;
      if (isImmersive) {
        // Follow the real XR headset camera, not the flat-screen camera.
        const xrCamera = gl.xr.getCamera();
        (xrCamera ?? camera).getWorldPosition(immersiveSphere.current.position);
        immersiveSphere.current.rotation.set(
          0,
          rotationTarget.current.yaw - Math.PI / 2,
          0,
        );
      }
    }
  });

  const activeScene = scenes[activeIndex] ?? scenes[0];
  const accentRgb = accentToRgb(accent);

  return (
    <>
      <group ref={desktopGroup}>
        <mesh
          scale={[-1, 1, 1]}
          rotation={[0, -Math.PI / 2, 0]}
          renderOrder={-1}
        >
          <sphereGeometry args={[50, 72, 48]} />
          <meshBasicMaterial
            map={textures[activeIndex]}
            side={THREE.BackSide}
            toneMapped={false}
          />
        </mesh>

        {activeScene.hotspots.map((hotspot, index) => (
          <SceneHotspot
            key={`${activeScene.id}-${hotspot.id}`}
            hotspot={hotspot}
            index={index}
            dragDistance={dragDistance}
            onNavigate={onNavigate}
            accent={accent}
            accentRgb={accentRgb}
            forceHovered={focusedHotspotId === hotspot.id}
            siblings={activeScene.hotspots}
          />
        ))}

        {(activeScene.infoHotspots ?? []).map((info) => (
          <InfoTag
            key={`${activeScene.id}-${info.id}`}
            info={info}
            accent={accent ?? "#E3A857"}
            dragDistance={dragDistance}
            onSelect={() => onInfoHotspot?.(activeScene.id, info.id)}
          />
        ))}
      </group>

      <mesh
        ref={immersiveSphere}
        visible={false}
        scale={[-1, 1, 1]}
        renderOrder={-1}
        frustumCulled={false}
      >
        <sphereGeometry args={[PANORAMA_RADIUS, 60, 40]} />
        <meshBasicMaterial
          map={textures[activeIndex]}
          side={THREE.DoubleSide}
          toneMapped={false}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

/**
 * Anchored info tag ("hot tag"): a small floating pill fixed to a
 * visible spot in the space, distinct from the floor aureole used to
 * walk. Hint line on top ("Clic o tap"), label below; tap inspects.
 */
function InfoTag({
  info,
  accent,
  dragDistance,
  onSelect,
}: {
  info: { id: string; label: string; hint?: string; position: [number, number, number] };
  accent: string;
  dragDistance: { current: number };
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const spriteRef = useRef<THREE.Sprite>(null);
  useFrame(({ clock }) => {
    if (!spriteRef.current) return;
    // HUD sign breathing: gentle pulse so the tag catches the eye
    // without radar effects; hover steadies it larger.
    const pulse = hovered ? 1 : 1 + Math.sin(clock.elapsedTime * 2.2) * 0.045;
    const base = hovered ? 3.35 : 3.15;
    spriteRef.current.scale.set(base * pulse, base * 0.375 * pulse, 1);
  });
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, 640, 192);
      // pill
      const x = 40, y = 44, w = 560, h = 104, r = 52;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = "rgba(23,19,16,0.82)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = accent;
      ctx.stroke();
      // i badge
      ctx.beginPath();
      ctx.arc(x + 52, y + h / 2, 30, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#1E1A17";
      ctx.font = "900 40px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("i", x + 52, y + h / 2 + 2);
      // hint + label
      ctx.textAlign = "left";
      ctx.fillStyle = accent;
      ctx.font = "700 25px sans-serif";
      ctx.fillText((info.hint ?? "Clic o tap").toUpperCase(), x + 102, y + 36);
      ctx.fillStyle = "#F2ECE3";
      let fontSize = 38;
      ctx.font = `700 ${fontSize}px sans-serif`;
      while (ctx.measureText(info.label).width > w - 130 && fontSize > 24) {
        fontSize -= 2;
        ctx.font = `700 ${fontSize}px sans-serif`;
      }
      ctx.fillText(info.label, x + 102, y + 76);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [info.label, info.hint, accent]);

  return (
    <sprite
      ref={spriteRef}
      position={info.position}
      scale={[3.15, 0.95, 1]}
      renderOrder={5}
      onPointerMove={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (dragDistance.current > 8) return;
        onSelect();
      }}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}

function SceneHotspot({
  hotspot,
  index,
  dragDistance,
  onNavigate,
  accent,
  accentRgb,
  forceHovered = false,
  siblings = [],
}: {
  hotspot: Hotspot;
  index: number;
  dragDistance: { current: number };
  onNavigate: (sceneId: string, viaHotspot?: Hotspot) => void;
  accent?: string;
  accentRgb: string;
  forceHovered?: boolean;
  siblings?: Hotspot[];
}) {
  const group = useRef<THREE.Group>(null);
  const aureole = useRef<THREE.Group>(null);
  const ringMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const labelMaterial = useRef<THREE.SpriteMaterial>(null);
  const [pointerHovered, setPointerHovered] = useState(false);
  const hovered = pointerHovered || forceHovered;
  const isMiravel = hotspot.variant === "miravel";
  const labelOnHoverOnly = hotspot.labelVisibility === "hover";
  // Apparent-size compensation, deliberately partial: scale the
  // Miravel marker with its horizontal ground radius (9–16.5, see
  // miravel-hotspots.ts) using a softened exponent, so far destinations
  // stay readable without near ones growing enough to cover them.
  // The 0.84 base makes the resting aureole ~15–20% smaller overall,
  // so it integrates into the scene instead of competing with it.
  // Reference radius 12.
  const horizontalRadius = Math.hypot(hotspot.position[0], hotspot.position[2]);
  const distanceScale = isMiravel
    ? 0.84 *
      THREE.MathUtils.clamp(Math.pow(horizontalRadius / 12, 0.8), 0.88, 1.3)
    : 1;

  // Vertical stagger by depth: farther destinations float a little
  // higher and nearer ones a little lower, so aureoles sharing a
  // bearing separate on screen instead of covering each other.
  const depthLift = isMiravel
    ? -0.18 +
      THREE.MathUtils.clamp((horizontalRadius - 9) / 7.5, 0, 1) * 0.6
    : 0;

  const markerTexture = useMemo(
    () => (isMiravel ? null : createMarkerTexture(accentRgb, hotspot.variant)),
    [accentRgb, hotspot.variant, isMiravel],
  );
  const label = useMemo(
    () =>
      createLabelTexture(hotspot.label, accent, accentRgb, hotspot.variant),
    [hotspot.label, accent, accentRgb, hotspot.variant],
  );

  useFrame(({ camera, clock }, delta) => {
    if (!group.current) return;
    if (isMiravel && aureole.current) {
      // Floating aureole facing the camera (billboard) with a soft
      // elliptical squash (scaleY 0.55) for perspective, barely bobbing
      // above its calibrated ground point, staggered by index so
      // neighbouring rings do not move in lockstep. No radar pulse;
      // the motion stays subtle so the scene keeps the protagonism.
      aureole.current.lookAt(camera.position);
      aureole.current.position.y =
        0.36 +
        depthLift +
        Math.sin(clock.elapsedTime * 1.3 + index * 1.7) * 0.055;
    }
    const targetScale = isMiravel
      ? distanceScale * (hovered ? 1.14 : 1)
      : hovered
        ? 1.16
        : 1;
    const nextScale = THREE.MathUtils.lerp(
      group.current.scale.x,
      targetScale,
      1 - Math.exp(-10 * delta),
    );
    group.current.scale.setScalar(nextScale);
    // The Miravel ground point stays anchored to its calibrated
    // position; only the aureole above it floats. The default sprite
    // marker keeps its gentle float.
    group.current.position.y = isMiravel
      ? hotspot.position[1]
      : hotspot.position[1] + Math.sin(clock.elapsedTime * 1.45 + index) * 0.075;

    if (ringMaterial.current) {
      // Discreet but alive at rest: a slow breathing wink in opacity,
      // staggered by index. Fully lit only on hover/focus.
      ringMaterial.current.opacity = hovered
        ? 1
        : 0.66 + Math.sin(clock.elapsedTime * 1.6 + index * 1.7) * 0.05;
    }

    if (labelMaterial.current) {
      const targetOpacity = !labelOnHoverOnly || hovered ? 1 : 0;
      labelMaterial.current.opacity = THREE.MathUtils.lerp(
        labelMaterial.current.opacity,
        targetOpacity,
        1 - Math.exp(-12 * delta),
      );
    }
  });

  useEffect(() => {
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  // Fair selection among overlapping Miravel aureoles: the winner is
  // the intersected ring whose centre is angularly closest to the
  // cursor ray, not merely the nearest hit disc. Losers do not stop
  // propagation, so the ring behind stays selectable on its visible
  // part. Non-Miravel markers keep the original behaviour.
  const isSelectionWinner = (event: ThreeEvent<MouseEvent>) => {
    if (!isMiravel || !group.current?.parent) return true;
    const intersectedIds = new Set(
      event.intersections
        .map((hit) => hit.object.userData.hotspotId as string | undefined)
        .filter(Boolean),
    );
    if (intersectedIds.size <= 1) return true;
    const parent = group.current.parent;
    let winnerId = hotspot.id;
    let winnerAngle = Infinity;
    for (const sibling of siblings) {
      if (sibling.variant !== "miravel" || !intersectedIds.has(sibling.id)) {
        continue;
      }
      const siblingRadius = Math.hypot(
        sibling.position[0],
        sibling.position[2],
      );
      const siblingLift =
        -0.18 +
        THREE.MathUtils.clamp((siblingRadius - 9) / 7.5, 0, 1) * 0.6;
      const centre = parent.localToWorld(
        new THREE.Vector3(
          sibling.position[0],
          sibling.position[1] + 0.36 + siblingLift,
          sibling.position[2],
        ),
      );
      const angle =
        event.ray.distanceToPoint(centre) /
        Math.max(event.ray.origin.distanceTo(centre), 0.001);
      if (angle < winnerAngle) {
        winnerAngle = angle;
        winnerId = sibling.id;
      }
    }
    return winnerId === hotspot.id;
  };

  return (
    <group
      ref={group}
      position={hotspot.position}
      scale={distanceScale}
      onPointerMove={(event) => {
        if (!isSelectionWinner(event)) {
          setPointerHovered(false);
          return;
        }
        event.stopPropagation();
        setPointerHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setPointerHovered(false);
        document.body.style.cursor = "";
      }}
      onClick={(event) => {
        if (!isSelectionWinner(event)) return;
        event.stopPropagation();
        if (dragDistance.current > 8) return;
        onNavigate(hotspot.targetSceneId, hotspot);
      }}
    >
      {isMiravel ? (
        <MiravelFloatingAureole
          aureoleRef={aureole}
          ringMaterialRef={ringMaterial}
          hovered={hovered}
          index={index}
          hotspotId={hotspot.id}
          depthLift={depthLift}
        />
      ) : markerTexture ? (
        <sprite scale={[1.25, 1.25, 1]} renderOrder={2}>
          <spriteMaterial
            map={markerTexture}
            transparent
            opacity={hovered ? 1 : 0.88}
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ) : null}
      <sprite
        raycast={isMiravel ? () => null : undefined}
        position={[0, isMiravel ? 0.82 + depthLift : -0.82, 0]}
        scale={[
          label.aspect * (isMiravel ? 0.62 : 0.58),
          isMiravel ? 0.62 : 0.58,
          1,
        ]}
        renderOrder={4}
      >
        <spriteMaterial
          ref={labelMaterial}
          map={label.texture}
          transparent
          opacity={labelOnHoverOnly ? 0 : 1}
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

function accentToRgb(accent?: string) {
  if (!accent) return "92, 225, 230";
  const normalized = accent.replace("#", "").trim();
  if (normalized.length === 3) {
    const [r, g, b] = normalized.split("");
    return `${parseInt(r + r, 16)}, ${parseInt(g + g, 16)}, ${parseInt(b + b, 16)}`;
  }
  if (normalized.length === 6) {
    return `${parseInt(normalized.slice(0, 2), 16)}, ${parseInt(
      normalized.slice(2, 4),
      16,
    )}, ${parseInt(normalized.slice(4, 6), 16)}`;
  }
  return "92, 225, 230";
}

/**
 * Miravel marker: a floating aureole facing the camera, like the
 * original ring marker but with a soft elliptical squash (scaleY
 * 0.55) so it keeps a perspective feel instead of reading as a flat
 * radar circle, while staying readable from pitch -2 to Terraza's
 * -15. Ochre gold #D9B777 ring with a subtle cream #F4EEDF outer
 * edge, very light translucent wine centre, inner hairline and centre
 * point, faint breathing glow, a short inner arc drifting slowly
 * around the hairline and a barely-there staggered bob above the
 * calibrated ground point. No radar/pulse effect. At rest it stays
alive with that wink, discreet
 * discreet so the scene keeps the protagonism; on hover/focus the
 * ring and glow brighten to cream, as if lit, and the whole marker
 * scales up slightly (see SceneHotspot). The marker is scaled by its
 * horizontal radius with partial compensation, and destinations
 * separate in depth by real map distance, so neighbouring aureoles
 * read apart instead of stacking. Outer diameter 1.20 local units
 * before distance scaling (about 15-20% smaller apparent size
 * overall). All layers ignore depth; renderOrder keeps the tooltip
 * on top.
 */
function MiravelFloatingAureole({
  aureoleRef,
  ringMaterialRef,
  hovered,
  index,
  hotspotId,
  depthLift,
}: {
  aureoleRef: { current: THREE.Group | null };
  ringMaterialRef: { current: THREE.MeshBasicMaterial | null };
  hovered: boolean;
  index: number;
  hotspotId: string;
  depthLift: number;
}) {
  const glowMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const arc = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    // Resting wink, magic-ring style: the glow breathes slowly and a
    // short inner arc drifts around the hairline. No radar sweep, no
    // expanding pulse; hover simply lights it cream and steadier.
    if (glowMaterial.current) {
      glowMaterial.current.opacity = hovered
        ? 0.34
        : 0.075 + Math.sin(clock.elapsedTime * 1.6 + index * 1.7) * 0.028;
    }
    if (arc.current) {
      arc.current.rotation.z -= delta * (hovered ? 0.12 : 0.22);
    }
  });
  const layer = {
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  } as const;
  const ringColor = hovered ? "#F4EEDF" : "#D9B777";

  return (
    <group ref={aureoleRef} position={[0, 0.36 + depthLift, 0]} scale={[1, 0.55, 1]}>
      {/* Soft glow, brighter and cream when lit */}
      <mesh raycast={() => null} renderOrder={1}>
        <circleGeometry args={[0.72, 48]} />
        <meshBasicMaterial
          ref={glowMaterial}
          color={ringColor}
          opacity={0.075}
          blending={THREE.AdditiveBlending}
          {...layer}
        />
      </mesh>
      {/* Very light translucent wine centre */}
      <mesh raycast={() => null} position={[0, 0, 0.01]} renderOrder={1}>
        <circleGeometry args={[0.53, 48]} />
        <meshBasicMaterial
          color="#3F101B"
          opacity={hovered ? 0.1 : 0.12}
          {...layer}
        />
      </mesh>
      {/* Main aureole ring: ochre gold, cream when lit */}
      <mesh raycast={() => null} position={[0, 0, 0.02]} renderOrder={2}>
        <ringGeometry args={[0.475, 0.57, 64]} />
        <meshBasicMaterial
          ref={ringMaterialRef}
          color={ringColor}
          opacity={0.68}
          {...layer}
        />
      </mesh>
      {/* Cream outer edge */}
      <mesh raycast={() => null} position={[0, 0, 0.025]} renderOrder={2}>
        <ringGeometry args={[0.57, 0.6, 64]} />
        <meshBasicMaterial
          color="#F4EEDF"
          opacity={hovered ? 1 : 0.42}
          {...layer}
        />
      </mesh>
      {/* Inner hairline + slowly drifting arc + centre point */}
      <mesh raycast={() => null} position={[0, 0, 0.02]} renderOrder={2}>
        <ringGeometry args={[0.33, 0.355, 64]} />
        <meshBasicMaterial
          color={ringColor}
          opacity={hovered ? 0.75 : 0.28}
          {...layer}
        />
      </mesh>
      <mesh ref={arc} raycast={() => null} position={[0, 0, 0.028]} renderOrder={3}>
        <ringGeometry args={[0.33, 0.362, 64, 1, 0, Math.PI * 0.8]} />
        <meshBasicMaterial
          color={hovered ? "#F4EEDF" : "#E8CF9E"}
          opacity={hovered ? 0.95 : 0.55}
          {...layer}
        />
      </mesh>
      <mesh raycast={() => null} position={[0, 0, 0.03]} renderOrder={3}>
        <circleGeometry args={[0.052, 32]} />
        <meshBasicMaterial
          color="#F4EEDF"
          opacity={hovered ? 1 : 0.65}
          {...layer}
        />
      </mesh>
      {/* Invisible hit area, only slightly larger than the ring so it
          does not steal clicks from a ring behind; still a generous
          tap target once distance scaling is applied. It is the only
          raycastable layer and carries the hotspot id used for fair
          closest-centre selection. */}
      <mesh
        position={[0, 0, 0.04]}
        scale={[1, 1.25, 1]}
        renderOrder={3}
        userData={{ hotspotId }}
      >
        <circleGeometry args={[0.72, 32]} />
        <meshBasicMaterial opacity={0} {...layer} />
      </mesh>
    </group>
  );
}

function createMarkerTexture(
  accentRgb = "92, 225, 230",
  variant: Hotspot["variant"] = "default",
) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, size, size);

  const glow = ctx.createRadialGradient(
    size / 2,
    size / 2,
    8,
    size / 2,
    size / 2,
    size / 2,
  );
  glow.addColorStop(0, `rgba(${accentRgb}, 0.55)`);
  glow.addColorStop(0.42, `rgba(${accentRgb}, 0.16)`);
  glow.addColorStop(1, `rgba(${accentRgb}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  const isMiravel = variant === "miravel";

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 54, 0, Math.PI * 2);
  // Miravel: translucent dark-wine centre #3F101B inside an ochre ring.
  ctx.fillStyle = isMiravel
    ? "rgba(63, 16, 27, 0.72)"
    : "rgba(28, 31, 29, 0.88)";
  ctx.fill();
  ctx.lineWidth = isMiravel ? 7 : 4;
  ctx.strokeStyle = isMiravel
    ? "rgba(217, 183, 119, 0.98)" // ocre claro #D9B777
    : `rgba(${accentRgb}, 0.95)`;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 40, 0, Math.PI * 2);
  ctx.strokeStyle = isMiravel
    ? "rgba(244, 238, 223, 0.85)" // crema #F4EEDF
    : "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = isMiravel ? 2.5 : 1.5;
  ctx.stroke();

  const center = size / 2;
  ctx.strokeStyle = isMiravel ? "#F4EEDF" : "#EEF4F4";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(center - 16, center + 6);
  ctx.lineTo(center + 14, center - 14);
  ctx.moveTo(center - 2, center - 14);
  ctx.lineTo(center + 14, center - 14);
  ctx.lineTo(center + 14, center + 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createLabelTexture(
  label: string,
  accent = "#5CE1E6",
  accentRgb = "92, 225, 230",
  variant: Hotspot["variant"] = "default",
) {
  const isMiravel = variant === "miravel";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const dpr = 2;
  const fontSize = 27;
  const horizontalPadding = 78;
  const height = 84;

  if (!ctx) {
    canvas.width = 640;
    canvas.height = height * dpr;
    return {
      texture: new THREE.CanvasTexture(canvas),
      aspect: 512 / height,
    };
  }

  ctx.font = `500 ${fontSize}px "Inter", "Helvetica Neue", sans-serif`;
  const textWidth = Math.ceil(ctx.measureText(label).width);
  const width = Math.max(280, textWidth + horizontalPadding);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = isMiravel
    ? "rgba(63, 16, 27, 0.88)" // vino oscuro #3F101B
    : "rgba(30, 32, 29, 0.88)";
  roundedRect(ctx, 2, 4, width - 4, height - 8, height / 2);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = isMiravel
    ? "rgba(217, 183, 119, 0.65)" // ocre claro #D9B777
    : "rgba(238, 244, 244, 0.18)";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(31, height / 2, 5, 0, Math.PI * 2);
  ctx.fillStyle = isMiravel ? "#D9B777" : accent;
  ctx.fill();

  ctx.fillStyle = isMiravel ? "#F4EEDF" : "#EEF4F4";
  ctx.font = `500 ${fontSize}px "Inter", "Helvetica Neue", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText(label, 48, height / 2 + 1);

  // The Miravel label already ends in "→"; don't draw a second arrow.
  if (!isMiravel) {
  ctx.strokeStyle = `rgba(${accentRgb}, 0.7)`;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const arrowX = width - 36;
  ctx.beginPath();
  ctx.moveTo(arrowX - 7, height / 2);
  ctx.lineTo(arrowX + 6, height / 2);
  ctx.moveTo(arrowX + 1, height / 2 - 5);
  ctx.lineTo(arrowX + 6, height / 2);
  ctx.lineTo(arrowX + 1, height / 2 + 5);
  ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  return {
    texture,
    aspect: width / height,
  };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}
