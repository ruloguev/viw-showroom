import type {
  CasaDeltaAerialPin,
  CasaDeltaCoverSlide,
  CasaDeltaLevel,
  CasaDeltaMediaItem,
  CasaDeltaScene,
} from "@/types/casadelta.types";

export const CASADELTA_PROJECT = {
  name: "Casa Delta",
  tagline: "Recorre la casa antes de visitarla.",
  descriptor: "Showroom interactivo · Así se vende una casa hoy",
  shortLocation: "Casa Delta · Dos niveles",
  whatsappNumber: "525568661831",
  whatsappDisplay: "+52 55 6866 1831",
  email: "hola@ultea.space",
  developer: "ULTEA",
  developerUrl: "https://ultea.space",
} as const;

export const CASADELTA_FACADE = {
  day: "/casadelta/renders/fachada-dia.webp",
  night: "/casadelta/renders/fachada-noche.webp",
} as const;

/**
 * Portada playlist: the two films and a selection of gallery renders that
 * crossfade like a title sequence before the visitor enters the facade lobby.
 */
export const CASADELTA_COVER_SLIDES: CasaDeltaCoverSlide[] = [
  {
    id: "jardin",
    kind: "image",
    title: "Jardín",
    subtitle: "El exterior completo, jardín y piscina en una sola vista.",
    category: "exteriores",
    src: "/casadelta/renders/jardin.webp",
  },
  {
    id: "terraza-recamara",
    kind: "image",
    title: "Terraza de la recámara",
    subtitle: "Extensión privada de la recámara principal.",
    category: "exteriores",
    src: "/casadelta/renders/terraza-recamara.webp",
  },
  {
    id: "bano-vestidor",
    kind: "image",
    title: "Baño vestidor",
    subtitle: "Baño y vestidor en oak gris y herrería negro mate.",
    category: "interiores",
    src: "/casadelta/renders/bano-vestidor.webp",
  },
  {
    id: "segundo-nivel",
    kind: "image",
    title: "Segundo nivel",
    subtitle: "Tres recámaras arriba, entendidas en segundos.",
    category: "interiores",
    src: "/casadelta/renders/segundo-nivel.webp",
  },
  {
    id: "fachada-anim",
    kind: "video",
    label: "Cine",
    title: "Fachada en movimiento",
    src: "/casadelta/videos/fachada-anim.mp4",
    poster: "/casadelta/renders/fachada-dia.webp",
  },
  {
    id: "sala",
    kind: "image",
    label: "Interiores",
    title: "Sala de doble altura",
    src: "/casadelta/renders/sala.webp",
  },
  {
    id: "patio-central",
    kind: "image",
    label: "Exteriores",
    title: "Patio central",
    src: "/casadelta/renders/patio-central.webp",
  },
  {
    id: "piscina-anim",
    kind: "video",
    label: "Cine",
    title: "Piscina al atardecer",
    src: "/casadelta/videos/piscina-anim.mp4",
    poster: "/casadelta/renders/piscina-1.webp",
  },
  {
    id: "comedor",
    kind: "image",
    label: "Interiores",
    title: "Comedor",
    src: "/casadelta/renders/comedor.webp",
  },
  {
    id: "escalera",
    kind: "image",
    label: "Interiores",
    title: "Escalera escultórica",
    src: "/casadelta/renders/escalera.webp",
  },
  {
    id: "fachada-noche",
    kind: "image",
    label: "Exteriores",
    title: "Fachada · Noche",
    src: "/casadelta/renders/fachada-noche.webp",
  },
  {
    id: "recamara",
    kind: "image",
    label: "Interiores",
    title: "Recámara principal",
    src: "/casadelta/renders/recamara.webp",
  },
];

export const CASADELTA_STATS = [
  { value: "2", label: "niveles" },
  { value: "5", label: "espacios en 360°" },
  { value: "3", label: "recámaras" },
] as const;

/**
 * Renders and short films. Videos use their poster as `src` and the clip as
 * `videoSrc` so the gallery can show the same card frame for both media types.
 */
