import {
  MIRAVEL_LIST_REVENUE_MXN,
  MIRAVEL_LOTS,
  MIRAVEL_SELLABLE_AREA_M2,
  MIRAVEL_WEIGHTED_AREA_M2,
  MIRAVEL_WEIGHTED_AVG_PRICE_PER_M2,
} from "@/data/miravel-lotes";
import type {
  MiravelAmenity,
  MiravelFinancialLine,
  MiravelScene,
  MiravelStation,
  MiravelStatus,
  MiravelVideo,
} from "@/types/miravel.types";

export const MIRAVEL_PROJECT = {
  name: "Miravel",
  wordmark: "Miravel",
  tagline:
    "Un lugar para crear tus propias historias entre bosque, lago y arquitectura con alma.",
  location: "Experiencia residencial temática · En los bosques de la falda del volcán",
  shortLocation: "En los bosques de la falda del volcán",
  coordinates: {
    lat: 19.0224,
    lng: -98.6278,
    display: "19°01′ N · 98°38′ O",
  },
  addressNote: "Ubicación ficticia de demostración · Acceso privado",
  whatsappNumber: "525568661831",
  whatsappDisplay: "+52 55 6866 1831",
  email: "hola@miravel.mx",
  distances: [
    { label: "Puebla", value: "45 min" },
    { label: "Ciudad de México", value: "90 min" },
    { label: "Aeropuerto internacional", value: "60 min" },
  ],
} as const;

const availableLots = MIRAVEL_LOTS.filter((lot) => lot.status === "disponible");
const availablePrices = availableLots.map((lot) => lot.listPrice);

export const MIRAVEL_STATS = {
  totalLots: MIRAVEL_LOTS.length,
  available: availableLots.length,
  reserved: MIRAVEL_LOTS.filter((lot) => lot.status === "apartado").length,
  sold: MIRAVEL_LOTS.filter((lot) => lot.status === "vendido").length,
  availablePriceMin: Math.min(...availablePrices),
  availablePriceMax: Math.max(...availablePrices),
  areaMin: Math.min(...MIRAVEL_LOTS.map((lot) => lot.areaM2)),
  areaMax: Math.max(...MIRAVEL_LOTS.map((lot) => lot.areaM2)),
  availableAreaMin: Math.min(...availableLots.map((lot) => lot.areaM2)),
  availableAreaMax: Math.max(...availableLots.map((lot) => lot.areaM2)),
  totalAreaM2: MIRAVEL_SELLABLE_AREA_M2,
  stationCount: 10,
  sceneCount: 15,
} as const;

export const MIRAVEL_STATUS_COUNTS: Record<MiravelStatus, number> = {
  disponible: MIRAVEL_STATS.available,
  apartado: MIRAVEL_STATS.reserved,
  vendido: MIRAVEL_STATS.sold,
};

/**
 * 15 paradas del recorrido, en el orden del plano `puntos_rv.pdf`.
 * Diez de ellas son rincones narrativos; las otras cinco son paradas
 * complementarias (portal, residencial, casa muestra, piscina y terraza).
 */
/**
 * Lot that hosts the model home. Explicit in the scene data: the
 * Casa Muestra stop subtitle reads "Lote 19 · Arquitectura posible".
 */
export const MIRAVEL_MODEL_HOME_LOT_ID = "L-19";

