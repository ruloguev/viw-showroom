/**
 * Generates the typed Madreceiba lot inventory and masterplan geometry.
 *
 * Demo mode (default) reads `scripts/data/madreceiba-lotes.demo.csv`, a
 * sanitized copy with illustrative prices. Real mode reads the private CSV
 * passed with `--csv` (or `scripts/data/madreceiba-lotes.csv`, which is
 * gitignored) and must not be committed or deployed without approval.
 *
 * Examples:
 *   node scripts/generate-madreceiba-data.mjs
 *   node scripts/generate-madreceiba-data.mjs --mode real --csv "C:\ruta\lotes.csv"
 *   node scripts/generate-madreceiba-data.mjs --export-demo-csv --csv "C:\ruta\lotes.csv"
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argument = (name, fallback = null) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] ?? fallback : fallback;
};
const priceMode = String(argument("--mode", "demo")).toLowerCase();
const exportDemoCsv = args.includes("--export-demo-csv");

if (priceMode !== "demo" && priceMode !== "real") {
  console.error(`Modo de precios no válido: ${priceMode}. Usa --mode demo o --mode real.`);
  process.exit(1);
}

const realCsvPath = join(root, "scripts/data/madreceiba-lotes.csv");
const demoCsvPath = join(root, "scripts/data/madreceiba-lotes.demo.csv");
const csvPath =
  argument("--csv") ??
  (priceMode === "real" || exportDemoCsv ? realCsvPath : demoCsvPath);
const demoOutputPath = argument("--out") ?? demoCsvPath;
const svgPath = join(root, "scripts/data/madreceiba-masterplan.svg");
const outputPath = join(root, "src/data/madreceiba-lots.ts");

function parseCsv(source) {
  const rows = [];
  let row = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (quoted) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          current += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        current += character;
      }
      continue;
    }

    if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(current);
      current = "";
    } else if (character === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
    } else if (character !== "\r") {
      current += character;
    }
  }

  if (current !== "" || row.length > 0) {
    row.push(current);
    rows.push(row);
  }

  return rows;
}

function parseCurrency(value) {
  if (!value) return null;
  const cleaned = value.replace(/\$/g, "").replace(/\s/g, "").trim();
  if (!cleaned || cleaned === "-" || cleaned === "0,00" || cleaned === "0") {
    return cleaned === "0,00" || cleaned === "0" ? 0 : null;
  }
  const normalized = cleaned.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseArea(value) {
  if (!value) return null;
  const parsed = Number(value.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function mapStatus(value) {
  if (value === "Disponible") return "available";
  if (value === "Apartado") return "reserved";
  if (value === "Vendido") return "sold";
  return "available";
}

function buildPlans(row) {
  return [
    {
      id: "cash",
      label: "Contado",
      shortLabel: "Contado",
      months: null,
      discount: parseCurrency(row["Pago de contado PC_Descuento"]),
      downPayment: null,
      monthlyPayment: null,
      deliveryPayment: null,
      total: parseCurrency(row["PC_Pagototal"]),
    },
    {
      id: "80-20",
      label: "Plan 80 · 20",
      shortLabel: "80·20",
      months: null,
      discount: parseCurrency(row["Plan 80 - 20 P80-20_Descuento"]),
      downPayment: parseCurrency(row["P80-20_Enganche"]),
      monthlyPayment: null,
      deliveryPayment: parseCurrency(row["P80-20_Pago contra entrega"]),
      total: parseCurrency(row["P80-20_Pago total"]),
    },
    {
      id: "12-msi",
      label: "12 meses sin intereses",
      shortLabel: "12 MSI",
      months: 12,
      discount: parseCurrency(row["Plan 12 MSI P12_Descuento"]),
      downPayment: parseCurrency(row["P12_Enganche"]),
      monthlyPayment: parseCurrency(row["P12_Mensualidad"]),
      deliveryPayment: parseCurrency(row["P12_Pago contraentrega"]),
      total: parseCurrency(row["P12_Pago total"]),
    },
    {
      id: "24-msi",
      label: "24 meses sin intereses",
      shortLabel: "24 MSI",
      months: 24,
      discount: parseCurrency(row["Plan 24 MSI P24_Descuento"]),
      downPayment: parseCurrency(row["P24_Enganche"]),
      monthlyPayment: parseCurrency(row["P24_Mensualidad"]),
      deliveryPayment: parseCurrency(row["P24_Pago contraentrega"]),
      total: parseCurrency(row["P24_Pago total"]),
    },
    {
      id: "36-msi",
      label: "36 meses sin intereses",
      shortLabel: "36 MSI",
      months: 36,
      discount: null,
      downPayment: parseCurrency(row["Plan 36 MSI P36_Enganche"]),
      monthlyPayment: parseCurrency(row["P36_Mensualidad"]),
      deliveryPayment: parseCurrency(row["P36_Pago contraentrega"]),
      total: parseCurrency(row["P36_Pago total"]),
    },
  ];
}

const REQUIRED_HEADERS = [
  "id",
  "lote",
  "Cluster",
  "tipo",
  "Superficiem2",
  "Precio x m2",
  "precio de lista",
  "estatus",
  "PC_Pagototal",
  "P12_Enganche",
  "P12_Mensualidad",
  "P12_Pago total",
  "P24_Enganche",
  "P24_Mensualidad",
  "P24_Pago total",
  "Plan 36 MSI P36_Enganche",
  "P36_Mensualidad",
  "P36_Pago total",
];

function validateHeaders(headers) {
  const missing = REQUIRED_HEADERS.filter((header) => !headers.includes(header));
  if (missing.length > 0) {
    console.error(`El CSV no tiene las columnas esperadas. Faltan: ${missing.join(", ")}`);
    process.exit(1);
  }
}

const MONETARY_COLUMNS = [
  "Precio x m2",
  "precio de lista",
  "Pago de contado PC_Descuento",
  "PC_Pagototal",
  "Plan 80 - 20 P80-20_Descuento",
  "P80-20_Enganche",
  "P80-20_Pago contra entrega",
  "P80-20_Pago total",
  "Plan 12 MSI P12_Descuento",
  "P12_Enganche",
  "P12_Mensualidad",
  "P12_Pago contraentrega",
  "P12_Pago total",
  "Plan 24 MSI P24_Descuento",
  "P24_Enganche",
  "P24_Mensualidad",
  "P24_Pago contraentrega",
  "P24_Pago total",
  "Plan 36 MSI P36_Enganche",
  "P36_Mensualidad",
  "P36_Pago contraentrega",
  "P36_Pago total",
];

function formatCurrency(value) {
  if (!Number.isFinite(value)) return "";
  const fixed = Math.max(0, value).toFixed(2);
  const [integer, decimals] = fixed.split(".");
  return `$ ${integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${decimals}`;
}

function serializeCsv(rows) {
  return `${rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(","),
    )
    .join("\r\n")}\r\n`;
}

// Illustrative pricing only. The real list price is never copied to the demo
// CSV: every monetary column is scaled from the area and cluster instead.
function buildDemoPrice(row) {
  const cluster = Number(row.Cluster);
  const area = parseArea(row.Superficiem2);
  const realPrice = parseCurrency(row["precio de lista"]);
  if (!Number.isFinite(area) || area <= 0 || !realPrice || realPrice <= 0) {
    return null;
  }
  const base = { 1: 2450, 2: 2600, 3: 2750 }[cluster] ?? 2450;
  const premium = row.tipo === "E" ? 1.08 : 1;
  return Math.max(100000, Math.round((area * base * premium) / 100) * 100);
}

function sanitizeDemoRows(headers, sourceRows) {
  const sanitized = [headers];
  let pricedLots = 0;
  let sample = null;

  for (const cells of sourceRows.slice(1)) {
    const row = Object.fromEntries(
      headers.map((header, index) => [header, (cells[index] ?? "").trim()]),
    );
    const output = headers.map((_, index) => cells[index] ?? "");

    // Blank every monetary cell before pricing so an official amount can never
    // survive even if a column is missing or fails to parse.
    headers.forEach((header, index) => {
      if (MONETARY_COLUMNS.includes(header)) output[index] = "";
    });

    const demoPrice = buildDemoPrice(row);
    const originalPrice = parseCurrency(row["precio de lista"]);

    if (demoPrice) {
      const area = parseArea(row.Superficiem2) ?? 0;
      const factor = originalPrice && originalPrice > 0 ? demoPrice / originalPrice : 1;

      headers.forEach((header, index) => {
        if (!MONETARY_COLUMNS.includes(header)) return;
        if (header === "precio de lista") {
          output[index] = formatCurrency(demoPrice);
          return;
        }
        if (header === "Precio x m2") {
          output[index] = formatCurrency(area > 0 ? demoPrice / area : 0);
          return;
        }
        const original = parseCurrency(row[header]);
        if (original === null) return;
        output[index] = formatCurrency(original * factor);
      });

      pricedLots += 1;
      if (row.id === "C1-79") sample = demoPrice;
    }

    sanitized.push(output);
  }

  return { rows: sanitized, pricedLots, sample };
}

if (exportDemoCsv) {
  if (!existsSync(csvPath)) {
    console.error(
      `No existe el CSV real en ${csvPath}. Pásalo con --csv "C:\\ruta\\lotes.csv".`,
    );
    process.exit(1);
  }

  const source = readFileSync(csvPath, "utf8");
  const rows = parseCsv(source);
  const headers = (rows[0] ?? []).map((header) => header.trim());
  validateHeaders(headers);
  const demo = sanitizeDemoRows(headers, rows);

  writeFileSync(demoOutputPath, serializeCsv(demo.rows), "utf8");
  console.log(`Demo CSV: ${demo.pricedLots} lotes con precio en ${demoOutputPath}`);
  if (demo.sample) {
    console.log(
      `C1-79 demo: ${formatCurrency(demo.sample)} (el precio real se queda fuera del repo)`,
    );
  }
  process.exit(0);
}

function parseSvgGeometry(svg) {
  const blocks = svg.split('class="allPaths"').slice(1);
  const geometry = new Map();

  for (const block of blocks) {
    const id = block.match(/id="([^"]+)"/)?.[1];
    if (!id) continue;

    const polygon = block.match(/<polygon[^>]*points="([^"]+)"/s);
    const path = block.match(/<path[^>]*d="([^"]+)"/s);

    if (polygon) {
      const numbers = polygon[1]
        .trim()
        .split(/[\s,]+/)
        .map(Number)
        .filter((value) => Number.isFinite(value));

      if (numbers.length < 6) continue;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      const pairs = [];

      for (let index = 0; index < numbers.length; index += 2) {
        const x = numbers[index];
        const y = numbers[index + 1];
        if (y === undefined) break;
        pairs.push(`${x} ${y}`);
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }

      geometry.set(id, {
        d: `M${pairs.join(" L")} Z`,
        bounds: { minX, minY, maxX, maxY },
      });
      continue;
    }

    if (path) {
      const bounds = getPathBounds(path[1]);
      geometry.set(id, { d: normalizePath(path[1]), bounds });
    }
  }

  return geometry;
}

function tokenizePath(path) {
  return path.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
}

function getPathBounds(path) {
  const tokens = tokenizePath(path);
  let index = 0;
  let command = "";
  let x = 0;
  let y = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let sawPoint = false;

  const add = (pointX, pointY) => {
    if (!Number.isFinite(pointX) || !Number.isFinite(pointY)) return;
    sawPoint = true;
    minX = Math.min(minX, pointX);
    maxX = Math.max(maxX, pointX);
    minY = Math.min(minY, pointY);
    maxY = Math.max(maxY, pointY);
  };

  while (index < tokens.length) {
    const token = tokens[index];

    if (/[a-zA-Z]/.test(token)) {
      command = token;
      index += 1;
      continue;
    }

    const number = () => Number(tokens[index++]);

    if (command === "M" || command === "L" || command === "T") {
      x = number();
      y = number();
      add(x, y);
      if (command === "M") command = "L";
      if (command === "T") command = "T";
    } else if (command === "m" || command === "l" || command === "t") {
      x += number();
      y += number();
      add(x, y);
      if (command === "m") command = "l";
    } else if (command === "H") {
      x = number();
      add(x, y);
    } else if (command === "h") {
      x += number();
      add(x, y);
    } else if (command === "V") {
      y = number();
      add(x, y);
    } else if (command === "v") {
      y += number();
      add(x, y);
    } else if (command === "C") {
      const c1x = number();
      const c1y = number();
      const c2x = number();
      const c2y = number();
      const endX = number();
      const endY = number();
      add(c1x, c1y);
      add(c2x, c2y);
      add(endX, endY);
      x = endX;
      y = endY;
    } else if (command === "c") {
      const c1x = x + number();
      const c1y = y + number();
      const c2x = x + number();
      const c2y = y + number();
      const endX = x + number();
      const endY = y + number();
      add(c1x, c1y);
      add(c2x, c2y);
      add(endX, endY);
      x = endX;
      y = endY;
    } else if (command === "S") {
      const c2x = number();
      const c2y = number();
      const endX = number();
      const endY = number();
      add(c2x, c2y);
      add(endX, endY);
      x = endX;
      y = endY;
    } else if (command === "s") {
      const c2x = x + number();
      const c2y = y + number();
      const endX = x + number();
      const endY = y + number();
      add(c2x, c2y);
      add(endX, endY);
      x = endX;
      y = endY;
    } else if (command === "Q" || command === "A") {
      // Q: control + end. A: rx ry rotation large-arc sweep x y.
      if (command === "Q") {
        const cx = number();
        const cy = number();
        const endX = number();
        const endY = number();
        add(cx, cy);
        add(endX, endY);
        x = endX;
        y = endY;
      } else {
        index += 5;
        x = number();
        y = number();
        add(x, y);
      }
    } else if (command === "q") {
      const cx = x + number();
      const cy = y + number();
      const endX = x + number();
      const endY = y + number();
      add(cx, cy);
      add(endX, endY);
      x = endX;
      y = endY;
    } else if (command === "z" || command === "Z") {
      index += 1;
    } else {
      index += 1;
    }
  }

  if (!sawPoint) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }

  return { minX, minY, maxX, maxY };
}

function normalizePath(path) {
  return path.replace(/\s+/g, " ").trim();
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}

const csv = readFileSync(csvPath, "utf8");
const parsedRows = parseCsv(csv);
const headers = (parsedRows[0] ?? []).map((header) => header.trim());
validateHeaders(headers);
// Demo mode always sanitizes in memory, even if pointed at the private CSV, so
// an official amount can never reach the generated public bundle.
const rows =
  priceMode === "demo" ? sanitizeDemoRows(headers, parsedRows).rows : parsedRows;
const inventory = rows
  .slice(1)
  .map((cells) =>
    Object.fromEntries(headers.map((header, index) => [header, (cells[index] ?? "").trim()])),
  )
  .filter((row) => /^C[123]-\d+$/.test(row.id));

const svg = readFileSync(svgPath, "utf8");
const geometry = parseSvgGeometry(svg);

const missingGeometry = [];
const lots = inventory.map((row) => {
  const cluster = Number(row.Cluster);
  const lotNumber = Number(row.lote);
  const shape = geometry.get(row.id);
  const plans = buildPlans(row);

  if (!shape) missingGeometry.push(row.id);

  const bounds = shape?.bounds ?? { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  const center = {
    x: round((bounds.minX + bounds.maxX) / 2),
    y: round((bounds.minY + bounds.maxY) / 2),
  };

  return {
    id: row.id,
    code: row.id,
    cluster,
    lotNumber,
    status: mapStatus(row.estatus),
    areaM2: round(parseArea(row.Superficiem2) ?? 0),
    pricePerM2: parseCurrency(row["Precio x m2"]),
    listPrice: parseCurrency(row["precio de lista"]),
    corner: row.tipo === "E" ? true : row.tipo === "NO E" ? false : null,
    lotType: row.tipo,
    imageUrl: row.ImagenUrl || null,
    // The demo showroom hides the 80/20 plan and every discount, so they never
    // reach the public bundle. Real mode keeps them for later restoration.
    plans:
      priceMode === "demo"
        ? plans
            .filter((plan) => plan.id !== "80-20")
            .map((plan) => ({ ...plan, discount: null }))
        : plans,
    geometry: {
      d: shape?.d ?? "",
      bounds: {
        minX: round(bounds.minX),
        minY: round(bounds.minY),
        maxX: round(bounds.maxX),
        maxY: round(bounds.maxY),
      },
      center,
    },
    ...(row.id === "C1-79" ? { featured: true } : {}),
  };
});

lots.sort((a, b) => a.cluster - b.cluster || a.lotNumber - b.lotNumber);

const clusterStats = [1, 2, 3].map((cluster) => {
  const clusterLots = lots.filter((lot) => lot.cluster === cluster);
  const centers = clusterLots.map((lot) => lot.geometry.center);
  const bounds = clusterLots.reduce(
    (accumulator, lot) => ({
      minX: Math.min(accumulator.minX, lot.geometry.bounds.minX),
      minY: Math.min(accumulator.minY, lot.geometry.bounds.minY),
      maxX: Math.max(accumulator.maxX, lot.geometry.bounds.maxX),
      maxY: Math.max(accumulator.maxY, lot.geometry.bounds.maxY),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );
  const availablePrices = clusterLots
    .filter((lot) => lot.status === "available" && lot.listPrice)
    .map((lot) => lot.listPrice);
  return {
    cluster,
    count: clusterLots.length,
    available: clusterLots.filter((lot) => lot.status === "available").length,
    reserved: clusterLots.filter((lot) => lot.status === "reserved").length,
    sold: clusterLots.filter((lot) => lot.status === "sold").length,
    areaMin: round(Math.min(...clusterLots.map((lot) => lot.areaM2))),
    areaMax: round(Math.max(...clusterLots.map((lot) => lot.areaM2))),
    priceMin: availablePrices.length ? Math.min(...availablePrices) : null,
    priceMax: availablePrices.length ? Math.max(...availablePrices) : null,
    center: {
      x: round(centers.reduce((sum, point) => sum + point.x, 0) / centers.length),
      y: round(centers.reduce((sum, point) => sum + point.y, 0) / centers.length),
    },
    bounds,
  };
});

const sourceNote =
  priceMode === "demo"
    ? " * Precios ilustrativos (modo demo). No son precios oficiales."
    : " * Precios reales (modo real). No commitear ni desplegar sin autorización.";
const output = `/**
 * Generated file. Do not edit by hand.
 * Run \`node scripts/generate-madreceiba-data.mjs\` after updating the CSV or SVG.
${sourceNote}
 *
 * Sources:
 * - scripts/data/madreceiba-${priceMode === "demo" ? "lotes.demo" : "lotes"}.csv
 * - scripts/data/madreceiba-masterplan.svg
 */
import type { LandLot } from "@/types/madreceiba.types";

export const MADRECEIBA_LOTS: LandLot[] = ${JSON.stringify(lots, null, 2)};

export const MADRECEIBA_CLUSTER_GEOMETRY = ${JSON.stringify(clusterStats, null, 2)} as const;
`;

writeFileSync(outputPath, output, "utf8");

console.log(`Wrote ${lots.length} lots to ${outputPath}`);
console.log(`Missing geometry: ${missingGeometry.length ? missingGeometry.join(", ") : "none"}`);
console.log(
  clusterStats
    .map(
      (cluster) =>
        `C${cluster.cluster}: ${cluster.count} lots · ${cluster.available} available · ${cluster.reserved} reserved · ${cluster.sold} sold`,
    )
    .join("\n"),
);