export const CASADELTA_MEDIA: CasaDeltaMediaItem[] = [
  {
    id: "fachada-dia",
    kind: "image",
    title: "Fachada · Día",
    subtitle:
      "Tu cliente llega a la casa desde su teléfono, a cualquier hora.",
    category: "exteriores",
    src: "/casadelta/renders/fachada-dia.webp",
    featured: true,
  },
  {
    id: "fachada-noche",
    kind: "image",
    title: "Fachada · Noche",
    subtitle:
      "De noche también se recorre: la luz vende la llegada.",
    category: "exteriores",
    src: "/casadelta/renders/fachada-noche.webp",
  },
  {
    id: "sala",
    kind: "image",
    title: "Sala de doble altura",
    subtitle:
      "Doble altura y ventanal al patio, en 360° desde cualquier lugar.",
    category: "interiores",
    src: "/casadelta/renders/sala.webp",
    featured: true,
  },
  {
    id: "comedor",
    kind: "image",
    title: "Comedor",
    subtitle:
      "El comedor junto al ventanal, listo para imaginarse viviendo ahí.",
    category: "interiores",
    src: "/casadelta/renders/comedor.webp",
  },
  {
    id: "cocina",
    kind: "image",
    title: "Cocina",
    subtitle:
      "Isla central y alacena abierta, sin esperar una visita guiada.",
    category: "interiores",
    src: "/casadelta/renders/cocina.webp",
  },
  {
    id: "recamara",
    kind: "image",
    title: "Recámara principal",
    subtitle:
      "Planta alta con salida a la terraza, recorrida sin subir un escalón.",
    category: "interiores",
    src: "/casadelta/renders/recamara.webp",
  },
  {
    id: "escalera",
    kind: "image",
    title: "Escalera escultórica",
    subtitle:
      "La escalera como firma de la casa, con su árbol interior.",
    category: "interiores",
    src: "/casadelta/renders/escalera.webp",
  },
  {
    id: "patio-central",
    kind: "image",
    title: "Patio central",
    subtitle:
      "El corazón de la casa, visible desde cada espacio.",
    category: "exteriores",
    src: "/casadelta/renders/patio-central.webp",
  },
  {
    id: "piscina-1",
    kind: "image",
    title: "Piscina",
    subtitle:
      "La piscina al atardecer, el cierre que se comparte solo.",
    category: "exteriores",
    src: "/casadelta/renders/piscina-1.webp",
    featured: true,
  },
  {
    id: "piscina-2",
    kind: "image",
    title: "Piscina · Atardecer",
    subtitle:
      "Desde el jardín, como lo vería tu cliente al llegar.",
    category: "exteriores",
    src: "/casadelta/renders/piscina-2.webp",
  },
  {
    id: "jardin",
    kind: "image",
    title: "Jardín",
    subtitle: "El exterior completo, jardín y piscina en una sola vista.",
    category: "exteriores",
    src: "/casadelta/renders/jardin.webp",
  },
  {
    id: "terraza-recamara",
    kind: "image",
    title: "Terraza de la recámara",
    subtitle: "Extensión privada de la recámara principal.",
    category: "exteriores",
    src: "/casadelta/renders/terraza-recamara.webp",
  },
  {
    id: "bano-vestidor",
    kind: "image",
    title: "Baño vestidor",
    subtitle: "Baño y vestidor en oak gris y herrería negro mate.",
    category: "interiores",
    src: "/casadelta/renders/bano-vestidor.webp",
  },
  {
    id: "segundo-nivel",
    kind: "image",
    title: "Segundo nivel",
    subtitle: "Tres recámaras arriba, entendidas en segundos.",
    category: "interiores",
    src: "/casadelta/renders/segundo-nivel.webp",
  },
  {
    id: "fachada-anim",
    kind: "video",
    title: "Fachada en movimiento",
    subtitle:
      "Video de portada: la primera impresión antes del recorrido.",
    category: "cine",
    src: "/casadelta/renders/fachada-dia.webp",
    videoSrc: "/casadelta/videos/fachada-anim.mp4",
  },
  {
    id: "piscina-anim",
    kind: "video",
    title: "Piscina al atardecer",
    subtitle:
      "Movimiento y luz cálida para detener el dedo en el feed.",
    category: "cine",
    src: "/casadelta/renders/piscina-2.webp",
    videoSrc: "/casadelta/videos/piscina-anim.mp4",
  },
];

