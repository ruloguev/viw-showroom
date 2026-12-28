"use client";

import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Info,
  Play,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import CasaDeltaAudioToggle from "@/components/casadelta/CasaDeltaAudioToggle";
import CasaDeltaLogo from "@/components/casadelta/CasaDeltaLogo";
import {
  CASADELTA_COVER_SLIDES,
  CASADELTA_PROJECT,
  CASADELTA_STATS,
} from "@/data/casadelta";

const IMAGE_SLIDE_MS = 6200;

interface CasaDeltaCoverProps {
  onEnter: () => void;
  onStartTour: () => void;
  onOpenInfo: () => void;
  /** Pause the slideshow while an overlay such as the info modal is open. */
  paused?: boolean;
}

export default function CasaDeltaCover({
  onEnter,
  onStartTour,
  onOpenInfo,
  paused = false,
}: CasaDeltaCoverProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  const shouldRun = inView && pageVisible && !paused;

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

  useEffect(() => {
    function handleVisibility() {
      setPageVisible(document.visibilityState !== "hidden");
    }
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const goToSlide = useCallback((index: number) => {
    const total = CASADELTA_COVER_SLIDES.length;
    const nextIndex = ((index % total) + total) % total;
    const nextSlide = CASADELTA_COVER_SLIDES[nextIndex];
    if (nextSlide?.kind === "video") {
      const nextVideo = videoRefs.current[nextIndex];
      if (nextVideo) {
        try {
          nextVideo.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata is loaded.
        }
      }
    }
    setActive(nextIndex);
  }, []);

  const handleVideoEnded = useCallback(
    (index: number) => {
      if (index !== active || !shouldRun) return;
      goToSlide(active + 1);
    },
    [active, goToSlide, shouldRun],
  );

  useEffect(() => {
    const slide = CASADELTA_COVER_SLIDES[active];
    if (!slide || slide.kind !== "image" || !shouldRun) return;
    const timer = window.setTimeout(
      () => goToSlide(active + 1),
      IMAGE_SLIDE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [active, goToSlide, shouldRun]);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === active && shouldRun) {
        const playPromise = video.play();
        if (playPromise) playPromise.catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    });
  }, [active, shouldRun]);

  useEffect(() => {
    if (paused) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") goToSlide(active - 1);
      if (event.key === "ArrowRight") goToSlide(active + 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [active, goToSlide, paused]);

  const activeSlide = CASADELTA_COVER_SLIDES[active] ?? CASADELTA_COVER_SLIDES[0];
  const totalSlides = CASADELTA_COVER_SLIDES.length;

  return (
    <section
      id="portada"
      ref={sectionRef}
      aria-label="Portada de Casa Delta"
      className="relative flex min-h-dvh flex-col overflow-hidden bg-[#12100E] text-[#F2ECE3] lg:h-dvh lg:min-h-[640px]"
    >
      {/* Portada playlist: films and gallery renders crossfading smoothly */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {CASADELTA_COVER_SLIDES.map((slide, index) => {
          const isActive = index === active;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            >
              {slide.kind === "video" ? (
                <video
                  ref={(node) => {
                    videoRefs.current[index] = node;
                  }}
                  src={slide.src}
                  poster={slide.poster}
                  muted
                  playsInline
                  autoPlay={index === 0}
                  preload={index === 0 ? "auto" : "metadata"}
                  onEnded={() => handleVideoEnded(index)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="100vw"
                  preload={index === 1}
                  draggable={false}
                  className={`object-cover ${
                    isActive ? "cd-cover-kenburns" : ""
                  }`}
                />
              )}
            </div>
          );
        })}

        <div className="cd-cover-shade absolute inset-0" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#12100E]/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#12100E] via-[#12100E]/45 to-transparent" />
      </div>

      {/* Header over the portada */}
      <header className="absolute inset-x-0 top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-5 lg:px-10">
        <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-3">
          <CasaDeltaLogo
            variant="lino"
            height={30}
            responsive
            onClick={onEnter}
          />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <CasaDeltaAudioToggle />
            <button
              type="button"
              onClick={onOpenInfo}
              aria-label="Aviso importante"
              className="inline-flex h-10 items-center rounded-full border border-[#F2ECE3]/22 bg-[#12100E]/40 px-3 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#F2ECE3]/70 backdrop-blur-xl transition-colors hover:border-[#E3A857]/60 hover:text-[#E3A857] sm:px-3.5"
            >
              <Info className="h-3.5 w-3.5 sm:mr-2" aria-hidden="true" />
              <span className="hidden sm:inline">Aviso importante</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main portada content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1520px] flex-1 flex-col justify-between px-4 pb-8 pt-24 sm:px-6 sm:pb-10 sm:pt-28 lg:px-10 lg:pb-9 lg:pt-24">
        <div className="flex flex-1 flex-col justify-center py-6 lg:py-2">
          <div className="max-w-[760px]">
            <div className="cd-animate-rise flex flex-wrap items-center gap-x-3.5 gap-y-1.5 [text-shadow:0_1px_10px_rgba(10,8,6,0.65)]">
              <span className="hidden h-px w-8 bg-[#E3A857] sm:block" />
              <p className="cd-eyebrow text-[0.62rem] text-[#E3A857]">
                {CASADELTA_PROJECT.name} · {CASADELTA_PROJECT.descriptor}
              </p>
            </div>

            <h1 className="cd-title cd-animate-rise cd-delay-1 mt-4 text-[clamp(3rem,8.4vw,6.8rem)] leading-[0.92] text-[#F2ECE3] [text-shadow:0_2px_26px_rgba(10,8,6,0.55)] lg:text-[clamp(3.4rem,min(6.8vw,11vh),6.6rem)]">
              Luz, madera
              <br />
              <span className="text-[#E3A857]">y calma.</span>
            </h1>

            <p className="cd-animate-rise cd-delay-2 mt-5 max-w-[540px] text-[0.98rem] leading-[1.72] text-[#F2ECE3]/88 [text-shadow:0_1px_14px_rgba(10,8,6,0.6)] sm:text-[1.05rem]">
              Una residencia de dos niveles donde la piedra, la madera y la luz
              ámbar conviven en cada espacio. Entra a su fachada de día y de
              noche, recorre la casa en 360° y conoce cada nivel.
            </p>

            <div className="cd-animate-rise cd-delay-3 mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onEnter}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#F2ECE3] px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#1E1A17] shadow-[0_14px_38px_-14px_rgba(0,0,0,0.65)] transition-colors hover:bg-[#E3A857] sm:px-6 sm:py-3.5"
              >
                Entrar a Casa Delta
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1E1A17] text-[#F2ECE3] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-3 w-3" />
                </span>
              </button>

              <button
                type="button"
                onClick={onStartTour}
                className="inline-flex items-center gap-2 rounded-full border border-[#F2ECE3]/30 bg-[#12100E]/30 px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3]/90 backdrop-blur-sm transition-colors hover:border-[#E3A857]/70 hover:text-[#F2ECE3] sm:px-6 sm:py-3.5"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Recorrido virtual
              </button>
            </div>

            <dl className="cd-animate-rise cd-delay-4 mt-7 grid max-w-[560px] grid-cols-3 gap-x-6 gap-y-3 border-t border-[#F2ECE3]/20 pt-4 [text-shadow:0_1px_12px_rgba(10,8,6,0.55)]">
              {CASADELTA_STATS.map((stat) => (
                <CoverStat
                  key={stat.label}
                  value={stat.value}
                  label={stat.label}
                />
              ))}
            </dl>
          </div>
        </div>

        {/* Portada slide indicators + enter shortcut */}
        <div className="flex items-end justify-between gap-4 pt-6 lg:pt-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span className="cd-num cd-mono shrink-0 whitespace-nowrap text-[0.64rem] font-medium tracking-[0.2em] text-[#E3A857]">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(totalSlides).padStart(2, "0")}
              </span>
              <span className="h-px w-6 bg-[#E3A857]/55" />
              <p className="truncate text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#F2ECE3]/72">
                <span className="text-[#E3A857]">{activeSlide.label}</span> ·{" "}
                {activeSlide.title}
              </p>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {CASADELTA_COVER_SLIDES.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`Ver ${slide.title}`}
                  aria-pressed={index === active}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    index === active
                      ? "w-8 bg-[#E3A857]"
                      : "w-3 bg-[#F2ECE3]/30 hover:bg-[#F2ECE3]/60"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goToSlide(active - 1)}
                aria-label="Clip anterior"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F2ECE3]/25 bg-[#12100E]/30 text-[#F2ECE3]/80 backdrop-blur-sm transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goToSlide(active + 1)}
                aria-label="Clip siguiente"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F2ECE3]/25 bg-[#12100E]/30 text-[#F2ECE3]/80 backdrop-blur-sm transition-colors hover:border-[#E3A857]/70 hover:text-[#E3A857]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={onEnter}
              className="group hidden items-center gap-2.5 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#F2ECE3]/62 transition-colors hover:text-[#E3A857] sm:flex"
            >
              Abrir la fachada
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F2ECE3]/25 transition-transform group-hover:translate-y-1">
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <p className="pointer-events-none absolute bottom-2 left-1/2 z-20 hidden -translate-x-1/2 text-[0.46rem] uppercase tracking-[0.22em] text-[#F2ECE3]/30 lg:block">
        Concepto y tecnología · viw by Ultea
      </p>
    </section>
  );
}

function CoverStat({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="cd-num cd-title text-[1.65rem] font-medium leading-none text-[#F2ECE3] sm:text-[1.9rem]">
          {value}
        </span>
        <span className="mt-1.5 block text-[0.56rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3]/66">
          {label}
        </span>
      </dd>
    </div>
  );
}