export const MIRAVEL_SCENES: MiravelScene[] = [
  {
    id: "arcos-del-asombro",
    order: 1,
    name: "Los Arcos del Asombro",
    shortName: "Arcos del Asombro",
    subtitle: "Acceso · El umbral",
    stationId: "arcos-del-asombro",
    cover: "/miravel/covers/01-arcos-del-asombro.webp",
    panorama: "/miravel/panoramas/01-arcos-del-asombro.webp",
    videoIndex: 0,
    point: [34.4, 604.4],
    angleDeg: 0.3,
    northOffsetDeg: 1.5,
    hotspotPitchDeg: -2.5,
  },
  {
    id: "pilar-de-la-templanza",
    order: 2,
    name: "El Pilar de la Templanza",
    shortName: "Pilar de la Templanza",
    subtitle: "Plaza de llegada · Eje vertical",
    stationId: "pilar-de-la-templanza",
    cover: "/miravel/covers/02-pilar-de-la-templanza.webp",
    panorama: "/miravel/panoramas/02-pilar-de-la-templanza.webp",
    videoIndex: 1,
    point: [253.6, 608.7],
    angleDeg: 23.5,
    northOffsetDeg: 20.6,
    hotspotPitchDeg: -3,
  },
  {
    id: "portal-del-muelle",
    order: 3,
    name: "Portal del Muelle de los Susurros",
    shortName: "Portal del Muelle",
    subtitle: "Paseo del Alba · Entrada al lago",
    stationId: null,
    cover: "/miravel/covers/03-portal-del-muelle.webp",
    panorama: "/miravel/panoramas/03-portal-del-muelle.webp",
    videoIndex: null,
    point: [796.3, 660.4],
    angleDeg: 0.3,
    northOffsetDeg: 1.6,
    hotspotPitchDeg: -3.9,
  },
  {
    id: "mirador-del-muelle",
    order: 4,
    name: "El Muelle de los Susurros",
    shortName: "Muelle de los Susurros",
    subtitle: "Mirador sobre el lago",
    stationId: "muelle-de-los-susurros",
    cover: "/miravel/covers/04-mirador-del-muelle.webp",
    panorama: "/miravel/panoramas/04-mirador-del-muelle.webp",
    videoIndex: null,
    point: [1020.9, 660.4],
    angleDeg: 0.3,
    northOffsetDeg: 3.5,
    hotspotPitchDeg: -4.1,
  },
  {
    id: "lago-de-la-compasion",
    order: 5,
    name: "El Lago de la Compasión",
    shortName: "Lago de la Compasión",
    subtitle: "Ribera sur · Agua y reflejo",
    stationId: "lago-de-la-compasion",
    cover: "/miravel/covers/05-lago-de-la-compasion.webp",
    panorama: "/miravel/panoramas/05-lago-de-la-compasion.webp",
    videoIndex: 2,
    point: [915.2, 725.8],
    angleDeg: -25.1,
    northOffsetDeg: -3.8,
    hotspotPitchDeg: -3.7,
  },
  {
    id: "residencial",
    order: 6,
    name: "Residencial",
    shortName: "Residencial",
    subtitle: "Paseo del Alba · Lotes frente al lago",
    stationId: null,
    cover: "/miravel/covers/06-residencial.webp",
    panorama: "/miravel/panoramas/06-residencial.webp",
    videoIndex: null,
    point: [1227.5, 531.7],
    angleDeg: -53.1,
    northOffsetDeg: 28,
    hotspotPitchDeg: -4.5,
  },
  {
    id: "casa-muestra",
    order: 7,
    name: "Casa Muestra",
    shortName: "Casa Muestra",
    subtitle: "Lote 19 · Arquitectura posible",
    stationId: null,
    cover: "/miravel/covers/07-casa-muestra.webp",
    panorama: "/miravel/panoramas/07-casa-muestra.webp",
    videoIndex: null,
    point: [1211.0, 400.8],
    angleDeg: 0.3,
    northOffsetDeg: -3,
    hotspotPitchDeg: -7.5,
  },
  {
    id: "casa-de-las-virtudes",
    order: 8,
    name: "La Casa de las Virtudes",
    shortName: "Casa de las Virtudes",
    subtitle: "Casa club · El corazón de Miravel",
    stationId: "casa-de-las-virtudes",
    cover: "/miravel/covers/08-casa-de-las-virtudes.webp",
    panorama: "/miravel/panoramas/08-casa-de-las-virtudes.webp",
    videoIndex: 3,
    point: [1381.2, 567.7],
    angleDeg: 26.7,
    northOffsetDeg: 14.1,
    hotspotPitchDeg: -3.9,
  },
  {
    id: "arbol-de-la-cordura",
    order: 9,
    name: "El Árbol de la Cordura",
    shortName: "Árbol de la Cordura",
    subtitle: "Claro del bosque · Raíz y centro",
    stationId: "arbol-de-la-cordura",
    cover: "/miravel/covers/09-arbol-de-la-cordura.webp",
    panorama: "/miravel/panoramas/09-arbol-de-la-cordura.webp",
    videoIndex: null,
    point: [1511.1, 507.9],
    angleDeg: 90.3,
    northOffsetDeg: 3.5,
    hotspotPitchDeg: -5,
  },
  {
    id: "escalera-de-la-sabiduria",
    order: 10,
    name: "La Escalera de la Sabiduría",
    shortName: "Escalera de la Sabiduría",
    subtitle: "Casa de las Virtudes · Nivel superior",
    stationId: "escalera-de-la-sabiduria",
    cover: "/miravel/covers/10-escalera-de-la-sabiduria.webp",
    panorama: "/miravel/panoramas/10-escalera-de-la-sabiduria.webp",
    videoIndex: null,
    point: [1484.9, 611.5],
    angleDeg: 90.3,
    northOffsetDeg: -3,
    hotspotPitchDeg: -6,
  },
  {
    id: "auditorio-de-los-suspiros",
    order: 11,
    name: "El Auditorio de los Suspiros",
    shortName: "Auditorio de los Suspiros",
    subtitle: "Casa de las Virtudes · Sala de encuentro",
    stationId: "auditorio-de-los-suspiros",
    cover: "/miravel/covers/11-auditorio-de-los-suspiros.webp",
    panorama: "/miravel/panoramas/11-auditorio-de-los-suspiros.webp",
    videoIndex: null,
    point: [1511.1, 663.2],
    angleDeg: 0.3,
    northOffsetDeg: 5.5,
    hotspotPitchDeg: -6,
  },
  {
    id: "piscina",
    order: 12,
    name: "Piscina",
    shortName: "Piscina",
    subtitle: "Jardín de agua · Descanso",
    stationId: null,
    cover: "/miravel/covers/12-piscina.webp",
    panorama: "/miravel/panoramas/12-piscina.webp",
    videoIndex: null,
    point: [1453.7, 802.2],
    angleDeg: -26.7,
    northOffsetDeg: -15.3,
    hotspotPitchDeg: -5.4,
  },
  {
    id: "terraza",
    order: 13,
    name: "Terraza",
    shortName: "Terraza",
    subtitle: "Casa de las Virtudes · Mirador abierto",
    stationId: null,
    cover: "/miravel/covers/13-terraza.webp",
    panorama: "/miravel/panoramas/13-terraza.webp",
    videoIndex: null,
    point: [1499.4, 707.6],
    angleDeg: -152.6,
    northOffsetDeg: 5.4,
    hotspotPitchDeg: -15.2,
  },
  {
    id: "bosque-de-miravel",
    order: 14,
    name: "El Bosque de Miravel",
    shortName: "Bosque de Miravel",
    subtitle: "Reserva natural · Silencio vivo",
    stationId: "bosque-de-miravel",
    cover: "/miravel/covers/14-bosque-de-miravel.webp",
    panorama: "/miravel/panoramas/14-bosque-de-miravel.webp",
    videoIndex: null,
    point: [1650.0, 671.1],
    angleDeg: 90.3,
    northOffsetDeg: 14,
    hotspotPitchDeg: -5,
  },
  {
    id: "pozo-de-las-tormentas",
    order: 15,
    name: "El Pozo de las Tormentas",
    shortName: "Pozo de las Tormentas",
    subtitle: "Claro alto · Agua, piedra y tiempo",
    stationId: "pozo-de-las-tormentas",
    cover: "/miravel/covers/15-pozo-de-las-tormentas.webp",
    panorama: "/miravel/panoramas/15-pozo-de-las-tormentas.webp",
    videoIndex: null,
    point: [1537.3, 404.0],
    angleDeg: -89.7,
    northOffsetDeg: 0,
    hotspotPitchDeg: -6.5,
  },
];