export const CASADELTA_SCENES: CasaDeltaScene[] = [
  {
    id: "fachada",
    order: 1,
    name: "Fachada",
    shortName: "Fachada",
    subtitle: "Acceso principal · Empieza el recorrido",
    caption:
      "Así entra tu cliente: toca un aro y camina la casa.",
    cover: "/casadelta/renders/fachada-dia.webp",
    panorama: "/casadelta/panoramas/fachada-pano.webp",
    area: "2 niveles",
    specs: ["Acceso principal con pórtico", "Vista día y noche", "Estacionamiento al frente"],
    initialYawDeg: 0,
    links: [
      { targetId: "jardin", yawDeg: -7.5, pitchDeg: -3 },
      { targetId: "area-comun", yawDeg: 0.5, pitchDeg: -7 },
    ],
    infoTags: [
      { id: "acceso", label: "Acceso principal", yawDeg: 12.5, pitchDeg: -5, image: "/casadelta/renders/fachada-dia.webp", title: "Acceso principal", description: "Así entra tu cliente a la casa, desde su teléfono y a cualquier hora.", specs: ["Pórtico de acceso", "Herrería negro mate", "Estacionamiento al frente"] },
      { id: "niveles", label: "2 niveles", yawDeg: 1.2, pitchDeg: 14.4, image: "/casadelta/renders/segundo-nivel.webp", title: "Segundo nivel", description: "Tres recámaras arriba, vida social abajo. La planta se entiende sin leer un plano técnico.", specs: ["3 recámaras", "Recámara principal con terraza", "Baño vestidor"] },
    ],
  },
  {
    id: "area-comun",
    order: 2,
    name: "Vestíbulo",
    shortName: "Vestíbulo",
    subtitle: "Sala de 30.3 m² · Doble altura",
    caption:
      "30.3 m² de sala que se entienden en un vistazo, sin plano en PDF.",
    cover: "/casadelta/renders/sala.webp",
    panorama: "/casadelta/panoramas/area-comun-pano.webp",
    area: "30.3 m²",
    specs: ["Sala de doble altura", "Ventanal al patio central", "Estudio junto al acceso"],
    initialYawDeg: 0,
    links: [
      { targetId: "fachada", yawDeg: 76, pitchDeg: -12.5 },
      { targetId: "cocina-comedor", yawDeg: -101, pitchDeg: -10 },
      { targetId: "recamara", yawDeg: 151.5, pitchDeg: 20 },
    ],
    infoTags: [
      { id: "sala", label: "Sala · 30.3 m²", yawDeg: 17, pitchDeg: -3, image: "/casadelta/renders/sala.webp", title: "Sala", area: "30.3 m²", description: "Doble altura y ventanal al patio central. El espacio que se entiende en un vistazo.", specs: ["Doble altura", "Pisos Magnolia Tile 2:1", "Ventanal al patio"] },
      { id: "patio", label: "Patio central", yawDeg: -55.4, pitchDeg: -2.6, image: "/casadelta/renders/patio-central.webp", title: "Patio central", area: "≈ 14.5 m²", description: "El corazón de la casa, con su árbol, visible desde sala, comedor y escalera.", specs: ["Árbol central", "Luz natural a la planta baja", "Estancia al aire libre"] },
      { id: "escalera", label: "Escalera", yawDeg: 229, pitchDeg: -5.5, image: "/casadelta/renders/escalera.webp", title: "Escalera", description: "La firma de la casa: escalones con luz integrada y árbol interior.", specs: ["Luz integrada", "Árbol interior", "Herrería negro mate"] },
    ],
  },
  {
    id: "cocina-comedor",
    order: 4,
    name: "Cocina y comedor",
    shortName: "Cocina",
    subtitle: "Planta baja · Cocina y comedor",
    caption:
      "Cocina abierta y comedor junto al ventanal, en un solo recorrido.",
    cover: "/casadelta/renders/comedor.webp",
    panorama: "/casadelta/panoramas/cocina-comedor-pano.webp",
    area: "≈ 34 m²",
    specs: ["Cocina abierta con isla", "Comedor junto al ventanal", "Salida al jardín"],
    initialYawDeg: 0,
    links: [
      { targetId: "area-comun", yawDeg: 88.1, pitchDeg: -11.4 },
      { targetId: "jardin", yawDeg: -87, pitchDeg: -10.5 },
    ],
    infoTags: [
      { id: "isla", label: "Cocina · isla central", yawDeg: -180, pitchDeg: -4, image: "/casadelta/renders/cocina.webp", title: "Cocina", description: "Cocina abierta con isla central y alacena abierta, sin esperar visita guiada.", specs: ["Isla con cubierta de mármol perla blanca", "Maderería en oak gris", "Pisos Magnolia Tile 2:1"] },
      { id: "comedor", label: "Comedor · ≈34 m²", yawDeg: -15.9, pitchDeg: -5.4, image: "/casadelta/renders/comedor.webp", title: "Comedor", area: "≈ 34 m² con cocina", description: "Junto al ventanal y con salida al jardín, listo para imaginarse viviendo ahí.", specs: ["Junto al ventanal", "Salida al jardín", "Luz de piso a techo"] },
    ],
  },
  {
    id: "jardin",
    order: 5,
    name: "Jardín y piscina",
    shortName: "Jardín",
    subtitle: "Exterior · Jardín y piscina",
    caption:
      "El exterior completo, sin depender del clima ni del horario.",
    cover: "/casadelta/renders/piscina-1.webp",
    panorama: "/casadelta/panoramas/jardin-pano.webp",
    area: "≈ 85 m²",
    specs: ["Piscina con muro de piedra", "Patio central con árbol", "Vegetación perimetral"],
    initialYawDeg: 0,
    links: [
      { targetId: "cocina-comedor", yawDeg: 174.8, pitchDeg: -8.3 },
      { targetId: "fachada", yawDeg: 177.5, pitchDeg: -4.5 },
    ],
    infoTags: [
      { id: "piscina", label: "Piscina", yawDeg: 0, pitchDeg: -12.5, image: "/casadelta/renders/piscina-1.webp", title: "Piscina", description: "Espejo de agua con muro de piedra y luz rasante al caer la tarde.", specs: ["Muro de piedra", "Luz de tarde", "Vegetación perimetral"] },
      { id: "jardin", label: "Jardín · ≈85 m²", yawDeg: -55.5, pitchDeg: -17.5, image: "/casadelta/renders/jardin.webp", title: "Jardín", area: "≈ 85 m²", description: "El exterior completo, sin depender del clima ni del horario de visita.", specs: ["Jardín y piscina", "Patio central", "Vegetación que envuelve la casa"] },
    ],
  },
  {
    id: "recamara",
    order: 3,
    name: "Recámara principal",
    shortName: "Recámara",
    subtitle: "Planta alta · Recámara principal",
    caption:
      "Luz de tarde y terraza propia, vistos desde arriba.",
    cover: "/casadelta/renders/recamara.webp",
    panorama: "/casadelta/panoramas/recamara-pano.webp",
    area: "≈ 24 m²",
    specs: ["Planta alta con terraza propia", "Baño vestidor", "Luz de tarde"],
    initialYawDeg: 0,
    links: [
      { targetId: "area-comun", yawDeg: 130, pitchDeg: -35 },
      { targetId: "jardin", yawDeg: 96, pitchDeg: -19.5 },
    ],
    infoTags: [
      { id: "recamara", label: "Recámara · ≈24 m²", yawDeg: -25, pitchDeg: -9, image: "/casadelta/renders/recamara.webp", title: "Recámara principal", area: "≈ 24 m²", description: "Planta alta con luz de tarde, terraza propia y baño vestidor.", specs: ["Terraza propia", "Baño vestidor", "Maderería en oak gris"] },
      { id: "terraza", label: "Terraza propia", yawDeg: -91, pitchDeg: -9, image: "/casadelta/renders/terraza-recamara.webp", title: "Terraza de la recámara", description: "Extensión privada de la recámara principal, sobre el acceso.", specs: ["Salida directa de la recámara", "Herrería negro mate", "Vista al frente"] },
      { id: "bano", label: "Baño vestidor", yawDeg: 81.5, pitchDeg: -7.5, image: "/casadelta/renders/bano-vestidor.webp", title: "Baño vestidor", description: "Baño y vestidor de la recámara principal, en el mismo lenguaje de materiales.", specs: ["Vestidor integrado", "Maderería en oak gris", "Herrería negro mate"] },
    ],
  },
];

