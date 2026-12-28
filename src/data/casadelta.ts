import type {
  CasaDeltaAerialPin,
  CasaDeltaCoverSlide,
  CasaDeltaLevel,
  CasaDeltaMediaItem,
  CasaDeltaScene,
} from "@/types/casadelta.types";

export const CASADELTA_PROJECT = {
  name: "Casa Delta",
  tagline: "Luz, madera y calma.",
  descriptor: "Residencia de autor · Showroom interactivo",
  shortLocation: "Casa Delta · Dos niveles",
  whatsappNumber: "525568661831",
  whatsappDisplay: "+52 55 6866 1831",
  email: "hola@ultea.space",
  developer: "Ultea",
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
      "Volumetría de dos niveles con pórtico inclinado, madera y vegetación.",
    category: "exteriores",
    src: "/casadelta/renders/fachada-dia.webp",
    featured: true,
  },
  {
    id: "fachada-noche",
    kind: "image",
    title: "Fachada · Noche",
    subtitle:
      "La misma casa cuando la luz ámbar toma el protagonismo sobre la piedra.",
    category: "exteriores",
    src: "/casadelta/renders/fachada-noche.webp",
  },
  {
    id: "sala",
    kind: "image",
    title: "Sala de doble altura",
    subtitle:
      "Estantería de nogal, iluminación cálida y un ventanal que mira al patio.",
    category: "interiores",
    src: "/casadelta/renders/sala.webp",
    featured: true,
  },
  {
    id: "comedor",
    kind: "image",
    title: "Comedor",
    subtitle:
      "Luz natural de piso a techo y un plafón enmarcado que ordena el espacio.",
    category: "interiores",
    src: "/casadelta/renders/comedor.webp",
  },
  {
    id: "cocina",
    kind: "image",
    title: "Cocina",
    subtitle:
      "Isla central en madera oscura con cubierta clara y alacena abierta.",
    category: "interiores",
    src: "/casadelta/renders/cocina.webp",
  },
  {
    id: "recamara",
    kind: "image",
    title: "Recámara principal",
    subtitle:
      "Texturas suaves, cabecera en tono piedra y salida directa a la terraza.",
    category: "interiores",
    src: "/casadelta/renders/recamara.webp",
  },
  {
    id: "escalera",
    kind: "image",
    title: "Escalera escultórica",
    subtitle:
      "Escalones de madera con iluminación integrada y un árbol interior.",
    category: "interiores",
    src: "/casadelta/renders/escalera.webp",
  },
  {
    id: "patio-central",
    kind: "image",
    title: "Patio central",
    subtitle:
      "Un patio con árbol de flor morada entre la sala, el comedor y la escalera.",
    category: "exteriores",
    src: "/casadelta/renders/patio-central.webp",
  },
  {
    id: "piscina-1",
    kind: "image",
    title: "Piscina",
    subtitle:
      "Espejo de agua con muro de piedra y luz rasante al caer la tarde.",
    category: "exteriores",
    src: "/casadelta/renders/piscina-1.webp",
    featured: true,
  },
  {
    id: "piscina-2",
    kind: "image",
    title: "Piscina · Atardecer",
    subtitle:
      "Vista desde el jardín: agua, muro iluminado y vegetación perimetral.",
    category: "exteriores",
    src: "/casadelta/renders/piscina-2.webp",
  },
  {
    id: "fachada-anim",
    kind: "video",
    title: "Fachada en movimiento",
    subtitle:
      "Recorrido cinematográfico por el acceso y la fachada de Casa Delta.",
    category: "cine",
    src: "/casadelta/renders/fachada-dia.webp",
    videoSrc: "/casadelta/videos/fachada-anim.mp4",
  },
  {
    id: "piscina-anim",
    kind: "video",
    title: "Piscina al atardecer",
    subtitle:
      "La luz cálida sobre el espejo de agua, en un plano en movimiento.",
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
    subtitle: "Acceso principal · Arquitectura de dos niveles",
    caption:
      "Pórtico inclinado, piedra y madera: el primer gesto de Casa Delta.",
    cover: "/casadelta/renders/fachada-dia.webp",
    panorama: "/casadelta/panoramas/fachada-pano.webp",
    initialYawDeg: 0,
    links: [
      { targetId: "jardin", yawDeg: -7.5, pitchDeg: -3 },
      { targetId: "area-comun", yawDeg: 0.5, pitchDeg: -7 },
    ],
  },
  {
    id: "area-comun",
    order: 2,
    name: "Vestíbulo",
    shortName: "Vestíbulo",
    subtitle: "Doble altura · Estancia principal",
    caption:
      "Estantería de nogal, doble altura y un ventanal que conecta con el patio.",
    cover: "/casadelta/renders/sala.webp",
    panorama: "/casadelta/panoramas/area-comun-pano.webp",
    initialYawDeg: 0,
    links: [
      { targetId: "fachada", yawDeg: 76, pitchDeg: -12.5 },
      { targetId: "cocina-comedor", yawDeg: -101, pitchDeg: -10 },
      { targetId: "recamara", yawDeg: 151.5, pitchDeg: 20 },
    ],
  },
  {
    id: "cocina-comedor",
    order: 3,
    name: "Cocina y comedor",
    shortName: "Cocina",
    subtitle: "Planta baja · Cocina abierta y comedor",
    caption:
      "Isla central de madera, alacena abierta y comedor junto al ventanal.",
    cover: "/casadelta/renders/comedor.webp",
    panorama: "/casadelta/panoramas/cocina-comedor-pano.webp",
    initialYawDeg: 0,
    links: [
      { targetId: "area-comun", yawDeg: 88.1, pitchDeg: -11.4 },
      { targetId: "jardin", yawDeg: -87, pitchDeg: -10.5 },
    ],
  },
  {
    id: "jardin",
    order: 4,
    name: "Jardín y piscina",
    shortName: "Jardín",
    subtitle: "Exterior · Piscina y vegetación",
    caption:
      "El jardín envuelve la casa y conduce a la piscina y al patio central.",
    cover: "/casadelta/renders/piscina-1.webp",
    panorama: "/casadelta/panoramas/jardin-pano.webp",
    initialYawDeg: 0,
    links: [
      { targetId: "cocina-comedor", yawDeg: 174.8, pitchDeg: -8.3 },
      { targetId: "fachada", yawDeg: 177.5, pitchDeg: -4.5 },
    ],
  },
  {
    id: "recamara",
    order: 5,
    name: "Recámara principal",
    shortName: "Recámara",
    subtitle: "Planta alta · Descanso",
    caption:
      "Texturas suaves, luz de tarde y salida directa a la terraza de la planta alta.",
    cover: "/casadelta/renders/recamara.webp",
    panorama: "/casadelta/panoramas/recamara-pano.webp",
    initialYawDeg: 0,
    links: [
      { targetId: "area-comun", yawDeg: 130, pitchDeg: -35 },
      { targetId: "jardin", yawDeg: 96, pitchDeg: -19.5 },
    ],
  },
];

