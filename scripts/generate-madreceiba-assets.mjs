/**
 * Builds optimized Madreceiba showroom assets.
 *
 * Source artwork lives in the client's `madreceiba/optimizados` folder and on
 * madreceiba.mx. Run with:
 *   node scripts/generate-madreceiba-assets.mjs
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir =
  process.env.MADRECEIBA_SOURCE ??
  "C:/Users/rulog/OneDrive/Desktop/madreceiba/optimizados";
const cacheDir = join(process.env.TEMP ?? root, "madreceiba-assets");
const publicDir = join(root, "public/madreceiba");
const amenityDir = join(publicDir, "amenities");

mkdirSync(cacheDir, { recursive: true });
mkdirSync(publicDir, { recursive: true });
mkdirSync(amenityDir, { recursive: true });

async function download(url, destination) {
  if (existsSync(destination)) return destination;
  const response = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0" },
  });
  if (!response.ok) {
    throw new Error(`No se pudo descargar ${url}: ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync(destination, buffer);
  return destination;
}

async function extractSvgImage(svgPath, destination) {
  if (existsSync(destination)) return destination;
  const source = readFileSync(svgPath, "utf8");
  const match = source.match(/data:image\/(jpeg|jpg|png|webp);base64,([^"]+)/);
  if (!match) throw new Error(`Sin imagen embebida en ${svgPath}`);
  writeFileSync(destination, Buffer.from(match[2], "base64"));
  return destination;
}

const amenities = [
  ["01-llegada", 1],
  ["02-casa-club", 2],
  ["03-noche", 3],
  ["04-wellness", 4],
  ["05-piscinas", 5],
  ["06-restaurante", 6],
  ["07-kids", 7],
  ["08-canchas", 8],
  ["09-parques", 9],
];

console.log("Optimizando logo y videos…");
copyFileSync(join(sourceDir, "madreceiba-logo-white.svg"), join(publicDir, "logo.svg"));
copyFileSync(join(sourceDir, "anim_gral.mp4"), join(publicDir, "anim-general.mp4"));
copyFileSync(join(sourceDir, "anim_casa.mp4"), join(publicDir, "anim-casa.mp4"));

console.log("Optimizando panoramas…");
await sharp(join(sourceDir, "pano_madreceiba.webp"))
  .resize(4096, 2048, { fit: "cover" })
  .webp({ quality: 82 })
  .toFile(join(publicDir, "pano-general.webp"));
await sharp(join(sourceDir, "pano_casa.webp"))
  .resize(4096, 2048, { fit: "cover" })
  .webp({ quality: 82 })
  .toFile(join(publicDir, "pano-casa.webp"));

console.log("Componiendo masterplan oficial…");
const masterplanSource = await download(
  "https://madreceiba.mx/cotizador/img/002ETAPA1.png",
  join(cacheDir, "masterplan.png"),
);
const masterplanBgSource = await download(
  "https://madreceiba.mx/cotizador/img/banner-form-bg.png",
  join(cacheDir, "masterplan-bg.png"),
);
const masterplanResized = await sharp(masterplanSource)
  .resize(1024, 768, { fit: "fill" })
  .png()
  .toBuffer();
// The official Etapa 1 layer has a large transparent cutout that reveals the
// botanical brand background. Keep that single official layer; do not layer a
// second plan underneath, which made the stages read as overlapping.
const masterplanBg = await sharp(masterplanBgSource)
  .flatten({ background: "#F1E8DD" })
  .resize(1366, 768, { fit: "cover" })
  .png()
  .toBuffer();
const masterplanComposite = await sharp(masterplanBg)
  .composite([{ input: masterplanResized, left: 171, top: 0 }])
  .png()
  .toBuffer();
await sharp(masterplanComposite)
  .webp({ quality: 90 })
  .toFile(join(publicDir, "masterplan.webp"));
await sharp(masterplanComposite)
  .resize(2200, 1650, { fit: "fill" })
  .webp({ quality: 80 })
  .toFile(join(publicDir, "masterplan-detalle.webp"));

console.log("Optimizando fotografías de amenidades…");
for (const [name, index] of amenities) {
  const svgPath = await download(
    `https://madreceiba.mx/img/amenities-img-${index}.svg`,
    join(cacheDir, `amenity-${index}.svg`),
  );
  const jpegPath = await extractSvgImage(svgPath, join(cacheDir, `amenity-${index}.jpg`));
  await sharp(jpegPath)
    .resize(1440, 810, { fit: "cover", position: "attention" })
    .webp({ quality: 68, effort: 6 })
    .toFile(join(amenityDir, `${name}.webp`));
}

console.log("Preparando lote C1-79…");
const lotSource = await download(
  "https://www.ekasa.mx/hubfs/Madreceiba26/Etapa%201%20-%20Cluster%201/71-80/1-79.png",
  join(cacheDir, "lote-c1-79.png"),
);
const lineworkBuffer = await sharp(lotSource)
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
const lineworkMeta = await sharp(lineworkBuffer).metadata();
const targetHeight = 1700;
const targetWidth = Math.round((lineworkMeta.width / lineworkMeta.height) * targetHeight);
await sharp(lineworkBuffer)
  .resize({ width: targetWidth, height: targetHeight, fit: "inside" })
  .webp({ quality: 88, alphaQuality: 100 })
  .toFile(join(publicDir, "lote-c1-79.webp"));

console.log("Preparando mapa oficial…");
const mapSource = await download(
  "https://madreceiba.mx/img/Mapa-MADRECEIBA.png",
  join(cacheDir, "mapa.png"),
);
await sharp(mapSource)
  .resize(1400, 1400, { fit: "cover" })
  .webp({ quality: 84 })
  .toFile(join(publicDir, "mapa.webp"));

console.log("Creando poster y OG…");
await sharp(join(amenityDir, "02-casa-club.webp"))
  .resize(1600, 900, { fit: "cover" })
  .modulate({ brightness: 0.92 })
  .webp({ quality: 68, effort: 6 })
  .toFile(join(publicDir, "poster-general.webp"));

const ogBase = await sharp(join(amenityDir, "02-casa-club.webp"))
  .resize(1200, 630, { fit: "cover" })
  .composite([
    {
      input: Buffer.from(
        `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#101b17" stop-opacity=".88"/>
              <stop offset=".65" stop-color="#101b17" stop-opacity=".28"/>
              <stop offset="1" stop-color="#101b17" stop-opacity=".55"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="630" fill="url(#g)"/>
          <text x="72" y="426" font-family="Georgia, serif" font-size="60" fill="#F1E8DD">Terrenos residenciales</text>
          <text x="72" y="490" font-family="Georgia, serif" font-size="60" fill="#F1E8DD">premium en Mérida.</text>
          <text x="74" y="552" font-family="Arial, sans-serif" font-size="18" letter-spacing="4" fill="#F1E8DD" opacity=".72">ETAPA 1 · 280 LOTES · DICIEMBRE 2028</text>
        </svg>`,
      ),
      top: 0,
      left: 0,
    },
  ])
  .jpeg({ quality: 86 })
  .toBuffer();
await sharp(ogBase).toFile(join(publicDir, "og.jpg"));

// Remove metadata from the SVGs that will be inlined where possible.
console.log("Listo. Assets generados en public/madreceiba.");
