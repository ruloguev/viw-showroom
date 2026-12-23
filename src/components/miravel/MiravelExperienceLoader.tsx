"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MIRAVEL_AUDIO_SRC } from "@/context/MiravelAudioContext";
import { MIRAVEL_VIDEOS } from "@/data/miravel";

/**
 * Initial Miravel experience loader.
 *
 * Progress is measured from real load events of the critical cover assets,
 * weighted by how much each one matters to the first screen:
 * - first hero clip (buffered ratio / canplay) ......... 55%
 * - first hero poster image (load) ..................... 15%
 * - web fonts (document.fonts.ready) ................... 10%
 * - ambient audio (buffered ratio / canplay) ........... 10%
 * - remaining hero clips metadata (loadedmetadata) ..... 10%
 *
 * No fake ramp: the bar only moves when an asset actually reports progress,
 * is capped at 99 until every asset settles, and a safety timeout releases
 * the visitor on very slow networks instead of trapping them.
 */

const SHOW_DELAY_MS = 400;
const LOAD_TIMEOUT_MS = 14000;
const FADE_OUT_MS = 450;

interface AssetSpec {
  id: string;
  weight: number;
}

const ASSETS: AssetSpec[] = [
  { id: "hero-video", weight: 55 },
  { id: "hero-poster", weight: 15 },
  { id: "fonts", weight: 10 },
  { id: "audio", weight: 10 },
  { id: "hero-clips-metadata", weight: 10 },
];

export function useMiravelExperienceLoad(enabled: boolean) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const startedRef = useRef(false);
  const readyRef = useRef(false);

  useEffect(() => {
    if (!enabled || startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;
    const fractions = new Map<string, number>(
      ASSETS.map((asset) => [asset.id, 0]),
    );
    const cleanupFns: Array<() => void> = [];

    const publish = () => {
      if (cancelled || readyRef.current) return;
      const weighted = ASSETS.reduce(
        (sum, asset) => sum + asset.weight * (fractions.get(asset.id) ?? 0),
        0,
      );
      const allDone = ASSETS.every(
        (asset) => (fractions.get(asset.id) ?? 0) >= 1,
      );
      if (allDone) {
        readyRef.current = true;
        setProgress(100);
        setReady(true);
        return;
      }
      const next = Math.min(99, Math.floor(weighted));
      setProgress((prev) => Math.max(prev, next));
    };

    const setFraction = (id: string, value: number) => {
      const current = fractions.get(id) ?? 0;
      if (value <= current) return;
      fractions.set(id, Math.min(1, value));
      publish();
    };

    const bufferedFraction = (media: HTMLMediaElement) => {
      if (media.duration > 0 && media.buffered.length > 0) {
        const end = media.buffered.end(media.buffered.length - 1);
        return Math.min(0.95, end / media.duration);
      }
      return 0;
    };

    // First hero clip: the cover animation itself.
    const firstVideo = MIRAVEL_VIDEOS[0];
    if (firstVideo) {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = firstVideo.src;
      const onProgress = () =>
        setFraction("hero-video", bufferedFraction(video));
      const onMetadata = () => setFraction("hero-video", 0.25);
      const onCanPlay = () => setFraction("hero-video", 1);
      const onError = () => setFraction("hero-video", 1);
      video.addEventListener("loadedmetadata", onMetadata);
      video.addEventListener("progress", onProgress);
      video.addEventListener("canplay", onCanPlay);
      video.addEventListener("error", onError);
      video.load();
      cleanupFns.push(() => {
        video.removeEventListener("loadedmetadata", onMetadata);
        video.removeEventListener("progress", onProgress);
        video.removeEventListener("canplay", onCanPlay);
        video.removeEventListener("error", onError);
        video.removeAttribute("src");
      });

      // Poster shown while the clip buffers.
      if (firstVideo.poster) {
        const poster = new Image();
        const done = () => setFraction("hero-poster", 1);
        poster.addEventListener("load", done);
        poster.addEventListener("error", done);
        poster.src = firstVideo.poster;
        if (poster.complete) done();
        cleanupFns.push(() => {
          poster.removeEventListener("load", done);
          poster.removeEventListener("error", done);
        });
      } else {
        setFraction("hero-poster", 1);
      }
    } else {
      setFraction("hero-video", 1);
      setFraction("hero-poster", 1);
    }

    // Remaining hero clips: metadata only, so they don't steal bandwidth
    // from the first clip but are warm when the rotation reaches them.
    const restVideos = MIRAVEL_VIDEOS.slice(1);
    if (restVideos.length === 0) {
      setFraction("hero-clips-metadata", 1);
    } else {
      let settled = 0;
      restVideos.forEach((clip) => {
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.src = clip.src;
        const done = () => {
          settled += 1;
          setFraction("hero-clips-metadata", settled / restVideos.length);
        };
        video.addEventListener("loadedmetadata", done);
        video.addEventListener("error", done);
        video.load();
        cleanupFns.push(() => {
          video.removeEventListener("loadedmetadata", done);
          video.removeEventListener("error", done);
          video.removeAttribute("src");
        });
      });
    }

    // Ambient audio.
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = MIRAVEL_AUDIO_SRC;
    const onAudioProgress = () =>
      setFraction("audio", bufferedFraction(audio));
    const onAudioMetadata = () => setFraction("audio", 0.35);
    const onAudioCanPlay = () => setFraction("audio", 1);
    const onAudioError = () => setFraction("audio", 1);
    audio.addEventListener("loadedmetadata", onAudioMetadata);
    audio.addEventListener("progress", onAudioProgress);
    audio.addEventListener("canplay", onAudioCanPlay);
    audio.addEventListener("error", onAudioError);
    audio.load();
    cleanupFns.push(() => {
      audio.removeEventListener("loadedmetadata", onAudioMetadata);
      audio.removeEventListener("progress", onAudioProgress);
      audio.removeEventListener("canplay", onAudioCanPlay);
      audio.removeEventListener("error", onAudioError);
      audio.removeAttribute("src");
    });

    // Web fonts.
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready
        .then(() => setFraction("fonts", 1))
        .catch(() => setFraction("fonts", 1));
    } else {
      setFraction("fonts", 1);
    }

    // Only show the modal if loading actually takes a moment; cached or
    // fast visits never see it.
    const showTimer = window.setTimeout(() => {
      if (!cancelled && !readyRef.current) setVisible(true);
    }, SHOW_DELAY_MS);

    // Safety release on very slow networks: never trap the visitor.
    const timeoutTimer = window.setTimeout(() => {
      if (cancelled || readyRef.current) return;
      readyRef.current = true;
      setProgress(100);
      setReady(true);
    }, LOAD_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(showTimer);
      window.clearTimeout(timeoutTimer);
      cleanupFns.forEach((fn) => fn());
    };
  }, [enabled]);

  // Fade out once ready, then unmount.
  useEffect(() => {
    if (!ready || !visible) return;
    const timer = window.setTimeout(() => setVisible(false), FADE_OUT_MS);
    return () => window.clearTimeout(timer);
  }, [ready, visible]);

  return { progress, ready, visible };
}

