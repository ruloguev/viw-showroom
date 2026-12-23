"use client";

import { ArrowDown, ArrowRight, MapPin, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import MiravelAudioToggle from "@/components/miravel/MiravelAudioToggle";
import MiravelLogo, {
  MIRAVEL_PLACE_LINE,
} from "@/components/miravel/MiravelLogo";
import { useMiravelAudio } from "@/context/MiravelAudioContext";
import { useMiravelInventory } from "@/context/MiravelInventoryContext";
import { MIRAVEL_STATS, MIRAVEL_VIDEOS } from "@/data/miravel";
import { formatMxn, formatNumber } from "@/lib/miravel";

interface MiravelHeroProps {
  onStartTour: () => void;
  onEnter: () => void;
  onExploreLots: () => void;
  onOpenDisclaimer: () => void;
}

export default function MiravelHero({
  onStartTour,
  onEnter,
  onExploreLots,
  onOpenDisclaimer,
}: MiravelHeroProps) {
  const { lots } = useMiravelInventory();
  const { blocked: musicBlocked } = useMiravelAudio();
  const availableCount = lots.filter((lot) => lot.status === "disponible").length;
  const availablePrices = lots
    .filter((lot) => lot.status === "disponible")
    .map((lot) => lot.listPrice)
    .filter((price): price is number => typeof price === "number");
  const priceFrom = availablePrices.length
    ? Math.min(...availablePrices)
    : null;
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const goToSlide = useCallback((index: number) => {
    const nextIndex =
      ((index % MIRAVEL_VIDEOS.length) + MIRAVEL_VIDEOS.length) %
      MIRAVEL_VIDEOS.length;
    const nextVideo = videoRefs.current[nextIndex];
    if (nextVideo) {
      try {
        nextVideo.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is loaded.
      }
    }
    setActive(nextIndex);
  }, []);

  const handleVideoEnded = useCallback(
    (index: number) => {
      if (index !== active || !inView) return;
      goToSlide(active + 1);
    },
    [active, goToSlide, inView],
  );

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === active && inView) {
        const playPromise = video.play();
        if (playPromise) playPromise.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [active, inView]);

  const activeVideo = MIRAVEL_VIDEOS[active];

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#2B0D15] text-[#F4EEDF] lg:h-dvh lg:min-h-[600px]"
    >
      <div className="absolute inset-0" aria-hidden="true">
        {MIRAVEL_VIDEOS.map((video, index) => (
          <video
            key={video.id}
            ref={(node) => {
              videoRefs.current[index] = node;
            }}
            src={video.src}
            poster={video.poster}
            muted
            playsInline
            autoPlay={index === 0}
            preload={index === 0 ? "auto" : "metadata"}
            onEnded={() => handleVideoEnded(index)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="mv-hero-shade absolute inset-0" />
        <div className="mv-topo absolute inset-0 opacity-70" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#2B0D15] to-transparent" />
      </div>

      {/* Lobby top bar */}
      <div className="absolute inset-x-0 top-0 z-20 px-4 pt-3.5 sm:px-6 lg:px-10 lg:pt-4">
        <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-3">
          <MiravelLogo />
          <div className="flex items-center gap-2">
            <MiravelAudioToggle />
            <button
              type="button"
              onClick={onOpenDisclaimer}
              className="hidden h-10 items-center rounded-full border border-[#F4EEDF]/22 bg-[#2B1D1A]/20 px-3.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#F4EEDF]/66 backdrop-blur-md transition-colors hover:border-[#D9B777]/60 hover:text-[#D9B777] lg:inline-flex"
            >
              Aviso importante
            </button>
          </div>
        </div>
      </div>

      {/* Main viewport-fitted content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between px-4 pb-10 pt-[84px] sm:px-6 sm:pt-[92px] lg:px-10 lg:pb-8 lg:pt-[86px] xl:pt-[94px]">
        <div className="max-w-[780px] pt-2 lg:pt-4 xl:pt-8">
          <div className="mv-animate-rise flex flex-wrap items-center gap-x-4 gap-y-1.5 [text-shadow:0_1px_10px_rgba(20,5,10,0.65)]">
            <span className="hidden h-px w-8 bg-[#D9B777] sm:block" />
            <p className="mv-eyebrow text-[0.62rem] text-[#D9B777] sm:text-[0.66rem]">
              MASTERPLAN · RECORRIDO VIRTUAL
            </p>
            <span className="hidden h-1 w-1 rounded-full bg-[#D9B777]/60 sm:block" />
            <p className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-[0.06em] text-[#F4EEDF]/66">
              <MapPin className="h-3.5 w-3.5 text-[#D9B777]" strokeWidth={1.8} />
              {MIRAVEL_PLACE_LINE}
            </p>
          </div>

          <h1 className="mv-title mv-animate-rise mv-delay-1 mt-3 text-[clamp(2.15rem,6.8vw,4.7rem)] leading-[1.03] text-[#F4EEDF] lg:mt-3.5 lg:text-[clamp(2.55rem,min(4.8vw,7.8vh),4.6rem)]">
            Un lugar para crear
            <br />
            <span className="text-[#D9B777]">tus propias historias.</span>
          </h1>

          <p className="mv-animate-rise mv-delay-2 mt-3 max-w-[560px] text-[0.95rem] leading-[1.6] text-[#F4EEDF]/88 [text-shadow:0_1px_14px_rgba(20,5,10,0.6)] sm:text-[1.02rem] lg:mt-3.5 lg:text-[clamp(0.9rem,1.72vh,1.02rem)]">
            Cuarenta y cinco lotes en los bosques de la falda del volcán,
            donde el lago y la arquitectura se ordenan alrededor de diez
            virtudes. Miravel es una experiencia residencial temática para
            bajar el ritmo y escribir capítulos que duren toda la vida.
          </p>

          <div className="mv-animate-rise mv-delay-3 mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:mt-4">
            <button
              type="button"
              onClick={onEnter}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#F4EEDF] px-5 py-3 text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#3F101B] transition-colors hover:bg-[#D9B777] sm:px-6 sm:py-3.5"
            >
              Iniciar experiencia
              <span className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-[#3F101B] text-[#F4EEDF] transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-3 w-3" />
              </span>
            </button>
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-2 rounded-full border border-[#F4EEDF]/32 bg-[#2B1D1A]/24 px-5 py-3 text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F4EEDF]/88 backdrop-blur-sm transition-colors hover:border-[#D9B777]/70 hover:text-[#F4EEDF] sm:px-6 sm:py-3.5"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Recorrido virtual
            </button>
            {musicBlocked ? (
              <span className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#D9B777] [text-shadow:0_1px_10px_rgba(20,5,10,0.7)]">
                Toca para entrar con música
              </span>
            ) : null}
          </div>

          {priceFrom !== null ? (
            <p className="mv-animate-rise mv-delay-3 mt-3.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 [text-shadow:0_1px_12px_rgba(20,5,10,0.65)]">
              <span className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#F4EEDF]/66">
                Lotes desde
              </span>
              <span className="mv-num text-[1.35rem] font-bold leading-none text-[#D9B777] sm:text-[1.5rem]">
                {formatMxn(priceFrom)}
              </span>
              <span className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#F4EEDF]/66">
                MXN
              </span>
            </p>
          ) : null}

          <dl className="mv-animate-rise mv-delay-4 mt-5 grid max-w-[680px] grid-cols-2 gap-x-6 gap-y-4 border-t border-[#F4EEDF]/18 pt-4 [text-shadow:0_1px_12px_rgba(20,5,10,0.65)] sm:grid-cols-4 sm:gap-x-8 lg:mt-5 lg:pt-4">
            <HeroStat value={String(lots.length)} label="lotes" />
            <HeroStat
              value={formatNumber(MIRAVEL_STATS.totalAreaM2, {
                maximumFractionDigits: 0,
              })}
              suffix="m²"
              label="superficie vendible"
            />
            <HeroStat
              value={String(MIRAVEL_STATS.stationCount)}
              label="rincones"
            />
            <HeroStat
              value={String(availableCount)}
              label="disponibles hoy"
              accent
            />
          </dl>
        </div>

        {/* Bottom slide indicator + explore lots */}
        <div className="flex items-end justify-between gap-5 pt-6 lg:pt-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="mv-num text-[0.64rem] font-bold tracking-[0.2em] text-[#D9B777]">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(MIRAVEL_VIDEOS.length).padStart(2, "0")}
              </span>
              <span className="h-px w-6 bg-[#D9B777]/55" />
              <p className="truncate text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#F4EEDF]/68">
                {activeVideo.label} · {activeVideo.title}
              </p>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5">
              {MIRAVEL_VIDEOS.map((video, index) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`Ver clip ${video.label}`}
                  aria-pressed={index === active}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    index === active
                      ? "w-8 bg-[#D9B777]"
                      : "w-3 bg-[#F4EEDF]/30 hover:bg-[#F4EEDF]/60"
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onExploreLots}
            className="group hidden items-center gap-2.5 text-[0.64rem] font-bold uppercase tracking-[0.2em] text-[#F4EEDF]/62 transition-colors hover:text-[#D9B777] sm:flex"
          >
            Explorar los 45 lotes
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F4EEDF]/25 transition-transform group-hover:translate-y-1">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>

    </section>
  );
}

function HeroStat({
  value,
  suffix,
  label,
  accent = false,
}: {
  value: string;
  suffix?: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span
          className={`mv-num text-[1.5rem] font-bold leading-none sm:text-[1.8rem] lg:text-[clamp(1.5rem,3vh,1.9rem)] ${
            accent ? "text-[#9DAF8B]" : "text-[#F4EEDF]"
          }`}
        >
          {value}
        </span>
        {suffix ? (
          <span className="ml-1 text-xs text-[#F4EEDF]/72">{suffix}</span>
        ) : null}
        <span className="mt-1 block whitespace-nowrap text-[0.58rem] font-bold uppercase tracking-[0.16em] text-[#F4EEDF]/66">
          {label}
        </span>
      </dd>
    </div>
  );
}
