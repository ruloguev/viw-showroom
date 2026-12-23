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
export const MIRAVEL_HOTSPOT_DEFAULT_PITCH_DEG = -5;
/** Horizontal ground distance for the nearest / farthest map destinations. */
export const MIRAVEL_HOTSPOT_MIN_HORIZONTAL_RADIUS = 9;
export const MIRAVEL_HOTSPOT_MAX_HORIZONTAL_RADIUS = 16.5;
/** Map-distance anchors (canvas units) for the logarithmic depth mapping. */
export const MIRAVEL_HOTSPOT_MIN_MAP_DISTANCE = 40;
export const MIRAVEL_HOTSPOT_MAX_MAP_DISTANCE = 800;
/**
 * Reference horizontal radius at the default pitch. The ground plane height
 * is derived from this fixed reference (see miravelHotspotPosition), so all
 * aureoles share one floor Y while their horizontal distance varies.
 */
export const MIRAVEL_HOTSPOT_REFERENCE_HORIZONTAL_RADIUS =
  MIRAVEL_HOTSPOT_RADIUS *
  Math.cos(MIRAVEL_HOTSPOT_DEFAULT_PITCH_DEG * (Math.PI / 180));

export interface MiravelHotspotCalibration {
  northOffsetDeg: number;
  hotspotPitchDeg: number;
}

export type MiravelHotspotCalibrationOverrides = Partial<
  Record<string, MiravelHotspotCalibration>
>;

/**
 * Per-destination placement overrides, keyed by origin scene id then
 * destination scene id. Use sparingly, only where the point map disagrees
 * with what the panorama actually shows (Rulo's visual calibration):
 * `bearingOffsetDeg` rotates just that ring (negative = left on screen)
 * and `horizontalRadius` overrides the map-distance depth, without touching
 * the scene-wide northOffset/pitch calibration or sibling destinations.
 *
 * Lago de la Compasión (05): Residencial and Casa Muestra sit almost in
 * front, across the pergola on the left of the initial view, but the map
 * bearings stacked them over the pier with one ring stranded to the right.
 * Both are pulled left and nearer: Residencial on its near R circle, and
 * Casa Muestra just outside the sample house entrance, a bit farther, so
 * arriving there frames that view. R and C stay distinguishable.
 */
export interface MiravelHotspotDestinationOverride {
  bearingOffsetDeg?: number;
  horizontalRadius?: number;
}

export const MIRAVEL_HOTSPOT_DESTINATION_OVERRIDES: Record<
  string,
  Record<string, MiravelHotspotDestinationOverride>
> = {
  "lago-de-la-compasion": {
    residencial: { bearingOffsetDeg: -16, horizontalRadius: 10.8 },
    "casa-muestra": { bearingOffsetDeg: -6, horizontalRadius: 13.2 },
  },
};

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
 * The marker is an elliptical billboard aureole, so the default pitch is
 * -5°: near Rulo's real camera point (≈-1.5°) yet low enough to sit on the
 * path ahead instead of floating at eye level or falling short on asphalt.
 *
 * Depth from real map distance: the horizontal ground radius grows
 * logarithmically with the point-map distance between origin and
 * destination (9 units for ≤40 canvas units, 16.5 for ≥800), so a near
 * destination sits closer on the floor and a far one farther away. Two
 * destinations with a similar bearing therefore separate in depth instead
 * of stacking on the same spot (e.g. stop 01 → Pilar at 219 canvas units
 * lands at ≈13.3, while 01 → Portal at 764 lands at ≈16.4).
 *
 * Ground plane: Y is shared by every hotspot of the scene,
 * `tan(pitch) * REFERENCE_HORIZONTAL_RADIUS` (≈-1.05 at the default -5°),
 * so all aureoles lie on one floor and farther ones read higher on screen,
 * nearer the horizon. The pitch calibration raises/lowers that whole floor;
 * northOffset keeps rotating bearings as before.
 */

/** Horizontal ground radius for a destination `mapDistance` canvas units away. */
export function miravelHotspotHorizontalRadius(mapDistance: number): number {
  const clamped = Math.min(
    Math.max(mapDistance, MIRAVEL_HOTSPOT_MIN_MAP_DISTANCE),
    MIRAVEL_HOTSPOT_MAX_MAP_DISTANCE,
  );
  const t =
    (Math.log(clamped) - Math.log(MIRAVEL_HOTSPOT_MIN_MAP_DISTANCE)) /
    (Math.log(MIRAVEL_HOTSPOT_MAX_MAP_DISTANCE) -
      Math.log(MIRAVEL_HOTSPOT_MIN_MAP_DISTANCE));
  return (
    MIRAVEL_HOTSPOT_MIN_HORIZONTAL_RADIUS +
    t *
      (MIRAVEL_HOTSPOT_MAX_HORIZONTAL_RADIUS -
        MIRAVEL_HOTSPOT_MIN_HORIZONTAL_RADIUS)
  );
}
export function miravelHotspotPosition(
  origin: MiravelScene,
  destination: MiravelScene,
  calibration: MiravelHotspotCalibration,
): [number, number, number] {
  const dx = destination.point[0] - origin.point[0];
  const dy = destination.point[1] - origin.point[1];
  const override =
    MIRAVEL_HOTSPOT_DESTINATION_OVERRIDES[origin.id]?.[destination.id];
  const relativeYaw =
    Math.atan2(dy, dx) -
    origin.angleDeg * DEG_TO_RAD +
    calibration.northOffsetDeg * DEG_TO_RAD +
    (override?.bearingOffsetDeg ?? 0) * DEG_TO_RAD;
  const pitch = calibration.hotspotPitchDeg * DEG_TO_RAD;
  const horizontalRadius =
    override?.horizontalRadius ??
    miravelHotspotHorizontalRadius(Math.hypot(dx, dy));
  const groundY =
    Math.tan(pitch) * MIRAVEL_HOTSPOT_REFERENCE_HORIZONTAL_RADIUS;

  return [
    Math.sin(relativeYaw) * horizontalRadius,
    groundY,
    -Math.cos(relativeYaw) * horizontalRadius,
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