export const CASADELTA_LEVELS: CasaDeltaLevel[] = [
  {
    id: "baja",
    label: "Planta baja",
    title: "El día empieza aquí.",
    description:
      "Cocina, comedor y sala se ordenan alrededor del patio central, con el estudio como pieza flexible junto al acceso.",
    image: "/casadelta/planos/planta-baja.webp",
    rooms: [
      { name: "Cocina", note: "Isla central y alacena abierta" },
      { name: "Comedor", note: "Junto al ventanal y la terraza" },
      { name: "Patio central", note: "Árbol y estancia al aire libre" },
      { name: "Escalera", note: "Escalones de madera con luz integrada" },
      { name: "Sala", note: "Doble altura y estancia abierta" },
      { name: "Estudio", note: "Espacio flexible en planta baja" },
    ],
  },
  {
    id: "alta",
    label: "Planta alta",
    title: "El descanso, en calma.",
    description:
      "Tres recámaras se distribuyen alrededor del vacío de la sala y del patio central, con la terraza como extensión de la recámara principal.",
    image: "/casadelta/planos/planta-alta.webp",
    rooms: [
      { name: "Recámara principal", note: "Con salida a la terraza" },
      { name: "Recámara 2", note: "Orientada al jardín" },
      { name: "Recámara 3", note: "En el extremo opuesto del nivel" },
      { name: "Sala", note: "Doble altura vista desde arriba" },
      { name: "Patio central", note: "Vacío y vegetación" },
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
      "Un patio con árbol de flor morada entre la sala, el comedor y la escalera.",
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
