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
/** Low, background-level volume: present, never competing with the tour. */
const TARGET_VOLUME = 0.18;
const FADE_STEP = 0.012;
const FADE_INTERVAL_MS = 90;

interface MiravelAudioValue {
  /** True while the soundtrack is actively playing. */
  playing: boolean;
  /** True when the browser blocked autoplay until the next gesture. */
  blocked: boolean;
  /**
   * @deprecated Kept for call-site compatibility. It deliberately does NOT
   * start playback nor flip the user's preference: its only caller was the
   * "Aviso importante" disclaimer close, and opening/closing a modal must
   * never turn the music on. Playback starts on the first genuine
   * interaction outside any dialog (or via `toggle`).
   */
  startFromGesture: () => void;
  /** Toggle playback on/off and remember user preference for the session. */
  toggle: () => void;
}

const MiravelAudioContext = createContext<MiravelAudioValue | null>(null);

function readStoredPreference(): boolean {
  try {
    return window.sessionStorage.getItem(MUSIC_STORAGE_KEY) !== "off";
  } catch {
    // sessionStorage can be unavailable.
    return true;
  }
}

function storePreference(on: boolean) {
  try {
    window.sessionStorage.setItem(MUSIC_STORAGE_KEY, on ? "on" : "off");
  } catch {
    // sessionStorage can be unavailable.
  }
}

export function MiravelAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wantsAudioRef = useRef(true);
  const fadeTimerRef = useRef<number | null>(null);
  const dialogOpenAtPointerDownRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (audio: HTMLAudioElement, target: number, onDone?: () => void) => {
      clearFade();
      fadeTimerRef.current = window.setInterval(() => {
        const delta = target - audio.volume;
        if (Math.abs(delta) <= FADE_STEP) {
          audio.volume = target;
          clearFade();
          onDone?.();
          return;
        }
        audio.volume = Math.min(
          1,
          Math.max(0, audio.volume + Math.sign(delta) * FADE_STEP),
        );
      }, FADE_INTERVAL_MS);
    },
    [clearFade],
  );

  const playAudio = useCallback(
    (audio: HTMLAudioElement) => {
      // Start from silence and fade in gently every time playback begins.
      audio.volume = 0;
      const playPromise = audio.play();
      if (!playPromise) {
        setPlaying(true);
        setBlocked(false);
        fadeTo(audio, TARGET_VOLUME);
        return;
      }
      playPromise
        .then(() => {
          setPlaying(true);
          setBlocked(false);
          fadeTo(audio, TARGET_VOLUME);
        })
        .catch(() => {
          // Autoplay policy: stay silent until the first real interaction.
          setPlaying(false);
          setBlocked(true);
        });
    },
    [fadeTo],
  );

  useEffect(() => {
    wantsAudioRef.current = readStoredPreference();

    const audio = new Audio(MIRAVEL_AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;

    if (wantsAudioRef.current) {
      playAudio(audio);
    }

    // Remember whether a dialog was open when the press started, so a
    // backdrop click that closes a modal is not mistaken for the "first
    // interaction" that unlocks autoplay.
    function handlePointerDown(event: PointerEvent) {
      const target = event.target instanceof Element ? event.target : null;
      dialogOpenAtPointerDownRef.current = Boolean(
        document.querySelector('[role="dialog"]') ||
          target?.closest('[role="dialog"]'),
      );
      // iOS Safari: start playback inside the pointerdown gesture itself.
      // Waiting for click loses the experience (and some taps never
      // become clicks). Dialogs and the toggle keep their own rules.
      if (dialogOpenAtPointerDownRef.current) return;
      if (target?.closest('button[data-miravel-audio-toggle="true"]')) return;
      tryUnlock();
    }

    function tryUnlock() {
      if (!wantsAudioRef.current) return;
      const current = audioRef.current;
      if (current && current.paused) {
        playAudio(current);
      }
    }

    function handleClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target : null;
      // The toggle owns its own on/off decision.
      if (target?.closest('button[data-miravel-audio-toggle="true"]')) return;
      // Never start music for opening/closing a modal: clicks inside a
      // dialog, clicks that just opened one (it is already in the DOM by
      // the time this window listener runs), and clicks that started
      // while one was open are all excluded. This covers the
      // "Aviso importante" disclaimer in both directions.
      if (target?.closest('[role="dialog"]')) return;
      if (dialogOpenAtPointerDownRef.current) return;
      if (document.querySelector('[role="dialog"]')) return;
      tryUnlock();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" || event.key === "Tab") return;
      if (document.querySelector('[role="dialog"]')) return;
      // Enter/Space on a control produce a click, which is guarded above;
      // only treat keys pressed outside interactive elements as the
      // unlocking interaction.
      const target = event.target instanceof Element ? event.target : null;
      if (
        target?.closest(
          'button, a, input, textarea, select, [contenteditable="true"]',
        )
      ) {
        return;
      }
      tryUnlock();
    }

    window.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("click", handleClick);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("keydown", handleKeyDown);
      clearFade();
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [clearFade, playAudio]);

  const startFromGesture = useCallback(() => {
    // Intentionally inert: see the deprecation note on the interface.
    // Music unlocks on the first genuine interaction outside any dialog,
    // respecting the stored preference.
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      wantsAudioRef.current = false;
      storePreference(false);
      setPlaying(false);
      setBlocked(false);
      fadeTo(audio, 0, () => audio.pause());
      return;
    }

    wantsAudioRef.current = true;
    storePreference(true);
    clearFade();
    playAudio(audio);
  }, [clearFade, fadeTo, playAudio, playing]);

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