export const CASADELTA_LEVELS: CasaDeltaLevel[] = [
  {
    id: "baja",
    label: "Planta baja",
    title: "Planta baja, entendida en segundos.",
    description:
      "Tu cliente ubica cada espacio sin leer un plano técnico: sala, cocina, comedor y patio en una sola vista.",
    image: "/casadelta/planos/planta-baja.webp",
    rooms: [
      { name: "Cocina", note: "Isla central y alacena abierta", zone: { x: 52, y: 62, w: 30, h: 22 } },
      { name: "Comedor", note: "Junto al ventanal y la terraza", zone: { x: 52, y: 40, w: 30, h: 20 } },
      { name: "Patio central", note: "Árbol y estancia al aire libre", zone: { x: 38, y: 42, w: 16, h: 24 } },
      { name: "Escalera", note: "Luz integrada y árbol interior", zone: { x: 30, y: 46, w: 10, h: 18 } },
      { name: "Sala", note: "Doble altura y estancia abierta", zone: { x: 16, y: 58, w: 24, h: 28 } },
      { name: "Estudio", note: "Espacio flexible en planta baja", zone: { x: 16, y: 34, w: 18, h: 20 } },
    ],
  },
  {
    id: "alta",
    label: "Planta alta",
    title: "Planta alta, sin subir un escalón.",
    description:
      "Tres recámaras y la terraza de la principal, claras antes de la primera visita.",
    image: "/casadelta/planos/planta-alta.webp",
    rooms: [
      { name: "Recámara principal", note: "Con salida a la terraza", zone: { x: 14, y: 56, w: 28, h: 30 } },
      { name: "Recámara 2", note: "Orientada al jardín", zone: { x: 56, y: 34, w: 24, h: 22 } },
      { name: "Recámara 3", note: "En el extremo opuesto del nivel", zone: { x: 56, y: 60, w: 24, h: 24 } },
      { name: "Sala", note: "Doble altura vista desde arriba", zone: { x: 16, y: 58, w: 24, h: 28 } },
      { name: "Patio central", note: "Vacío y vegetación", zone: { x: 38, y: 42, w: 16, h: 24 } },
    ],
  },
];

export const CASADELTA_AERIAL_PINS: CasaDeltaAerialPin[] = [
  {
    id: "casa",
    label: "Casa Delta",
    x: 50,
    y: 48,
    description:
      "La casa ocupa el centro del terreno: dos niveles, cubierta inclinada y ventanales de piso a techo.",
  },
  {
    id: "piscina",
    label: "Piscina",
    x: 49,
    y: 7.5,
    description:
      "Espejo de agua al fondo del terreno, con muro iluminado y vegetación de borde.",
  },
  {
    id: "patio",
    label: "Patio central",
    x: 59.5,
    y: 53,
    description:
      "El corazón de la casa, visible desde cada espacio.",
  },
  {
    id: "jardin",
    label: "Jardín",
    x: 22,
    y: 40,
    description:
      "Área verde perimetral que envuelve la casa y separa las vistas del entorno.",
  },
  {
    id: "acceso",
    label: "Acceso",
    x: 50,
    y: 92,
    description:
      "Llegada desde la calle y estacionamiento de piedra frente al acceso principal.",
  },
];