/** Diez rincones narrativos en el orden pedido para el recorrido. */
export const MIRAVEL_STATIONS: MiravelStation[] = [
  {
    id: "arcos-del-asombro",
    number: 1,
    name: "Los Arcos del Asombro",
    virtue: "Asombro",
    tagline: "La entrada se cruza una vez; la mirada cambia para siempre.",
    copy: "Dos arcos de piedra, hiedra y sombra marcan el umbral entre la prisa y la presencia. Aquí no se llega a un fraccionamiento: se entra a un estado de ánimo. Miravel comienza cuando aceptas que lo extraordinario también puede ser tu vida cotidiana.",
    sceneId: "arcos-del-asombro",
  },
  {
    id: "pilar-de-la-templanza",
    number: 2,
    name: "El Pilar de la Templanza",
    virtue: "Templanza",
    tagline: "Un eje vertical para recordar la medida justa.",
    copy: "El pilar se alza en la plaza de llegada como una columna de piedra y luz. Su nombre honra la templanza: la fuerza que no necesita exceso. Entre el bosque y el lago, invita a elegir con calma, a construir sin ruido y a vivir con lo necesario, bien hecho.",
    sceneId: "pilar-de-la-templanza",
  },
  {
    id: "lago-de-la-compasion",
    number: 3,
    name: "El Lago de la Compasión",
    virtue: "Compasión",
    tagline: "El agua recoge el cielo y devuelve silencio.",
    copy: "El lago es el espejo de Miravel. Su superficie serena contiene el cielo, los árboles y la arquitectura, y enseña que mirar con calma también es una forma de cuidar. Sentarse en su ribera es aceptar que la belleza más honda siempre invita a compartirse.",
    sceneId: "lago-de-la-compasion",
  },
  {
    id: "muelle-de-los-susurros",
    number: 4,
    name: "El Muelle de los Susurros",
    virtue: "Escucha",
    tagline: "Un lugar para bajar la voz y escuchar lo que importa.",
    copy: "La madera del muelle avanza sobre el agua y se convierte en un pequeño mirador hacia dentro. Aquí los susurros tienen espacio: una conversación pendiente, una idea que pide calma, una promesa que merece decirse despacio. El lago hace el resto.",
    sceneId: "mirador-del-muelle",
  },
  {
    id: "bosque-de-miravel",
    number: 5,
    name: "El Bosque de Miravel",
    virtue: "Refugio",
    tagline: "La naturaleza no es el fondo: es la casa.",
    copy: "Cientos de árboles forman un dosel que filtra la luz y amortigua el mundo. El bosque de Miravel no se diseña desde cero: se protege, se acompaña y se recorre. Perderse un rato entre sus troncos es la manera más sencilla de volver a encontrarse.",
    sceneId: "bosque-de-miravel",
  },
  {
    id: "arbol-de-la-cordura",
    number: 6,
    name: "El Árbol de la Cordura",
    virtue: "Cordura",
    tagline: "Crecer hacia arriba sin olvidar las raíces.",
    copy: "Un árbol longevo preside el claro y sostiene con su copa el techo del bosque. Representa la cordura de saber qué importa, qué se cultiva con paciencia y qué se deja pasar. Bajo su sombra, las decisiones se vuelven más simples y el futuro se ve con claridad.",
    sceneId: "arbol-de-la-cordura",
  },
  {
    id: "casa-de-las-virtudes",
    number: 7,
    name: "La Casa de las Virtudes",
    virtue: "Carácter",
    tagline: "La casa club donde la comunidad se reconoce.",
    copy: "Piedra, madera, arcos y vegetación conviven en un edificio que parece haber crecido con el paisaje. La Casa de las Virtudes reúne los espacios que dan carácter a Miravel: conversación, cultura, mesa y descanso. Es el corazón social del proyecto y la prueba de que lo común también puede ser extraordinario.",
    sceneId: "casa-de-las-virtudes",
  },
  {
    id: "auditorio-de-los-suspiros",
    number: 8,
    name: "El Auditorio de los Suspiros",
    virtue: "Emoción",
    tagline: "Un espacio para que el arte y la música respiren.",
    copy: "Bóvedas de ladrillo, penumbra cálida y un piano que espera. El Auditorio de los Suspiros es el lugar de las historias que se cuentan en voz baja y de las emociones que se escuchan fuerte. Aquí la comunidad se reúne para celebrar, aprender y conmoverse.",
    sceneId: "auditorio-de-los-suspiros",
  },
  {
    id: "escalera-de-la-sabiduria",
    number: 9,
    name: "La Escalera de la Sabiduría",
    virtue: "Sabiduría",
    tagline: "Subir despacio también es avanzar.",
    copy: "Una escalera helicoidal de madera y luz conecta los niveles de la Casa de las Virtudes como una metáfora del aprendizaje: cada peldaño cambia la perspectiva. Su recorrido invita a la curiosidad, a la lectura, a la conversación y a mirar el proyecto desde una altura distinta.",
    sceneId: "escalera-de-la-sabiduria",
  },
  {
    id: "pozo-de-las-tormentas",
    number: 10,
    name: "El Pozo de las Tormentas",
    virtue: "Fortaleza",
    tagline: "El agua que se guarda también sabe de resiliencia.",
    copy: "Entre flores silvestres y árboles de altura, el pozo recuerda que toda calma se sostiene en haber atravesado la tormenta. Es el cierre perfecto del recorrido: la fuerza tranquila de quien conoce sus raíces, cuida su entorno y está listo para florecer de nuevo.",
    sceneId: "pozo-de-las-tormentas",
  },
];