interface MiravelExperienceLoaderProps {
  progress: number;
  ready: boolean;
  visible: boolean;
}

export default function MiravelExperienceLoader({
  progress,
  ready,
  visible,
}: MiravelExperienceLoaderProps) {
  if (!visible) return null;

  const totalSegments = 20;
  const filledSegments = Math.round((progress / 100) * totalSegments);

  return (
    <div
      className={`fixed inset-0 z-[120] flex items-center justify-center bg-[#12050A]/72 px-4 backdrop-blur-md transition-opacity duration-500 ${
        ready ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Cargando experiencia"
    >
      <div className="mv-animate-modal w-full max-w-[420px] rounded-[26px] border border-[#B5893F]/45 bg-[#2B0D15] p-6 text-center text-[#F4EEDF] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.92)]">
        <div className="flex items-center justify-center gap-2">
          <span className="h-px w-5 bg-[#D9B777]" />
          <p className="mv-eyebrow text-[0.52rem] text-[#D9B777]/80">
            Miravel
          </p>
          <span className="h-px w-5 bg-[#D9B777]" />
        </div>
        <h2 className="mv-title mt-2.5 text-[1.65rem] leading-[1.05]">
          Cargando <span className="text-[#D9B777]">experiencia</span>
        </h2>
        <p className="mt-2 text-[0.8rem] leading-relaxed text-[#F4EEDF]/64">
          Preparando la portada, la música y los primeros rincones.
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <LoaderCircle className="h-3.5 w-3.5 animate-spin text-[#D9B777]" />
            <span className="mv-eyebrow text-[0.54rem] tracking-[0.2em] text-[#D9B777]">
              {ready ? "Experiencia lista" : "Cargando experiencia"}
            </span>
          </span>
          <span className="mv-num text-[0.72rem] font-bold text-[#F4EEDF]">
            {progress}%
          </span>
        </div>

        <div
          className="mt-2.5 grid grid-cols-20 gap-[3px] rounded-md border border-[#D9B777]/35 bg-[#120408] p-1"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Cargando experiencia"
        >
          {Array.from({ length: totalSegments }).map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 rounded-[2px] transition-all duration-300 ${
                idx < filledSegments
                  ? "bg-gradient-to-b from-[#F4EEDF] via-[#D9B777] to-[#B5893F] shadow-[0_0_8px_rgba(217,183,119,0.55)]"
                  : "bg-[#F4EEDF]/8"
              }`}
            />
          ))}
        </div>

        <p className="mt-4 hidden items-center justify-center gap-2 text-[0.72rem] text-[#F4EEDF]/55 md:flex">
          Pulsa
          <kbd className="rounded-md border border-[#D9B777]/45 bg-[#120408] px-1.5 py-0.5 font-sans text-[0.66rem] font-bold tracking-[0.08em] text-[#D9B777]">
            F11
          </kbd>
          para disfrutar de una mejor experiencia
        </p>
      </div>
    </div>
  );
}
