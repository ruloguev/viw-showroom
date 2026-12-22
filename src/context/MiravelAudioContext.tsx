"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const MUSIC_STORAGE_KEY = "miravel:music:v1";
export const MIRAVEL_AUDIO_SRC = "/miravel/audio/musica.mp3";
const TARGET_VOLUME = 0.3;

interface MiravelAudioValue {
  /** True while the soundtrack is actively playing. */
  playing: boolean;
  /** True when the browser blocked autoplay until the next gesture. */
  blocked: boolean;
  /** Start playback directly inside a user gesture (e.g. disclaimer button). */
  startFromGesture: () => void;
  /** Toggle playback on/off and remember user preference for the session. */
  toggle: () => void;
}

const MiravelAudioContext = createContext<MiravelAudioValue | null>(null);

export function MiravelAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wantsAudioRef = useRef(true);
  const fadeTimerRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeIn = useCallback(
    (audio: HTMLAudioElement) => {
      clearFade();
      audio.volume = 0.04;
      fadeTimerRef.current = window.setInterval(() => {
        const next = Math.min(TARGET_VOLUME, audio.volume + 0.03);
        audio.volume = next;
        if (next >= TARGET_VOLUME) {
          clearFade();
        }
      }, 80);
    },
    [clearFade],
  );

  const playAudio = useCallback(
    (audio: HTMLAudioElement) => {
      const playPromise = audio.play();
      if (!playPromise) {
        setPlaying(true);
        setBlocked(false);
        fadeIn(audio);
        return;
      }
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

    const audio = new Audio(MIRAVEL_AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = TARGET_VOLUME;
    audioRef.current = audio;

    if (wantsAudioRef.current) {
      playAudio(audio);
    }

    function unlock(event: Event) {
      if (!wantsAudioRef.current) return;
      if (
        event.target instanceof Element &&
        event.target.closest('button[data-miravel-audio-toggle="true"]')
      ) {
        return;
      }
      const current = audioRef.current;
      if (current && current.paused) {
        playAudio(current);
      }
    }

    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
      clearFade();
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [clearFade, playAudio]);

  const startFromGesture = useCallback(() => {
    const audio = audioRef.current;
    wantsAudioRef.current = true;
    try {
      window.sessionStorage.setItem(MUSIC_STORAGE_KEY, "on");
    } catch {
      // sessionStorage can be unavailable.
    }
    if (!audio) return;
    if (audio.paused) {
      playAudio(audio);
    } else {
      setPlaying(true);
      setBlocked(false);
    }
  }, [playAudio]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      clearFade();
      audio.pause();
      setPlaying(false);
      setBlocked(false);
      wantsAudioRef.current = false;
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
    playAudio(audio);
  }, [clearFade, playAudio, playing]);

  return (
    <MiravelAudioContext.Provider
      value={{ playing, blocked, startFromGesture, toggle }}
    >
      {children}
    </MiravelAudioContext.Provider>
  );
}

export function useMiravelAudio() {
  const value = useContext(MiravelAudioContext);
  if (!value) {
    throw new Error("useMiravelAudio must be used inside MiravelAudioProvider");
  }
  return value;
}
