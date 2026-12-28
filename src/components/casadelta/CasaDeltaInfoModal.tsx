"use client";

import { AlertCircle, Check, X } from "lucide-react";
import { useEffect } from "react";

interface CasaDeltaInfoModalProps {
  open: boolean;
  onClose: () => void;
}

const NOTES = [
  {
    title: "Proyecto conceptual:",
    body: "Casa Delta es un ejercicio de showroom. Las imágenes, plantas y recorridos son material ilustrativo del concepto arquitectónico y no corresponden a un levantamiento en sitio.",
  },
  {
    title: "Medios y plantas:",
    body: "Los renders, panorámicas 360°, plantas y videos son representaciones digitales. Las distribuciones y acabados pueden ajustarse durante el desarrollo del proyecto.",
  },
  {
    title: "Información de contacto:",
    body: "Los datos mostrados tienen fines de demostración y no constituyen una oferta vinculante ni una cotización.",
  },
];

export default function CasaDeltaInfoModal({
  open,
  onClose,
}: CasaDeltaInfoModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      className="cd-animate-fade fixed inset-0 z-[130] flex items-center justify-center bg-[#12100E]/84 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cd-info-title"
      onClick={onClose}
    >
      <div
        className="cd-animate-modal cd-scrollbar relative max-h-[calc(100dvh-2rem)] w-full max-w-[500px] overflow-y-auto rounded-[26px] border border-[#E3A857]/40 bg-[#1E1A17] p-5 text-[#F2ECE3] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.92)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-[#E3A857]" />
              <p className="cd-eyebrow text-[0.55rem] text-[#E3A857]">
                Casa Delta · Aviso importante
              </p>
            </div>
            <h2
              id="cd-info-title"
              className="cd-title mt-2.5 text-[1.9rem] leading-[1.02] sm:text-[2.15rem]"
            >
              Información{" "}
              <span className="text-[#E3A857]">ilustrativa.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F2ECE3]/16 text-[#F2ECE3]/65 transition-colors hover:border-[#E3A857]/55 hover:text-[#E3A857]"
            aria-label="Cerrar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-4 flex flex-col gap-2.5 border-y border-[#E3A857]/22 py-4 text-[0.82rem] leading-[1.65] text-[#F2ECE3]/72">
          {NOTES.map((note) => (
            <li key={note.title} className="flex items-start gap-2.5">
              <AlertCircle className="mt-1 h-3.5 w-3.5 shrink-0 text-[#E3A857]" />
              <span>
                <strong className="font-semibold text-[#F2ECE3]">
                  {note.title}
                </strong>{" "}
                {note.body}
              </span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#F2ECE3] px-5 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#1E1A17] shadow-[0_12px_30px_-10px_rgba(227,168,87,0.45)] transition-colors hover:bg-[#E3A857]"
        >
          <Check className="h-3.5 w-3.5" />
          Entendido, continuar
        </button>
      </div>
    </div>
  );
}