export const MIRAVEL_VIDEOS: MiravelVideo[] = [
  {
    id: "acceso",
    label: "Acceso",
    title: "Los Arcos del Asombro",
    caption: "Cruzar el umbral es aceptar que algo distinto está por comenzar.",
    src: "/miravel/videos/acceso.mp4",
    poster: "/miravel/covers/01-arcos-del-asombro.webp",
    sceneId: "arcos-del-asombro",
  },
  {
    id: "torre",
    label: "Torre",
    title: "El Pilar de la Templanza",
    caption: "Un eje vertical que invita a medir la fuerza con la serenidad.",
    src: "/miravel/videos/torre.mp4",
    poster: "/miravel/covers/02-pilar-de-la-templanza.webp",
    sceneId: "pilar-de-la-templanza",
  },
  {
    id: "lago",
    label: "Lago",
    title: "El Lago de la Compasión",
    caption: "El agua recoge el cielo y devuelve silencio.",
    src: "/miravel/videos/lago.mp4",
    poster: "/miravel/covers/05-lago-de-la-compasion.webp",
    sceneId: "lago-de-la-compasion",
  },
  {
    id: "lluvia",
    label: "Lluvia",
    title: "Lluvia sobre la Casa de las Virtudes",
    caption: "La piedra, la madera y la lluvia conversan en el mismo idioma.",
    src: "/miravel/videos/lluvia.mp4",
    poster: "/miravel/covers/08-casa-de-las-virtudes.webp",
    sceneId: "casa-de-las-virtudes",
  },
];

