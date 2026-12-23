"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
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
  const sectionRef = useRef<HTMLElement>(null);
  const mobileClosingRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [sweep, setSweep] = useState(0);
  const [morph, setMorph] = useState(false);
  // ULTEA seal: plays once per arrival at the closing (hysteresis so
  // it does not flicker at the threshold; scrolling back unseals it
  // softly and a new arrival replays it).
  const [sealed, setSealed] = useState(false);
  const [mobileSealed, setMobileSealed] = useState(false);
  const [mobileLegalSealed, setMobileLegalSealed] = useState(false);

  // Morph only where the scroll track exists (desktop, not tall/F11).
  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 1024px) and (max-height: 1039px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setMorph(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Seal on morph completion (updated in the scroll handler below);
  // tall viewports (F11, no scroll) seal as soon as the section is
  // entered.
  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 1024px) and (min-height: 1040px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => {
      if (mq.matches) setSealed(true);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Mobile: simple fade/rise when the closing footer arrives.
  useEffect(() => {
    const root = sectionRef.current;
    const target = mobileClosingRef.current;
    if (!root || !target) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMobileSealed(true);
          io.disconnect();
        }
      },
      { root, threshold: 0.12 },
    );
    io.observe(target);
    // The ULTEA seal waits until the legal note itself arrives.
    const legal = target.querySelector(".mv-seal-fade-late");
    const legalIo = legal
      ? new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              setMobileLegalSealed(true);
              legalIo?.disconnect();
            }
          },
          { root, threshold: 0.4 },
        )
      : null;
    if (legal && legalIo) legalIo.observe(legal);
    return () => {
      io.disconnect();
      legalIo?.disconnect();
    };
  }, []);

  // Morph-style transition: normal scroll drives --mv-loc-p (0→1).
  // The wine canvas fills in BEHIND the stage, stage elements hold,
  // then slide out staggered while closing elements slide in fine.
  // Scrolling back up reverses the whole sequence.
  const handleScroll = () => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = sectionRef.current;
      if (!el) return;
      const next = Math.min(
        1,
        Math.max(0, el.scrollTop / (el.clientHeight * 0.72)),
      );
      setSweep((prev) => (Math.abs(prev - next) > 0.001 ? next : prev));
      if (morph) {
        if (next >= 0.94) setSealed(true);
        else if (next < 0.82) setSealed(false);
      }
    });
  };

  return (
    <>
    <section
      id="ubicacion"
      ref={sectionRef}
      onScroll={handleScroll}
      style={{ "--mv-loc-p": sweep } as CSSProperties}
      className={`mv-view mv-location overflow-x-clip bg-[#F4EEDF] text-[#2B1D1A]${sealed ? " is-sealed" : ""}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 10% 88%, transparent 0 24%, rgba(181,137,63,0.2) 24.3% 24.7%, transparent 25% 32%, rgba(181,137,63,0.14) 32.3% 32.7%, transparent 33%)",
        }}
      />

      <div className="mv-view-inner mv-location-inner relative z-10">
        {/* Wine canvas · fills behind the stage (desktop morph only) */}
        <div aria-hidden="true" className="mv-location-wine hidden lg:block">
          <div className="mv-topo pointer-events-none absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-[320px] w-[320px] rounded-full bg-[#B5893F]/14 blur-[110px]" />
        </div>
        {/* Stage 1 · fits one desktop screen, centered, nothing cut.
            Pinned behind the closing sweep; inert once fully covered. */}
        <div
          className="mv-location-stage relative lg:flex lg:flex-col"
          inert={morph && sweep >= 0.78}
        >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="mv-loc-out min-w-0 max-w-[760px] lg:shrink-0" style={{ "--out-start": 0.3, "--out-rate": 3.4, "--out-x": "-96px" } as CSSProperties}>
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#B5893F]" />
              <p className="mv-eyebrow min-w-0 break-words text-[#6B1E2E]">
                Ubicación · Experiencia residencial temática
              </p>
            </div>
            <h2 className="mv-title mt-4 text-[clamp(2rem,4.8vw,3.9rem)] text-[#3F101B] lg:mt-2 lg:text-[2.4rem] lg:leading-none">
              Entre el bosque
              <br className="lg:hidden" />{" "}
              y <span className="text-[#B5893F]">el Popocatépetl.</span>
            </h2>
            <p className="mv-body mt-4 max-w-[620px] text-[0.98rem] text-[#2B1D1A]/72 lg:mt-3 lg:max-w-[560px] lg:text-[0.9rem] lg:leading-relaxed">
              Miravel se imagina como una experiencia residencial temática en
              los bosques de la falda del volcán: suficientemente cerca de
              Puebla y de la Ciudad de México para
              llegar en una tarde, y suficientemente quieto para escuchar el
              bosque y escribir tu propia historia.
            </p>
          </div>

          <div className="mv-loc-out mv-loc-shared-cta flex flex-wrap gap-2.5 lg:shrink-0 lg:flex-col lg:items-end" style={{ "--out-start": 0.38, "--out-rate": 3, "--out-x": "36px", "--out-y": "150px" } as CSSProperties}>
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

        <div className="mt-10 grid grid-cols-1 gap-5 lg:mt-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Stylized map */}
          <div className="mv-loc-out mv-location-map relative overflow-hidden rounded-[26px] border border-[#B5893F]/40 bg-[#2B0D15] shadow-[0_34px_80px_rgba(63,16,27,0.22)] lg:flex lg:min-h-0 lg:flex-col" style={{ "--out-start": 0.34, "--out-rate": 2.9, "--out-x": "-150px", "--out-y": "24px" } as CSSProperties}>
            <div className="relative aspect-[16/11] w-full sm:aspect-[16/9] lg:aspect-auto lg:min-h-0 lg:flex-1">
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

            <div className="flex flex-col gap-2 border-t border-[#B5893F]/28 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:shrink-0 lg:py-3">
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
          <div className="mv-loc-out mv-location-facts flex flex-col gap-4 lg:min-h-0" style={{ "--out-start": 0.4, "--out-rate": 2.9, "--out-x": "130px", "--out-y": "18px" } as CSSProperties}>
            <div className="rounded-[24px] border border-[#B5893F]/35 bg-[#FBF7EC] p-5 sm:p-6 lg:flex-1 lg:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="mv-eyebrow text-[#6B1E2E]">El lugar</p>
                <Mountain className="h-4 w-4 text-[#B5893F]" />
              </div>
              <p className="mv-title mt-3 text-[1.6rem] leading-[1.15] text-[#3F101B] lg:text-[1.38rem]">
                Experiencia residencial temática,
                <br />
                <span className="text-[#B5893F]">
                  en los bosques de la falda del volcán.
                </span>
              </p>
              <p className="mv-body mt-3 text-[0.88rem] leading-relaxed text-[#2B1D1A]/68 lg:text-[0.84rem]">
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

            {/* Mobile keeps the contact card inline; desktop closes with
                the lateral-sweep contact panel below. */}
            <div className="rounded-[24px] bg-[#3F101B] p-5 text-[#F4EEDF] sm:p-6 lg:hidden">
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

        {/* Scroll hint · desktop only, fades as the sweep begins */}
        <div
          aria-hidden="true"
          className="mv-location-hint pointer-events-none absolute inset-x-0 bottom-3 hidden items-center justify-center gap-3 lg:flex"
        >
          <span className="h-px w-10 bg-[#B5893F]/50" />
          <span className="text-[0.58rem] font-bold uppercase tracking-[0.24em] text-[#6B1E2E]/55">
            Desliza · Cierre y contacto
          </span>
          <span className="h-px w-10 bg-[#B5893F]/50" />
        </div>
        </div>

        {/* Closing · the whole section slides in from the right with
            normal scroll, painting the screen wine over the pinned
            stage (reverses on the way back). On tall viewports CSS
            stacks it below the stage so everything fits one screen
            with no scroll. */}
<div className="mv-location-closing hidden lg:flex lg:items-center" inert={morph && sweep < 0.62}>
          <div className="mv-location-closing-panel relative w-full overflow-hidden rounded-[28px] bg-[#3F101B] text-[#F4EEDF] shadow-[0_34px_80px_rgba(63,16,27,0.28)]">
            <div className="mv-location-closing-texture mv-topo pointer-events-none absolute inset-0 opacity-60" />
            <div className="mv-location-closing-grid relative grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-center gap-12">
              <div>
                <div>
                  <p
                    className="mv-loc-in mv-eyebrow text-[#D9B777]"
                    style={{ "--in-start": 0.46, "--in-rate": 3.2, "--in-x": "88px" } as CSSProperties}
                  >
                    Contacto · Tu siguiente capítulo empieza aquí
                  </p>
                  {/* Editorial seal reveal: masked lines rise and the
                      tracking settles as the morph completes (F11:
                      plays on section entry). */}
                  <p className="mv-title mv-location-closing-title mv-seal-title mt-3 text-[#F4EEDF]">
                    <span className="mv-seal-line">
                      <span className="mv-seal-line-inner">
                        Crear tus propias historias
                      </span>
                    </span>
                    <span className="mv-seal-line">
                      <span className="mv-seal-line-inner text-[#D9B777]">
                        empieza con un paso.
                      </span>
                    </span>
                  </p>
                </div>
                <p
                  className="mv-loc-in mv-body mt-4 max-w-[540px] text-[0.95rem] text-[#F4EEDF]/64" style={{ "--in-start": 0.56, "--in-rate": 3.2, "--in-x": "72px", "--in-y": "18px" } as CSSProperties}
                >
                  Escríbenos para recibir la ficha completa, el plano en alta
                  resolución y coordinar una visita al terreno. Agenda una
                  visita, recorre Miravel en 360° o pide precios y
                  superficies.
                </p>
                <p
                  className="mv-loc-in mt-5 max-w-[620px] text-[0.7rem] leading-relaxed text-[#F4EEDF]/38" style={{ "--in-start": 0.66, "--in-rate": 3.4, "--in-x": "56px", "--in-y": "14px" } as CSSProperties}
                >
                  Miravel es un proyecto conceptual de demostración. La
                  ubicación es ficticia, inspirada en el entorno del
                  Popocatépetl; precios y disponibilidad son estimaciones de
                  showroom y no constituyen una oferta vinculante. Concepto
                  imaginado · Tecnología diseñada por{" "}
                  <span className="mv-seal-mark" role="img" aria-label="ULTEA">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/ultea-wordmark.svg" alt="ULTEA" />
                  </span>.
                </p>
              </div>

              <div
                className="mv-loc-in mv-loc-shared-cta-in flex flex-col gap-2.5"
                style={{ "--in-start": 0.5, "--in-rate": 3, "--in-x": "-36px", "--in-y": "-120px" } as CSSProperties}
              >
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#F4EEDF] px-6 py-3.5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-[#3F101B] transition-colors hover:bg-[#D9B777]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Solicitar información
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                <a
                  href={whatsappLink(
                    "Hola, quiero agendar una visita guiada a Miravel. ¿Me pueden compartir disponibilidad?",
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F4EEDF]/24 px-6 py-3.5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/85 transition-colors hover:border-[#D9B777] hover:text-[#D9B777]"
                >
                  Agendar una visita
                </a>
                <div className="mt-1 flex items-center justify-between gap-3 text-[0.8rem] text-[#F4EEDF]/55">
                  <a
                    href={`mailto:${MIRAVEL_PROJECT.email}`}
                    className="underline decoration-[#D9B777]/45 underline-offset-4 transition-colors hover:text-[#D9B777]"
                  >
                    {MIRAVEL_PROJECT.email}
                  </a>
                  <span className="mv-num">
                    {MIRAVEL_PROJECT.whatsappDisplay}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet keep the full footer; desktop closes above. */}
      <div
        ref={mobileClosingRef}
        className={`mv-location-mobile-closing lg:hidden${mobileSealed ? " is-sealed" : ""}${mobileLegalSealed ? " is-legal-sealed" : ""}`}
      >
        <MiravelFooter onNavigate={onNavigate} />
      </div>
    </section>
    </>
  );
}
