"use client";

import { ArrowRight, ArrowUpRight, MapPin, Play } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MadreceibaAudioToggle from "@/components/madreceiba/MadreceibaAudioToggle";
import MadreceibaLogo from "@/components/madreceiba/MadreceibaLogo";
import MadreceibaModeSwitch from "@/components/madreceiba/MadreceibaModeSwitch";
import MadreceibaSeal from "@/components/madreceiba/MadreceibaSeal";
import { useMadreceibaInventory } from "@/context/MadreceibaInventoryContext";
import { MADRECEIBA_PROJECT } from "@/data/madreceiba";
import { formatMxn } from "@/lib/madreceiba";
import type { MadreceibaMode } from "@/types/madreceiba.types";

interface MadreceibaLobbyProps {
  mode: MadreceibaMode;
  onModeChange: (mode: MadreceibaMode) => void;
  onEnter: () => void;
  onExploreLots: () => void;
  onOpenDream: () => void;
  onOpenDisclaimer: () => void;
}

export default function MadreceibaLobby({
  mode,
  onModeChange,
  onEnter,
  onExploreLots,
  onOpenDream,
  onOpenDisclaimer,
}: MadreceibaLobbyProps) {
  const { lots } = useMadreceibaInventory();
  const [activeSlide, setActiveSlide] = useState(0);
  const [previousSlide, setPreviousSlide] = useState<number | null>(null);
  const [slotElapsed, setSlotElapsed] = useState(false);
  const [readySlides, setReadySlides] = useState<Record<number, boolean>>({});
  const activeSlideRef = useRef(0);

  const nextSlide = (activeSlide + 1) % LOBBY_MEDIA.length;
  const nextReady = Boolean(readySlides[nextSlide]);

  const markSlideReady = useCallback((index: number) => {
    setReadySlides((current) =>
      current[index] ? current : { ...current, [index]: true },
    );
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSlotElapsed(false);
    const timer = window.setTimeout(
      () => setSlotElapsed(true),
      slideDuration(LOBBY_MEDIA[activeSlide]),
    );
    return () => window.clearTimeout(timer);
  }, [activeSlide]);

  useEffect(() => {
    if (!slotElapsed) return;

    const advance = () => {
      const current = activeSlideRef.current;
      const next = (current + 1) % LOBBY_MEDIA.length;
      setPreviousSlide(current);
      setActiveSlide(next);
      activeSlideRef.current = next;
    };

    if (nextReady) {
      advance();
      return;
    }

    // Never leave the lobby stuck if a slow connection stalls on a slide.
    const fallback = window.setTimeout(advance, 3500);
    return () => window.clearTimeout(fallback);
  }, [nextReady, slotElapsed]);

  useEffect(() => {
    if (previousSlide === null) return;
    const timer = window.setTimeout(
      () => setPreviousSlide(null),
      LOBBY_FADE_MS + 100,
    );
    return () => window.clearTimeout(timer);
  }, [previousSlide]);

  const live = useMemo(() => {
    const available = lots.filter((lot) => lot.status === "available");
    const prices = available
      .map((lot) => lot.listPrice)
      .filter((price): price is number => typeof price === "number");
    return {
      available: available.length,
      priceFrom: prices.length
        ? Math.min(...prices)
        : MADRECEIBA_PROJECT.priceFromMxn,
      areaFrom: available.length
        ? Math.min(...available.map((lot) => lot.areaM2))
        : MADRECEIBA_PROJECT.areaFromM2,
      areaTo: available.length
        ? Math.max(...available.map((lot) => lot.areaM2))
        : MADRECEIBA_PROJECT.areaToM2,
    };
  }, [lots]);

  return (
    <section className="relative min-h-dvh w-full overflow-x-hidden bg-[#101b17] text-[#F1E8DD] md:h-dvh md:overflow-hidden">
      <div className="absolute inset-0">
        <LobbyBackdrop
          active={activeSlide}
          previous={previousSlide}
          next={nextSlide}
          onReady={markSlideReady}
        />
        <div className="pointer-events-none absolute inset-0 z-[3]">
          <div className="absolute inset-0 bg-[#101b17]/28" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101b17]/94 via-[#101b17]/45 to-[#101b17]/12" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101b17]/92 via-transparent to-[#101b17]/62" />
          <div className="absolute inset-0 mrd-topo opacity-60" />
        </div>
      </div>

      <div className="relative z-10 flex min-h-dvh flex-col md:h-full">
        <header className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5 md:px-8 md:pt-7">
          <div className="flex items-center gap-4">
            <MadreceibaLogo
              className="h-[19px] w-auto sm:h-[23px] md:h-[29px]"
              priority
            />
            <span className="hidden h-8 w-px bg-[#F1E8DD]/16 sm:block" />
            <div className="hidden sm:block">
              <p className="mrd-mono text-[7px] text-[#F1E8DD]/42">
                {MADRECEIBA_PROJECT.stage}
              </p>
              <p className="mt-0.5 text-[10px] text-[#F1E8DD]/72">
                San Ignacio, Mérida
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#F1E8DD]/14 bg-[#101b17]/35 px-2.5 py-1.5 text-[8px] font-medium tracking-[0.03em] text-[#F1E8DD]/62 backdrop-blur-md sm:flex">
              <MapPin className="h-2.5 w-2.5 text-[#A376E1]" />
              <span>San Ignacio, Yucatán</span>
            </span>
            <MadreceibaAudioToggle />
            <MadreceibaModeSwitch
              mode={mode}
              onChange={onModeChange}
              collapseLabels
            />
          </div>
        </header>

        <div className="flex flex-1 items-center px-4 pb-4 pt-6 sm:px-5 md:px-8 md:pb-24 md:pt-10">
          <div className="w-full max-w-[760px]">
            <div className="mrd-animate-rise flex items-center gap-2.5">
              <span className="h-px w-8 bg-[#D33E00]" />
              <p className="mrd-mono text-[8px] text-[#F1E8DD]/58">
                Etapa 1 · 280 lotes · 3 clusters
              </p>
            </div>

            <h1 className="mrd-serif mrd-animate-rise mrd-delay-1 mt-4 max-w-[720px] text-[clamp(2.65rem,11vw,3.35rem)] font-light leading-[0.88] tracking-[-0.06em] sm:mt-5 sm:text-[clamp(3.2rem,7.6vw,7.3rem)]">
              Un lugar para
              <br />
              <span className="italic text-[#F1E8DD]/78">echar raíces.</span>
            </h1>

            <p className="mrd-animate-rise mrd-delay-2 mt-4 max-w-[430px] text-[11px] leading-[1.7] text-[#F1E8DD]/58 sm:mt-6 md:text-[12px] md:leading-[1.75]">
              Terrenos residenciales premium entre naturaleza, casa club y más
              de 18 amenidades. A 12 minutos de Mérida y del Puerto de Progreso.
            </p>

            <div className="mrd-animate-rise mrd-delay-3 mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
              <button
                type="button"
                onClick={onEnter}
                className="group flex items-center gap-3 rounded-full bg-[#F1E8DD] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#1b2526] transition-colors hover:bg-white sm:py-3.5 md:px-6"
              >
                Explorar la etapa 1
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1b2526] text-[#F1E8DD] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-2.5 w-2.5" />
                </span>
              </button>
              <button
                type="button"
                onClick={onExploreLots}
                className="group flex items-center gap-2 rounded-full border border-[#F1E8DD]/20 px-5 py-3 text-[9px] font-medium uppercase tracking-[0.1em] text-[#F1E8DD]/72 backdrop-blur-sm transition-colors hover:border-[#F1E8DD]/40 hover:text-[#F1E8DD] sm:py-3.5"
              >
                Ver lotes disponibles
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>

            <div className="mrd-animate-rise mrd-delay-4 mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#F1E8DD]/12 pt-4 sm:mt-10 sm:gap-x-8 sm:gap-y-4 sm:pt-5">
              <Stat
                value={String(live.available).padStart(2, "0")}
                label="disponibles"
              />
              {mode === "advisor" ? (
                <Stat value={formatMxn(live.priceFrom)} label="precio desde" />
              ) : (
                <Stat value="Contado · MSI" label="planes de pago" />
              )}
              <Stat
                value={`${live.areaFrom.toLocaleString("es-MX")}–${live.areaTo.toLocaleString("es-MX")}`}
                label="m² por lote"
              />
              <Stat value="Dic 2028" label="entrega" />
            </div>

            <button
              type="button"
              onClick={onOpenDream}
              className="mrd-animate-rise mrd-delay-4 mt-6 flex w-full max-w-[420px] items-center gap-3 rounded-2xl border border-[#F1E8DD]/14 bg-[#101b17]/38 p-2.5 text-left backdrop-blur-md md:hidden"
            >
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src="/madreceiba/amenities/03-noche.webp"
                  alt="Casa concepto del lote C1-79"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="mrd-mono block text-[6.5px] text-[#D33E00]">
                  Lote muestra · C1-79
                </span>
                <span className="mrd-serif mt-0.5 block text-[18px] leading-none">
                  Construye tus sueños
                </span>
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F1E8DD] text-[#1b2526]">
                <Play className="ml-0.5 h-3 w-3 fill-current" />
              </span>
            </button>
          </div>
        </div>

        <div className="absolute bottom-6 right-5 hidden w-[285px] md:block lg:bottom-16 lg:right-8">
          <button
            type="button"
            onClick={onOpenDream}
            className="mrd-glass group w-full overflow-hidden rounded-[22px] text-left transition-transform hover:-translate-y-1"
          >
            <div className="relative h-[120px] overflow-hidden">
              <Image
                src="/madreceiba/amenities/03-noche.webp"
                alt="Casa concepto del lote C1-79"
                fill
                sizes="285px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101b17]/82 via-[#101b17]/18 to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-[#D33E00] px-2.5 py-1 text-[7px] font-semibold uppercase tracking-[0.12em] text-white">
                Lote muestra · C1-79
              </span>
              <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors group-hover:bg-[#F1E8DD] group-hover:text-[#1b2526]">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              </span>
            </div>
            <div className="p-4 pt-3.5">
              <p className="mrd-mono text-[7px] text-[#D33E00]/90">
                Experiencia inmersiva
              </p>
              <p className="mrd-serif mt-1.5 text-[24px] leading-[0.95]">
                Construye tus sueños
              </p>
              <p className="mt-2 text-[9px] leading-relaxed text-[#F1E8DD]/44">
                Mira la animación y recorre una casa posible para este lote en
                360°.
              </p>
            </div>
          </button>
        </div>

        <div
          className="mt-auto flex flex-col gap-3 px-4 pb-4 pt-1 sm:px-5 md:hidden"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <div className="flex items-center justify-between gap-2 border-t border-[#F1E8DD]/10 pt-2.5">
            <p className="mrd-mono text-[6.5px] text-[#F1E8DD]/38">
              {MADRECEIBA_PROJECT.shortLocation}
            </p>
            <button
              type="button"
              onClick={onOpenDisclaimer}
              className="mrd-mono text-[6.5px] text-[#F1E8DD]/52 underline decoration-[#F1E8DD]/25 underline-offset-4 transition-colors hover:text-[#F1E8DD]"
            >
              Aviso legal
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <LobbyDots active={activeSlide} />
            <div className="rounded-full border border-[#F1E8DD]/14 bg-[#101b17]/52 px-3 py-1.5 backdrop-blur-md">
              <MadreceibaSeal />
            </div>
          </div>
        </div>

        <div className="absolute inset-x-5 bottom-8 z-10 hidden items-center justify-between md:flex md:px-3">
          <p className="max-w-[440px] text-[8px] leading-relaxed text-[#F1E8DD]/24">
            {mode === "advisor"
              ? "Precios ilustrativos. La disponibilidad es una réplica de la información pública del sitio web de Madreceiba a mediados de dic 2026 y no afecta de ninguna manera al master plan original. Imágenes de referencia. Amenidades y fechas por confirmar con el asesor."
              : "Precios y planes se comparten en la cotización por WhatsApp. Imágenes de referencia. Amenidades y fechas por confirmar con el asesor."}
          </p>
        </div>
      </div>
    </section>
  );
}

type LobbySlide =
  | { type: "video"; src: string; poster: string; label: string }
  | { type: "image"; src: string; label: string };

const LOBBY_MEDIA: LobbySlide[] = [
  {
    type: "video",
    src: "/madreceiba/anim-general.mp4",
    poster: "/madreceiba/poster-general.webp",
    label: "Recorrido aéreo",
  },
  {
    type: "image",
    src: "/madreceiba/amenities/02-casa-club.webp",
    label: "Casa club",
  },
  {
    type: "video",
    src: "/madreceiba/anim-casa.mp4",
    poster: "/madreceiba/amenities/03-noche.webp",
    label: "Casa concepto",
  },
  {
    type: "image",
    src: "/madreceiba/amenities/05-piscinas.webp",
    label: "Piscinas",
  },
  {
    type: "image",
    src: "/madreceiba/amenities/09-parques.webp",
    label: "Parques",
  },
  {
    type: "image",
    src: "/madreceiba/amenities/04-wellness.webp",
    label: "Wellness",
  },
  {
    type: "image",
    src: "/madreceiba/amenities/01-llegada.webp",
    label: "Acceso",
  },
];

const IMAGE_SLIDE_MS = 6000;
const VIDEO_SLIDE_MS = 3500;
const LOBBY_FADE_MS = 1200;

function slideDuration(slide: LobbySlide) {
  // The showroom clips are ~3.1 s. Looping them inside an 8 s slot reads as
  // the same animation playing three times, so video slots get one play.
  return slide.type === "video" ? VIDEO_SLIDE_MS : IMAGE_SLIDE_MS;
}

function LobbyMediaLayer({
  slide,
  index,
  role,
  onReady,
}: {
  slide: LobbySlide;
  index: number;
  role: "active" | "previous" | "next";
  onReady: (index: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const isActive = role === "active";
  const isVisible = role === "active" || role === "previous";
  const zClass =
    role === "active" ? "z-[2]" : role === "previous" ? "z-[1]" : "z-0";

  useEffect(() => {
    if (slide.type !== "video") return;
    const video = videoRef.current;
    if (!video) return;

    if (video.readyState >= 3) {
      setVideoReady(true);
      onReady(index);
    }

    if (isActive) {
      try {
        if (video.readyState >= 1) video.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata loads.
      }
      const playPromise = video.play();
      if (playPromise) playPromise.catch(() => {});
    } else {
      video.pause();
    }
  }, [index, isActive, onReady, slide.type]);

  return (
    <div
      className={`absolute inset-0 transition-opacity duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${zClass} ${
        isVisible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden="true"
    >
      {slide.type === "video" ? (
        <div className="relative h-full w-full overflow-hidden">
          <Image
            src={slide.poster}
            alt=""
            fill
            priority={index === 0}
            sizes="(max-width: 768px) 100vw, 1440px"
            onLoad={() => onReady(index)}
            className="object-cover"
          />
          <video
            ref={videoRef}
            className={`relative h-full w-full object-cover transition-opacity duration-500 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
            src={slide.src}
            autoPlay={isActive}
            muted
            playsInline
            preload="auto"
            onCanPlay={() => {
              setVideoReady(true);
              onReady(index);
            }}
          />
        </div>
      ) : (
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={slide.src}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 1440px"
            onLoad={() => onReady(index)}
            className={`object-cover ${
              isVisible ? `mrd-kenburns-${(index % 3) + 1}` : ""
            }`}
          />
        </div>
      )}
    </div>
  );
}

function LobbyDots({ active }: { active: number }) {
  return (
    <div className="pointer-events-none flex items-center gap-1.5">
      {LOBBY_MEDIA.map((slide, index) => (
        <span
          key={slide.src}
          className={`block h-0.5 rounded-full transition-all duration-500 ${
            index === active ? "w-5 bg-[#F1E8DD]" : "w-2 bg-[#F1E8DD]/28"
          }`}
        />
      ))}
    </div>
  );
}

function LobbyBackdrop({
  active,
  previous,
  next,
  onReady,
}: {
  active: number;
  previous: number | null;
  next: number;
  onReady: (index: number) => void;
}) {
  return (
    <div className="absolute inset-0 isolate z-0 overflow-hidden bg-[#101b17]">
      {LOBBY_MEDIA.map((slide, index) => {
        const role =
          index === active
            ? "active"
            : index === previous
              ? "previous"
              : index === next
                ? "next"
                : null;
        if (!role) return null;
        return (
          <LobbyMediaLayer
            key={slide.src}
            slide={slide}
            index={index}
            role={role}
            onReady={onReady}
          />
        );
      })}

      <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 md:flex">
        <LobbyDots active={active} />
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="mrd-serif text-[21px] leading-none tracking-[-0.04em] text-[#F1E8DD]/88 md:text-[24px]">
        {value}
      </p>
      <p className="mrd-mono mt-1.5 text-[6.5px] text-[#F1E8DD]/32">{label}</p>
    </div>
  );
}