export const MIRAVEL_AMENITIES: MiravelAmenity[] = [
  {
    id: "casa-de-las-virtudes",
    name: "La Casa de las Virtudes",
    category: "Casa club",
    stat: "Corazón social",
    description:
      "El edificio principal reúne estancias, terraza, restaurante, biblioteca y auditorio. Un lugar para encontrarse, celebrar y compartir al ritmo del campo.",
    image: "/miravel/amenities/02-casa-de-las-virtudes.webp",
  },
  {
    id: "arcos-del-asombro",
    name: "Los Arcos del Asombro",
    category: "Acceso",
    description:
      "El umbral de piedra que recibe a propietarios y visitantes con un gesto de solemnidad y asombro.",
    image: "/miravel/amenities/01-caseta-de-acceso.webp",
  },
  {
    id: "lago-de-la-compasion",
    name: "Lago de la Compasión",
    category: "Agua",
    stat: "Espejo de luz",
    description:
      "Un cuerpo de agua sereno que organiza el paisaje y regala atardeceres frente a los lotes de la ribera.",
    image: "/miravel/amenities/03-lago-de-la-compasion.webp",
  },
  {
    id: "muelle-mirador",
    name: "Muelle Mirador",
    category: "Ribera",
    description:
      "Una plataforma de madera sobre el lago para conversar despacio, leer o simplemente mirar.",
    image: "/miravel/amenities/04-muelle-mirador.webp",
  },
  {
    id: "bosque-de-miravel",
    name: "Bosque de Miravel",
    category: "Paisaje",
    stat: "Reserva viva",
    description:
      "Senderos y claros entre árboles de altura que protegen el microclima y el silencio del lugar.",
    image: "/miravel/amenities/05-bosque-de-miravel.webp",
  },
  {
    id: "auditorio-de-los-suspiros",
    name: "Auditorio de los Suspiros",
    category: "Cultura",
    description:
      "Un foro íntimo de bóvedas de ladrillo para música, lecturas y encuentros de la comunidad.",
    image: "/miravel/amenities/06-auditorio-de-los-suspiros.webp",
  },
  {
    id: "biblioteca-cafe",
    name: "Biblioteca & Café",
    category: "Encuentro",
    description:
      "Estantes, luz natural y una buena taza para las tardes lentas y las ideas que necesitan espacio.",
    image: "/miravel/amenities/07-biblioteca-cafe.webp",
  },
  {
    id: "piscina",
    name: "Piscina",
    category: "Bienestar",
    description:
      "Un jardín de agua rodeado de vegetación para nadar, descansar y refrescar los días de sol.",
    image: "/miravel/amenities/08-piscina.webp",
  },
  {
    id: "restaurante",
    name: "Restaurante",
    category: "Mesa",
    description:
      "Cocina de temporada y producto local en un espacio pensado para compartir sin prisa.",
    image: "/miravel/amenities/09-restaurante.webp",
  },
  {
    id: "terraza",
    name: "Terraza",
    category: "Estancia",
    description:
      "Una cubierta abierta al bosque y al lago, con sombra de pérgolas y brisa de montaña.",
    image: "/miravel/amenities/10-terraza.webp",
  },
  {
    id: "esparcimiento",
    name: "Esparcimiento al aire libre",
    category: "Familia",
    description:
      "Áreas verdes, juegos y rincones de descanso para todas las edades, integrados al paisaje.",
    image: "/miravel/amenities/11-esparcimiento-al-aire-libre.webp",
  },
];

