/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type JarvisStatus = "idle" | "listening" | "thinking" | "speaking";

interface JarvisTheme {
  accent: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
}

interface JarvisVoiceAssistantProps {
  inventoryContext: unknown[];
  onExecuteAction: (name: string, args: Record<string, any>) => void;
  /** API route that resolves the voice intent. Defaults to the Zpyra assistant. */
  endpoint?: string;
  /** Human label shown under the microphone and in the status announcement. */
  assistantLabel?: string;
  /** Optional pronunciation replacements applied before speech synthesis. */
  pronunciations?: Record<string, string>;
  /** Optional compact inventory serializer for the target project. */
  compactInventory?: (inventory: unknown[]) => unknown;
  /** Palette overrides so the assistant belongs to the active showroom. */
  theme?: Partial<JarvisTheme>;
  /**
   * "floating" (default): centered bottom pill.
   * "inline": compact trigger for a top bar with a top popover.
   */
  variant?: "floating" | "inline";
  /** Optional wrapper classes (e.g. responsive visibility). */
  className?: string;
}

interface SpeechRecognitionEventLike {
  results: { [index: number]: { [index: number]: { transcript: string } } };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const DEFAULT_THEME: JarvisTheme = {
  accent: "#5CE1E6",
  surface: "rgba(36, 35, 33, 0.82)",
  border: "rgba(92, 225, 230, 0.4)",
  text: "#EEF4F4",
  muted: "rgba(238, 244, 244, 0.32)",
};

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function compactZpyraInventory(inventory: unknown[]) {
  return inventory.map((u: any) => ({
    code: u.code,
    status: u.status,
    bedrooms: u.bedrooms,
    priceUsd: u.priceUsd,
    floor: u.floor,
    orientation: u.orientation,
  }));
}

export default function JarvisVoiceAssistant({
  inventoryContext,
  onExecuteAction,
  endpoint = "/api/jarvis",
  assistantLabel = "Asistente viw",
  pronunciations = { Zpyra: "S pai ra" },
  compactInventory,
  theme: themeOverrides,
  variant = "floating",
  className = "",
}: JarvisVoiceAssistantProps) {
  const theme = { ...DEFAULT_THEME, ...themeOverrides };
  const [status, setStatus] = useState<JarvisStatus>("idle");
  const [transcript, setTranscript] = useState("");
  const [manualText, setManualText] = useState("");
  const [showManual, setShowManual] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const statusRef = useRef<JarvisStatus>("idle");
  const transcriptRef = useRef("");

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      const replacements = Object.entries(pronunciations).sort(
        (a, b) => b[0].length - a[0].length,
      );
      let spokenText = text;
      for (const [source, replacement] of replacements) {
        spokenText = spokenText.replace(
          new RegExp(source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
          replacement,
        );
      }
      const utterance = new SpeechSynthesisUtterance(spokenText);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang === "es-MX") ||
        voices.find((v) => v.lang.startsWith("es"));
      if (preferred) utterance.voice = preferred;
      utterance.lang = preferred?.lang ?? "es-MX";
      utterance.rate = 1.05;
      setStatus("speaking");
      utterance.onend = () => setStatus("idle");
      utterance.onerror = () => setStatus("idle");
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
    [pronunciations],
  );

