"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const MUSIC_STORAGE_KEY = "madreceiba:music:v1";
const MUSIC_SRC = "/madreceiba/musica-fondo.mp3";
const TARGET_VOLUME = 0.32;

interface MadreceibaAudioValue {
  /** True while the soundtrack is actually playing. */
  playing: boolean;
  /** True when the browser blocked autoplay and a gesture is required. */
  blocked: boolean;
  toggle: () => void;
}

const MadreceibaAudioContext = createContext<MadreceibaAudioValue | null>(null);

export function MadreceibaAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wantsAudioRef = useRef(true);
  const fadeTimerRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const fadeIn = useCallback((audio: HTMLAudioElement) => {
    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
    }
    audio.volume = 0;
    fadeTimerRef.current = window.setInterval(() => {
      const next = Math.min(TARGET_VOLUME, audio.volume + 0.03);
      audio.volume = next;
      if (next >= TARGET_VOLUME && fadeTimerRef.current) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    }, 90);
  }, []);

  const start = useCallback(
    (audio: HTMLAudioElement) => {
      const playPromise = audio.play();
      if (!playPromise) return;
      playPromise
        .then(() => {
          setPlaying(true);
          setBlocked(false);
          fadeIn(audio);
        })
        .catch(() => {
          setPlaying(false);
          setBlocked(true);
        });
    },
    [fadeIn],
  );

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.sessionStorage.getItem(MUSIC_STORAGE_KEY);
    } catch {
      // sessionStorage can be unavailable.
    }
    wantsAudioRef.current = stored !== "off";
    if (!wantsAudioRef.current) {
      setBlocked(false);
      setPlaying(false);
    }

    const audio = new Audio(MUSIC_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = TARGET_VOLUME;
    audioRef.current = audio;

    if (wantsAudioRef.current) {
      start(audio);
    }

    function unlock(event: Event) {
      if (!wantsAudioRef.current) return;
      // The audio button handles its own toggle; do not let the global
      // first-gesture unlock race with it on the same click.
      if (
        event.target instanceof Element &&
        event.target.closest('button[aria-label*="música"]')
      ) {
        return;
      }
      const current = audioRef.current;
      if (!current) return;
      if (current.paused) {
        start(current);
      }
    }

    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
      if (fadeTimerRef.current) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [start]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Base the decision on the UI state, not on audio.paused: the global
    // first-gesture unlock may have just started playback on the same
    // pointerdown, and toggling by paused state would immediately mute it.
    if (playing) {
      if (fadeTimerRef.current) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      audio.pause();
      setPlaying(false);
      wantsAudioRef.current = false;
      setBlocked(false);
      try {
        window.sessionStorage.setItem(MUSIC_STORAGE_KEY, "off");
      } catch {
        // sessionStorage can be unavailable.
      }
      return;
    }

    wantsAudioRef.current = true;
    try {
      window.sessionStorage.setItem(MUSIC_STORAGE_KEY, "on");
    } catch {
      // sessionStorage can be unavailable.
    }
    start(audio);
  }, [playing, start]);

  return (
    <MadreceibaAudioContext.Provider value={{ playing, blocked, toggle }}>
      {children}
    </MadreceibaAudioContext.Provider>
  );
}

export function useMadreceibaAudio() {
  const value = useContext(MadreceibaAudioContext);
  if (!value) {
    throw new Error(
      "useMadreceibaAudio must be used inside MadreceibaAudioProvider",
    );
  }
  return value;
}