const LAND_COST_MXN = 22_000_000;
const CONTINGENCY_RATE = 0.08;
const TARGET_DEVELOPER_MARGIN_RATE = 0.24;
const BASE_PRICE_PER_M2 = 2700;
const PRICE_ROUNDING_MXN = 1000;

const INFRASTRUCTURE_LINES: MiravelFinancialLine[] = [
  {
    id: "urbanizacion",
    label: "Urbanización y vialidades",
    amountMxn: 18_500_000,
    note: "Paseo del Alba, callejones interiores, redes, acceso y caseta.",
  },
  {
    id: "amenidades",
    label: "Amenidades y paisaje",
    amountMxn: 16_800_000,
    note: "Casa de las Virtudes, auditorio, piscina, muelle, lago, bosque, pozo y arcos.",
  },
  {
    id: "diseno-permisos",
    label: "Diseño, permisos y gestión",
    amountMxn: 4_200_000,
    note: "Proyecto ejecutivo, estudios, licencias, dirección de obra y comercialización.",
  },
];

const INFRASTRUCTURE_SUBTOTAL_MXN = INFRASTRUCTURE_LINES.reduce(
  (total, line) => total + line.amountMxn,
  0,
);
const CONTINGENCY_MXN = Math.round(
  INFRASTRUCTURE_SUBTOTAL_MXN * CONTINGENCY_RATE,
);
const INFRASTRUCTURE_TOTAL_MXN = INFRASTRUCTURE_SUBTOTAL_MXN + CONTINGENCY_MXN;
const TOTAL_COST_MXN = LAND_COST_MXN + INFRASTRUCTURE_TOTAL_MXN;
const REQUIRED_REVENUE_MXN = TOTAL_COST_MXN / (1 - TARGET_DEVELOPER_MARGIN_RATE);
const DEVELOPER_MARGIN_MXN = MIRAVEL_LIST_REVENUE_MXN - TOTAL_COST_MXN;
const DEVELOPER_MARGIN_RATE = DEVELOPER_MARGIN_MXN / MIRAVEL_LIST_REVENUE_MXN;