  const sendTranscript = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      setStatus("thinking");
      try {
        const compact = compactInventory
          ? compactInventory(inventoryContext)
          : compactZpyraInventory(inventoryContext);
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript: text,
            inventoryContext: compact,
          }),
        });
        const data = await response.json();
        if (data?.toolCall) {
          onExecuteAction(data.toolCall.name, data.toolCall.args ?? {});
        }
        const reply = data?.replyText ?? "";
        if (reply) {
          speak(reply);
        } else {
          setStatus("idle");
        }
      } catch {
        setStatus("idle");
      }
    },
    [compactInventory, endpoint, inventoryContext, onExecuteAction, speak],
  );

  const startListening = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setShowManual(true);
      return;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    const recognition = new Ctor();
    recognition.lang = "es-MX";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let finalText = "";
      for (let i = 0; i < Object.keys(event.results).length; i++) {
        const result = event.results[i];
        if (result && result[0]) {
          finalText += result[0].transcript;
        }
      }
      transcriptRef.current = finalText;
      setTranscript(finalText);
    };
    recognition.onerror = () => {
      setStatus("idle");
      setShowManual(true);
    };
    recognition.onend = () => {
      const final = transcriptRef.current;
      if (final.trim()) {
        sendTranscript(final);
      } else {
        setStatus("idle");
      }
      transcriptRef.current = "";
    };
    recognitionRef.current = recognition;
    setTranscript("");
    transcriptRef.current = "";
    setStatus("listening");
    recognition.start();
  }, [sendTranscript]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
  }, []);

  const handleToggle = () => {
    if (status === "listening") {
      stopListening();
    } else if (status === "idle") {
      if (variant === "inline" && showManual && !getRecognitionCtor()) {
        setShowManual(false);
        return;
      }
      startListening();
    }
  };

  const handleManualSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!manualText.trim()) return;
    sendTranscript(manualText);
    setManualText("");
  };

  // Ensure voices are loaded.
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const statusLabel =
    status === "listening"
      ? "Escuchando..."
      : status === "thinking"
        ? "Pensando..."
        : status === "speaking"
          ? "Hablando..."
          : assistantLabel;

  const isListening = status === "listening";
  const micIcon = (sizeClass: string) => (
    <svg
      viewBox="0 0 24 24"
      className={sizeClass}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="18" x2="12" y2="22" />
    </svg>
  );

  if (variant === "inline") {
    return (
      <div className={`relative flex items-center ${className}`}>
        <button
          type="button"
          onClick={handleToggle}
          disabled={status === "thinking" || status === "speaking"}
          className="relative flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all"
          style={{
            borderColor:
              isListening || showManual ? theme.accent : theme.border,
            background: isListening ? `${theme.accent}33` : theme.surface,
            color: theme.accent,
            boxShadow: isListening ? `0 0 20px ${theme.accent}66` : undefined,
          }}
          aria-label={statusLabel}
          title={statusLabel}
        >
          {isListening ? (
            <span
              className="pointer-events-none absolute inset-0 animate-ping rounded-full"
              style={{ background: `${theme.accent}26` }}
            />
          ) : null}
          {micIcon("h-4 w-4")}
        </button>

        {showManual || status !== "idle" ? (
          <div className="fixed inset-x-4 top-[76px] z-[60] flex flex-col items-center gap-2">
            {status !== "idle" ? (
              <div
                className="max-w-[320px] rounded-2xl px-3.5 py-2 text-center text-[10px] backdrop-blur-md"
                style={{
                  border: `1px solid ${theme.border}`,
                  background: theme.surface,
                  color: theme.text,
                }}
              >
                <span
                  className="block text-[8px] uppercase tracking-[0.14em]"
                  style={{ color: theme.accent }}
                >
                  {statusLabel}
                </span>
                {transcript && status === "listening" ? (
                  <span className="mt-1 block">{transcript}</span>
                ) : null}
              </div>
            ) : null}

            {showManual ? (
              <form
                onSubmit={handleManualSubmit}
                className="flex w-full max-w-[340px] items-center gap-2 rounded-full px-3.5 py-2 backdrop-blur-md"
                style={{
                  border: `1px solid ${theme.border}`,
                  background: theme.surface,
                }}
              >
                <input
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="Escribe tu consulta..."
                  className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:opacity-40"
                  style={{ color: theme.text }}
                />
                <button
                  type="submit"
                  className="text-[10px] font-semibold"
                  style={{ color: theme.accent }}
                >
                  Enviar
                </button>
                <button
                  type="button"
                  onClick={() => setShowManual(false)}
                  className="px-1 text-[11px] opacity-60 hover:opacity-100"
                  style={{ color: theme.text }}
                  aria-label="Cerrar consulta"
                >
                  ✕
                </button>
              </form>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-6 ${className}`}
    >
      {showManual ? (
        <form
          onSubmit={handleManualSubmit}
          className="mb-1 flex items-center gap-2 rounded-full px-3 py-2 backdrop-blur-md"
          style={{
            border: `1px solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          <input
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Escribe tu consulta..."
            className="w-44 bg-transparent text-[11px] outline-none placeholder:opacity-40"
            style={{ color: theme.text }}
          />
          <button
            type="submit"
            className="text-[10px] font-semibold"
            style={{ color: theme.accent }}
          >
            Enviar
          </button>
        </form>
      ) : null}

      {transcript && status === "listening" ? (
        <div
          className="max-w-[260px] rounded-2xl px-3 py-2 text-[10px] backdrop-blur-md"
          style={{
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            color: theme.text,
          }}
        >
          {transcript}
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleToggle}
        disabled={status === "thinking" || status === "speaking"}
        className="relative flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all"
        style={{
          borderColor: isListening ? theme.accent : theme.border,
          background: isListening ? `${theme.accent}33` : theme.surface,
          color: theme.accent,
          boxShadow: isListening
            ? `0 0 32px ${theme.accent}8c`
            : `0 0 20px ${theme.accent}40`,
        }}
        aria-label={statusLabel}
        title={statusLabel}
      >
        {status === "idle" ? (
          <span
            className="pointer-events-none absolute inset-0 animate-ping rounded-full"
            style={{ background: `${theme.accent}26` }}
          />
        ) : null}
        {micIcon("h-5 w-5")}
      </button>
      <span
        className="text-[8px] uppercase tracking-[0.14em]"
        style={{ color: theme.muted }}
      >
        {statusLabel}
      </span>
    </div>
  );
}
