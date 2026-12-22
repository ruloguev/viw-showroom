import type { MiravelScene } from "@/types/miravel.types";
import type { Hotspot } from "@/types/viw.types";

/**
 * Spatial navigation hotspots for the Miravel 360° tour.
 *
 * Connection criterion (keeps every stop at 2–4 destinations):
 * 1. Always include the previous and next stops in the authored route order,
 *    so the visitor can walk the itinerary forwards or backwards.
 * 2. Fill remaining slots (up to four) with the nearest stops on the point
 *    map, but only within MAX_NEARBY_DISTANCE canvas units, so shortcuts stay
 *    geographically plausible instead of jumping across the development.
 * 3. If a stop still has fewer than two destinations (the entrance), add the
 *    nearest remaining stop regardless of distance.
 * Duplicates and self-links are impossible by construction (a Set keyed by
 * scene id, seeded without the origin).
 */
export const MIRAVEL_HOTSPOT_MAX_PER_SCENE = 4;
export const MIRAVEL_HOTSPOT_MIN_PER_SCENE = 2;
export const MIRAVEL_HOTSPOT_MAX_NEARBY_DISTANCE = 550;
export const MIRAVEL_HOTSPOT_RADIUS = 12;
export const MIRAVEL_HOTSPOT_DEFAULT_PITCH_DEG = -14;

export interface MiravelHotspotCalibration {
  northOffsetDeg: number;
  hotspotPitchDeg: number;
}

export type MiravelHotspotCalibrationOverrides = Partial<
  Record<string, MiravelHotspotCalibration>
>;

const DEG_TO_RAD = Math.PI / 180;

function distanceBetween(a: MiravelScene, b: MiravelScene): number {
  return Math.hypot(b.point[0] - a.point[0], b.point[1] - a.point[1]);
}

/** Destination scenes linked from `origin`, in route order. */
export function selectMiravelHotspotDestinations(
  scenes: MiravelScene[],
  origin: MiravelScene,
): MiravelScene[] {
  const ordered = [...scenes].sort((a, b) => a.order - b.order);
  const originIndex = ordered.findIndex((scene) => scene.id === origin.id);
  const selected = new Map<string, MiravelScene>();

  const add = (scene: MiravelScene | undefined) => {
    if (!scene || scene.id === origin.id) return;
    if (selected.size >= MIRAVEL_HOTSPOT_MAX_PER_SCENE) return;
    selected.set(scene.id, scene);
  };

  // 1. Route neighbours (previous / next stop).
  add(ordered[originIndex - 1]);
  add(ordered[originIndex + 1]);

  // 2. Nearest stops within a plausible walking radius on the point map.
  const byDistance = ordered
    .filter((scene) => scene.id !== origin.id)
    .map((scene) => ({ scene, distance: distanceBetween(origin, scene) }))
    .sort((a, b) => a.distance - b.distance);

  for (const { scene, distance } of byDistance) {
    if (distance > MIRAVEL_HOTSPOT_MAX_NEARBY_DISTANCE) break;
    add(scene);
  }

  // 3. Guarantee the minimum even for isolated stops (e.g. the entrance).
  for (const { scene } of byDistance) {
    if (selected.size >= MIRAVEL_HOTSPOT_MIN_PER_SCENE) break;
    add(scene);
  }

  return [...selected.values()].sort((a, b) => a.order - b.order);
}

/**
 * 3D position of the hotspot for `destination` as seen from `origin`.
 *
 * Map convention: point = [x, y] on the 1804×1180 canvas, x grows east and
 * y grows south, so the map bearing is atan2(dy, dx) with 0° = east and
 * 90° = south — the same convention as `angleDeg`.
 *
 * Viewer convention (Panorama360VR): the panorama group rotates by
 * `initialYaw = angleDeg` around Y and the camera looks down -Z, so a
 * destination straight ahead of the initial view sits at (0, ·, -r) and one
 * to the right of it at (+x, ·, 0). The relative yaw is therefore
 * `atan2(dy, dx) - angleDeg + northOffset`, mapped with x = sin(yaw) and
 * z = -cos(yaw). Check: origin angleDeg = 0 (looking east), destination due
 * south (dy > 0) → relativeYaw = +90° → x = +r, i.e. on the right-hand side,
 * which is where south is when facing east. `northOffsetDeg` rotates every
 * hotspot of the scene to compensate for how the D5 panorama was exported.
 * The marker is a flat ground aureole, so the default pitch is -14°: low
 * enough to sit on the floor of the panorama and foreshorten into a legible
 * ellipse, instead of floating at eye level.
 */
export function miravelHotspotPosition(
  origin: MiravelScene,
  destination: MiravelScene,
  calibration: MiravelHotspotCalibration,
): [number, number, number] {
  const dx = destination.point[0] - origin.point[0];
  const dy = destination.point[1] - origin.point[1];
  const relativeYaw =
    Math.atan2(dy, dx) -
    origin.angleDeg * DEG_TO_RAD +
    calibration.northOffsetDeg * DEG_TO_RAD;
  const pitch = calibration.hotspotPitchDeg * DEG_TO_RAD;
  const r = MIRAVEL_HOTSPOT_RADIUS;
  const cosPitch = Math.cos(pitch);

  return [
    Math.sin(relativeYaw) * cosPitch * r,
    Math.sin(pitch) * r,
    -Math.cos(relativeYaw) * cosPitch * r,
  ];
}

export function calibrationForScene(
  scene: MiravelScene,
  overrides?: MiravelHotspotCalibrationOverrides,
): MiravelHotspotCalibration {
  return (
    overrides?.[scene.id] ?? {
      northOffsetDeg: scene.northOffsetDeg,
      hotspotPitchDeg: scene.hotspotPitchDeg,
    }
  );
}

/** Hotspots for every scene, keyed by origin scene id. */
export function buildMiravelHotspots(
  scenes: MiravelScene[],
  overrides?: MiravelHotspotCalibrationOverrides,
): Record<string, Hotspot[]> {
  const hotspotsByScene: Record<string, Hotspot[]> = {};

  for (const origin of scenes) {
    const calibration = calibrationForScene(origin, overrides);
    hotspotsByScene[origin.id] = selectMiravelHotspotDestinations(
      scenes,
      origin,
    ).map((destination) => ({
      id: `${origin.id}-to-${destination.id}`,
      label: `${destination.shortName} →`,
      targetSceneId: destination.id,
      position: miravelHotspotPosition(origin, destination, calibration),
      variant: "miravel" as const,
      labelVisibility: "hover" as const,
    }));
  }

  return hotspotsByScene;
}