export const MIRAVEL_FINANCIAL_MODEL = {
  landCostMxn: LAND_COST_MXN,
  infrastructureLines: INFRASTRUCTURE_LINES,
  infrastructureSubtotalMxn: INFRASTRUCTURE_SUBTOTAL_MXN,
  contingencyRate: CONTINGENCY_RATE,
  contingencyMxn: CONTINGENCY_MXN,
  infrastructureTotalMxn: INFRASTRUCTURE_TOTAL_MXN,
  totalCostMxn: TOTAL_COST_MXN,
  targetDeveloperMarginRate: TARGET_DEVELOPER_MARGIN_RATE,
  requiredRevenueMxn: REQUIRED_REVENUE_MXN,
  basePricePerM2: BASE_PRICE_PER_M2,
  priceRoundingMxn: PRICE_ROUNDING_MXN,
  revenueAtListMxn: MIRAVEL_LIST_REVENUE_MXN,
  developerMarginMxn: DEVELOPER_MARGIN_MXN,
  developerMarginRate: DEVELOPER_MARGIN_RATE,
  sellableAreaM2: MIRAVEL_SELLABLE_AREA_M2,
  weightedAreaM2: MIRAVEL_WEIGHTED_AREA_M2,
  weightedAvgMultiplier: MIRAVEL_WEIGHTED_AREA_M2 / MIRAVEL_SELLABLE_AREA_M2,
  weightedAvgPricePerM2: MIRAVEL_WEIGHTED_AVG_PRICE_PER_M2,
  multiplierRules: [
    { label: "Categoría estándar", value: "1.00×", note: "Base del modelo." },
    {
      label: "Categoría plus",
      value: "1.04×",
      note: "Intermedia: +4% sobre la base.",
    },
    {
      label: "Categoría premium",
      value: "1.08×",
      note: "Premium: +8% sobre la base.",
    },
    {
      label: "Ribera del lago",
      value: "+0.02×",
      note: "Proximidad al lago: +2% adicional.",
    },
    {
      label: "Proximidad a amenidades",
      value: "+0.02×",
      note: "Lotes 15–20, 23, 33–35 y 39–45: +2% adicional.",
    },
  ],
  statusAssumptions: {
    disponible: "Inventario inicial de demostración.",
    apartado: "Señal de apartado registrada; precio de lista vigente.",
    vendido: "Operación cerrada; se conserva como referencia histórica.",
  },
} as const;

export const MIRAVEL_STATUS_LABELS: Record<MiravelStatus, string> = {
  disponible: "Disponible",
  apartado: "Apartado",
  vendido: "Vendido",
};

export const MIRAVEL_CATEGORY_LABELS = {
  estandar: "Estándar",
  plus: "Plus",
  premium: "Premium",
} as const;

export const MIRAVEL_ZONE_LABELS = {
  interior: "Interior",
  ribera: "Ribera del lago",
} as const;
