"use client";

import {
  ArrowUpRight,
  Clock3,
  Compass,
  MapPin,
  MessageCircle,
  Mountain,
  Navigation,
  Route,
} from "lucide-react";
import MiravelFooter from "@/components/miravel/MiravelFooter";
import { MIRAVEL_PROJECT, MIRAVEL_SCENES } from "@/data/miravel";
import { whatsappLink } from "@/lib/miravel";
import type { MiravelView } from "@/types/miravel.types";

interface MiravelLocationProps {
  onNavigate: (view: MiravelView) => void;
}

export default function MiravelLocation({ onNavigate }: MiravelLocationProps) {
  const firstScene = MIRAVEL_SCENES[0];

  return (
    <>
    <section
      id="ubicacion"
      className="mv-view overflow-x-clip bg-[#F4EEDF] text-[#2B1D1A]"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 10% 88%, transparent 0 24%, rgba(181,137,63,0.2) 24.3% 24.7%, transparent 25% 32%, rgba(181,137,63,0.14) 32.3% 32.7%, transparent 33%)",
        }}
      />

      <div className="mv-view-inner relative z-10">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 max-w-[760px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#B5893F]" />
              <p className="mv-eyebrow min-w-0 break-words text-[#6B1E2E]">
                Ubicación · Experiencia residencial temática
              </p>
            </div>
            <h2 className="mv-title mt-4 text-[clamp(2rem,4.8vw,3.9rem)] text-[#3F101B]">
              Entre el bosque
              <br />
              y <span className="text-[#B5893F]">el Popocatépetl.</span>
            </h2>
            <p className="mv-body mt-4 max-w-[620px] text-[0.98rem] text-[#2B1D1A]/72">
              Miravel se imagina como una experiencia residencial temática en
              los bosques de la falda del volcán: suficientemente cerca de
              Puebla y de la Ciudad de México para
              llegar en una tarde, y suficientemente quieto para escuchar el
              bosque y escribir tu propia historia.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={whatsappLink(
                "Hola, quiero agendar una visita guiada a Miravel. ¿Me pueden compartir disponibilidad?",
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#3F101B] px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF] transition-colors hover:bg-[#6B1E2E]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Agendar una visita
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#3F101B]/22 px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#3F101B] transition-colors hover:border-[#B5893F] hover:bg-[#B5893F]/12"
            >
              Solicitar información
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:mt-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Stylized map */}
          <div className="relative overflow-hidden rounded-[26px] border border-[#B5893F]/40 bg-[#2B0D15] shadow-[0_34px_80px_rgba(63,16,27,0.22)]">
            <div className="relative aspect-[16/11] w-full sm:aspect-[16/9]">
              <svg
                viewBox="0 0 900 560"
                className="mv-map-breathe absolute inset-0 h-full w-full will-change-transform"
                role="img"
                aria-label="Mapa ilustrativo de la ubicación ficticia de Miravel en el entorno del Popocatépetl"
              >
                <defs>
                  <radialGradient id="mv-map-glow" cx="50%" cy="46%" r="60%">
                    <stop offset="0%" stopColor="#6B1E2E" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#2B0D15" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="mv-map-volcano" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F4EEDF" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#F4EEDF" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                <rect width="900" height="560" fill="#2B0D15" />
                <rect width="900" height="560" fill="url(#mv-map-glow)" />

                {/* Contour lines */}
                <g fill="none" stroke="#D9B777" strokeOpacity="0.16" strokeWidth="1.2">
                  <path d="M-20 460 C 120 420, 180 470, 300 430 S 520 360, 640 410 S 820 450, 930 400" />
                  <path d="M-20 410 C 120 372, 200 420, 310 384 S 520 312, 650 360 S 820 400, 930 350" />
                  <path d="M-20 360 C 130 326, 210 372, 320 338 S 530 266, 660 310 S 820 350, 930 300" />
                  <path d="M-20 310 C 140 280, 220 322, 330 292 S 540 220, 670 260 S 830 300, 930 250" />
                  <path d="M-20 260 C 150 236, 230 274, 340 246 S 550 176, 680 210 S 840 250, 930 200" />
                  <path d="M520 560 C 560 480, 640 460, 700 420 S 800 380, 920 390" />
                  <path d="M560 560 C 600 500, 670 482, 730 448 S 820 414, 920 424" />
                </g>

                {/* Forest texture */}
                <g fill="#9DAF8B" fillOpacity="0.22">
                  {[
                    [90, 120], [130, 96], [170, 132], [212, 108], [256, 140], [300, 116],
                    [346, 150], [392, 124], [438, 158], [486, 132], [532, 166], [580, 140],
                    [628, 174], [676, 148], [724, 182], [772, 156], [820, 190], [858, 150],
                    [110, 176], [152, 200], [196, 168], [240, 206], [286, 178], [332, 212],
                    [378, 186], [424, 220], [470, 194], [516, 228], [562, 202], [608, 236],
                    [654, 210], [700, 244], [746, 218], [792, 252], [836, 226],
                    [80, 330], [124, 360], [168, 326], [214, 368], [260, 334], [306, 374],
                    [352, 340], [398, 380], [444, 346], [490, 386], [536, 352], [582, 392],
                    [628, 358], [674, 398], [720, 364], [766, 404], [812, 370], [852, 408],
                    [96, 470], [140, 500], [184, 466], [230, 506], [276, 472], [322, 512],
                    [368, 478], [414, 516], [460, 482], [506, 520], [552, 486], [598, 522],
                    [644, 488], [690, 524], [736, 490], [782, 526], [828, 492], [866, 528],
                  ].map(([x, y], index) => (
                    <path
                      key={`${x}-${y}-${index}`}
                      d={`M${x} ${y - 10} L${x + 5} ${y + 5} L${x - 5} ${y + 5} Z`}
                    />
                  ))}
                </g>

                {/* Popocatépetl */}
                <g>
                  <path
                    d="M520 360 L 660 150 L 700 168 L 760 112 L 800 150 L 840 140 L 900 250 L 900 360 Z"
                    fill="url(#mv-map-volcano)"
                    stroke="#D9B777"
                    strokeOpacity="0.34"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M676 124 C 688 100, 712 94, 732 108 C 744 116, 752 126, 760 112 L 744 148 L 704 150 Z"
                    fill="#F4EEDF"
                    fillOpacity="0.2"
                  />
                  <text
                    x="760"
                    y="238"
                    textAnchor="middle"
                    fill="#D9B777"
                    fillOpacity="0.8"
                    fontSize="11"
                    letterSpacing="3"
                    style={{ fontFamily: "var(--miravel-font-body)", fontWeight: 700 }}
                  >
                    POPOCATÉPETL
                  </text>
                  <text
                    x="760"
                    y="254"
                    textAnchor="middle"
                    fill="#F4EEDF"
                    fillOpacity="0.42"
                    fontSize="9.5"
                    letterSpacing="2"
                    style={{ fontFamily: "var(--miravel-font-body)" }}
                  >
                    EN LA FALDA DEL VOLCÁN
                  </text>
                </g>

                {/* Access road / route */}
                <g fill="none" strokeLinecap="round">
                  <path
                    d="M40 520 C 190 500, 260 430, 350 356 C 398 318, 430 292, 470 268"
                    stroke="#D9B777"
                    strokeOpacity="0.22"
                    strokeWidth="2.5"
                  />
                  <path
                    className="mv-route-flow"
                    d="M40 520 C 190 500, 260 430, 350 356 C 398 318, 430 292, 470 268"
                    stroke="#D9B777"
                    strokeOpacity="0.82"
                    strokeWidth="2.2"
                    strokeDasharray="6 12"
                  />
                  <path
                    d="M860 500 C 740 480, 670 430, 600 370 C 560 336, 520 302, 470 268"
                    stroke="#D9B777"
                    strokeOpacity="0.22"
                    strokeWidth="2.5"
                  />
                  <path
                    className="mv-route-flow"
                    d="M860 500 C 740 480, 670 430, 600 370 C 560 336, 520 302, 470 268"
                    stroke="#D9B777"
                    strokeOpacity="0.82"
                    strokeWidth="2.2"
                    strokeDasharray="6 12"
                  />
                  {/* Internal route, aligned with the route PDF initial direction (0.3°) */}
                  <path
                    d="M470 268 L 560 268"
                    stroke="#9DAF8B"
                    strokeWidth="3"
                  />
                  <path
                    d="M556 261 L 568 268 L 556 275 Z"
                    fill="#9DAF8B"
                  />
                  <circle className="mv-map-pulse" cx="40" cy="520" r="8" stroke="#F4EEDF" strokeOpacity="0.6" strokeWidth="1.2" fill="none" />
                  <circle cx="40" cy="520" r="5" fill="#F4EEDF" />
                  <circle className="mv-map-pulse mv-map-pulse-delay" cx="860" cy="500" r="8" stroke="#F4EEDF" strokeOpacity="0.6" strokeWidth="1.2" fill="none" />
                  <circle cx="860" cy="500" r="5" fill="#F4EEDF" />
                </g>

                <text
                  x="48"
                  y="506"
                  fill="#F4EEDF"
                  fillOpacity="0.72"
                  fontSize="12"
                  style={{ fontFamily: "var(--miravel-font-body)", fontWeight: 700 }}
                >
                  CIUDAD DE MÉXICO
                </text>
                <text
                  x="760"
                  y="486"
                  fill="#F4EEDF"
                  fillOpacity="0.72"
                  fontSize="12"
                  style={{ fontFamily: "var(--miravel-font-body)", fontWeight: 700 }}
                >
                  PUEBLA
                </text>

                {/* Miravel marker */}
                <g transform="translate(470 268)">
                  <circle className="mv-map-pulse" r="36" fill="none" stroke="#D9B777" strokeOpacity="0.65" strokeWidth="1.4" />
                  <circle className="mv-map-pulse mv-map-pulse-delay" r="36" fill="none" stroke="#B5893F" strokeOpacity="0.55" strokeWidth="1.2" />
                  <circle r="46" fill="#B5893F" fillOpacity="0.14" />
                  <circle r="32" fill="#B5893F" fillOpacity="0.2" />
                  <circle r="22" fill="#3F101B" stroke="#D9B777" strokeWidth="2.5" />
                  <text
                    x="0"
                    y="11"
                    textAnchor="middle"
                    fill="#F4EEDF"
                    fontSize="27"
                    style={{ fontFamily: "var(--miravel-font-mark)" }}
                  >
                    M
                  </text>
                  <g transform="translate(0 -58)">
                    <rect
                      x="-70"
                      y="-18"
                      width="140"
                      height="36"
                      rx="18"
                      fill="#F4EEDF"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fill="#3F101B"
                      fontSize="13"
                      letterSpacing="4.5"
                      style={{ fontFamily: "var(--miravel-font-mark)" }}
                    >
                      Miravel
                    </text>
                  </g>
                </g>

                {/* Compass */}
                <g transform="translate(842 332)" fill="none" stroke="#D9B777" strokeOpacity="0.6">
                  <circle r="24" strokeWidth="1" />
                  <path className="mv-compass-sway" d="M0 -18 L 5 0 L 0 18 L -5 0 Z" fill="#D9B777" fillOpacity="0.55" stroke="none" />
                  <text
                    x="0"
                    y="-32"
                    textAnchor="middle"
                    fill="#D9B777"
                    fillOpacity="0.8"
                    fontSize="10"
                    stroke="none"
                    style={{ fontFamily: "var(--miravel-font-body)", fontWeight: 700 }}
                  >
                    N
                  </text>
                </g>
              </svg>

              <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-2 sm:inset-x-6 sm:top-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#F4EEDF]/18 bg-[#1B070D]/55 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#F4EEDF]/76 backdrop-blur-md">
                  <Compass className="h-3.5 w-3.5 text-[#D9B777]" />
                  {MIRAVEL_PROJECT.coordinates.display}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#F4EEDF]/18 bg-[#1B070D]/55 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#D9B777] backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5" />
                  Ubicación ficticia
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#B5893F]/28 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="flex items-center gap-2 text-[0.74rem] text-[#F4EEDF]/56">
                <Route className="h-3.5 w-3.5 shrink-0 text-[#D9B777]" />
                Ruta ilustrativa desde CDMX y Puebla · dirección inicial del
                recorrido: {firstScene.angleDeg.toFixed(1)}° hacia el este
              </p>
              <span className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/34">
                Mapa no a escala
              </span>
            </div>
          </div>

          {/* Facts */}
          <div className="flex flex-col gap-4">
            <div className="rounded-[24px] border border-[#B5893F]/35 bg-[#FBF7EC] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="mv-eyebrow text-[#6B1E2E]">El lugar</p>
                <Mountain className="h-4 w-4 text-[#B5893F]" />
              </div>
              <p className="mv-title mt-3 text-[1.6rem] leading-[1.15] text-[#3F101B]">
                Experiencia residencial temática,
                <br />
                <span className="text-[#B5893F]">
                  en los bosques de la falda del volcán.
                </span>
              </p>
              <p className="mv-body mt-3 text-[0.88rem] leading-relaxed text-[#2B1D1A]/68">
                {MIRAVEL_PROJECT.addressNote}. Un acceso privado entre bosque
                de altura, con el lago como centro y las amenidades a pocos
                minutos a pie de cada lote.
              </p>
              <div className="mv-rule my-4" />
              <div className="grid grid-cols-3 gap-3">
                {MIRAVEL_PROJECT.distances.map((distance) => (
                  <div key={distance.label}>
                    <p className="mv-num text-[1.2rem] leading-none text-[#6B1E2E]">
                      {distance.value}
                    </p>
                    <p className="mt-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#2B1D1A]/48">
                      {distance.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-[20px] border border-[#B5893F]/35 bg-[#FBF7EC] p-4">
                <Clock3 className="h-4 w-4 text-[#6B1E2E]" />
                <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#2B1D1A]/48">
                  Recorrido virtual
                </p>
                <p className="mt-1 text-[0.92rem] font-medium text-[#2B1D1A]">
                  15 paradas · 4 cortos
                </p>
              </div>
              <div className="rounded-[20px] border border-[#B5893F]/35 bg-[#FBF7EC] p-4">
                <Navigation className="h-4 w-4 text-[#6B1E2E]" />
                <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#2B1D1A]/48">
                  Visitas
                </p>
                <p className="mt-1 text-[0.92rem] font-medium text-[#2B1D1A]">
                  Con cita previa
                </p>
              </div>
            </div>

            <div className="rounded-[24px] bg-[#3F101B] p-5 text-[#F4EEDF] sm:p-6">
              <p className="mv-eyebrow text-[#D9B777]">Contacto</p>
              <p className="mt-2.5 text-[0.92rem] leading-relaxed text-[#F4EEDF]/72">
                Escríbenos para recibir la ficha completa, el plano en alta
                resolución y coordinar una visita al terreno.
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F4EEDF] px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#3F101B] transition-colors hover:bg-[#D9B777]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Solicitar información
                </a>
                <div className="flex items-center justify-between gap-3 text-[0.74rem] text-[#F4EEDF]/55">
                  <a
                    href={`mailto:${MIRAVEL_PROJECT.email}`}
                    className="underline decoration-[#D9B777]/45 underline-offset-4 transition-colors hover:text-[#D9B777]"
                  >
                    {MIRAVEL_PROJECT.email}
                  </a>
                  <span className="mv-num">{MIRAVEL_PROJECT.whatsappDisplay}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MiravelFooter onNavigate={onNavigate} />
    </section>
    </>
  );
}
