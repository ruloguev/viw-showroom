/**
 * Verificación de la lógica de hotspots espaciales de Miravel.
 * Uso: node scripts/verify-miravel-hotspots.mjs
 *
 * Lee las 15 paradas reales desde src/data/miravel.ts (sin importar el módulo
 * TS completo, que usa alias @/) y comprueba sobre src/lib/miravel-hotspots.ts:
 *  - cada escena tiene entre 2 y 4 hotspots;
 *  - sin autoenlaces ni destinos duplicados;
 *  - signo: destino al sur (dy > 0) con angleDeg = 0 queda a la derecha (x > 0);
 *  - destino al este con angleDeg = 0 queda al frente (z < 0, x ≈ 0);
 *  - northOffset rota los hotspots y pitch -14° los deja bajo el ojo (y < 0).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dataSource = readFileSync(path.join(root, "src/data/miravel.ts"), "utf8");
const scenesBlock = dataSource
  .split("export const MIRAVEL_SCENES")[1]
  .split("];")[0];

const scenes = [
  ...scenesBlock.matchAll(
    /id: "([^"]+)",\s*\n\s*order: (\d+),[\s\S]*?shortName: "([^"]+)",[\s\S]*?point: \[([0-9.]+), ([0-9.]+)\],\s*\n\s*angleDeg: (-?[0-9.]+),\s*\n\s*northOffsetDeg: (-?[0-9.]+),\s*\n\s*hotspotPitchDeg: (-?[0-9.]+),/g,
  ),
].map((match) => ({
  id: match[1],
  order: Number(match[2]),
  shortName: match[3],
  point: [Number(match[4]), Number(match[5])],
  angleDeg: Number(match[6]),
  northOffsetDeg: Number(match[7]),
  hotspotPitchDeg: Number(match[8]),
}));

if (scenes.length !== 15) {
  throw new Error(`Se esperaban 15 paradas, se leyeron ${scenes.length}`);
}

const {
  buildMiravelHotspots,
  miravelHotspotPosition,
  selectMiravelHotspotDestinations,
} = await import(path.join(root, "src/lib/miravel-hotspots.ts"));

let failures = 0;
const check = (label, condition) => {
  console.log(`${condition ? "✓" : "✗"} ${label}`);
  if (!condition) failures += 1;
};

const hotspotsByScene = buildMiravelHotspots(scenes);

for (const scene of scenes) {
  const hotspots = hotspotsByScene[scene.id] ?? [];
  const targets = hotspots.map((hotspot) => hotspot.targetSceneId);
  console.log(
    `${String(scene.order).padStart(2, "0")} ${scene.id}: ${hotspots.length} → ${targets.join(", ")}`,
  );
  check(
    `${scene.id}: 2–4 hotspots (${hotspots.length})`,
    hotspots.length >= 2 && hotspots.length <= 4,
  );
  check(
    `${scene.id}: sin autoenlace ni duplicados`,
    !targets.includes(scene.id) && new Set(targets).size === targets.length,
  );
  check(
    `${scene.id}: etiquetas con flecha y estilo Miravel`,
    hotspots.every(
      (hotspot) =>
        hotspot.label.endsWith("→") &&
        hotspot.variant === "miravel" &&
        hotspot.labelVisibility === "hover",
    ),
  );
}

// Signo y geometría con escenas sintéticas.
const origin = { ...scenes[0], point: [0, 0], angleDeg: 0 };
const south = { ...scenes[1], point: [0, 100] }; // dy > 0 = sur en el mapa
const east = { ...scenes[1], point: [100, 0] };
const calibration = { northOffsetDeg: 0, hotspotPitchDeg: -14 };

const southPos = miravelHotspotPosition(origin, south, calibration);
check(
  `sur con angleDeg=0 queda a la derecha (x=${southPos[0].toFixed(2)} > 0)`,
  southPos[0] > 0,
);

const eastPos = miravelHotspotPosition(origin, east, calibration);
check(
  `este con angleDeg=0 queda al frente (x≈0, z=${eastPos[2].toFixed(2)} < 0)`,
  Math.abs(eastPos[0]) < 1e-9 && eastPos[2] < 0,
);

check(
  `pitch -14° deja el hotspot bajo el ojo (y=${eastPos[1].toFixed(2)} < 0)`,
  eastPos[1] < 0,
);

const rotatedPos = miravelHotspotPosition(origin, east, {
  northOffsetDeg: 90,
  hotspotPitchDeg: -14,
});
check(
  `northOffset +90° rota el frente hacia la derecha (x=${rotatedPos[0].toFixed(2)} > 0)`,
  rotatedPos[0] > 0 && Math.abs(rotatedPos[2]) < 1e-9,
);

const destinations = selectMiravelHotspotDestinations(scenes, scenes[0]);
check(
  "la entrada enlaza con la siguiente parada de la ruta",
  destinations.some((scene) => scene.id === scenes[1].id),
);

if (failures > 0) {
  console.error(`\n${failures} comprobación(es) fallaron.`);
  process.exit(1);
}
console.log("\nTodas las comprobaciones de hotspots pasaron.");
