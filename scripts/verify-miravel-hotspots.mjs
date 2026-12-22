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
 *  - northOffset rota los hotspots y pitch -14° los deja bajo el ojo (y < 0);
 *  - la profundidad en el suelo crece con la distancia real del mapa:
 *    destino lejano a mayor radio horizontal que destino cercano, todos
 *    sobre el mismo plano de suelo (misma Y), y en la parada 01 los dos
 *    hotspots quedan separados en profundidad sin encimarse.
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
  miravelHotspotHorizontalRadius,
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

// Profundidad según distancia real del mapa.
const nearRadius = miravelHotspotHorizontalRadius(100);
const farRadius = miravelHotspotHorizontalRadius(700);
check(
  `destino lejano a mayor radio horizontal que cercano (${farRadius.toFixed(2)} > ${nearRadius.toFixed(2)})`,
  farRadius > nearRadius,
);
check(
  "radio horizontal acotado entre 8.5 y 13.5",
  miravelHotspotHorizontalRadius(1) === 8.5 &&
    miravelHotspotHorizontalRadius(5000) === 13.5,
);

const horizontalRadiusOf = ([x, , z]) => Math.hypot(x, z);
const stop01 = hotspotsByScene[scenes[0].id];
const [stop01Near, stop01Far] = [...stop01].sort(
  (a, b) => horizontalRadiusOf(a.position) - horizontalRadiusOf(b.position),
);
const stop01DepthGap =
  horizontalRadiusOf(stop01Far.position) -
  horizontalRadiusOf(stop01Near.position);
const stop01CenterDistance = Math.hypot(
  stop01Far.position[0] - stop01Near.position[0],
  stop01Far.position[2] - stop01Near.position[2],
);
console.log(
  `01 profundidad: ${stop01Near.targetSceneId} r=${horizontalRadiusOf(stop01Near.position).toFixed(2)}, ` +
    `${stop01Far.targetSceneId} r=${horizontalRadiusOf(stop01Far.position).toFixed(2)}, ` +
    `centros a ${stop01CenterDistance.toFixed(2)} unidades`,
);
check(
  `parada 01: hotspots separados en profundidad (Δr=${stop01DepthGap.toFixed(2)} > 1.5)`,
  stop01DepthGap > 1.5,
);
check(
  `parada 01: centros más lejos que el diámetro de la aureola (${stop01CenterDistance.toFixed(2)} > 1.98)`,
  stop01CenterDistance > 1.98,
);
check(
  "parada 01: ambas aureolas sobre el mismo plano de suelo (misma Y)",
  Math.abs(stop01Near.position[1] - stop01Far.position[1]) < 1e-9 &&
    stop01Near.position[1] < 0,
);

if (failures > 0) {
  console.error(`\n${failures} comprobación(es) fallaron.`);
  process.exit(1);
}
console.log("\nTodas las comprobaciones de hotspots pasaron.");
