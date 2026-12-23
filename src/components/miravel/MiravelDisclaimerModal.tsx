"use client";

import { AlertCircle, Check, X } from "lucide-react";
import { useEffect } from "react";

interface MiravelDisclaimerModalProps {
  open: boolean;
  /** Fires when user confirms/enters. */
  onClose: () => void;
}

export const MIRAVEL_DISCLAIMER_STORAGE_KEY = "viw-miravel-disclaimer-v1";

const NOTES = [
  {
    title: "Proyecto conceptual:",
    body: "Miravel es un ejercicio de showroom. La ubicación es ficticia, inspirada en una experiencia residencial temática, imaginada, diseñada, modelada y creada por ULTEA en los bosques de la falda del volcán; no corresponde a un desarrollo real ni a un predio en venta.",
  },
  {
    title: "Superficies y plano:",
    body: "Las áreas de los 45 lotes provienen del cuadro del plano conceptual y están sujetas a verificación topográfica. El masterplan es ilustrativo.",
  },
  {
    title: "Precios y disponibilidad:",
    body: "Los precios, multiplicadores, estatus y el modelo financiero son estimaciones de demostración en pesos mexicanos. No constituyen una oferta vinculante ni una cotización.",
  },
  {
    title: "Recorrido virtual y medios:",
    body: "Las panorámicas, cortos y galería de amenidades son material ilustrativo del concepto Miravel. El inventario puede ajustarse desde el panel de inventario durante la sesión.",
  },
];

export default function MiravelDisclaimerModal({
  open,
  onClose,
}: MiravelDisclaimerModalProps) {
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
      className="mv-animate-fade fixed inset-0 z-[130] flex items-center justify-center bg-[#12050A]/86 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mv-disclaimer-title"
      onClick={onClose}
    >
      <div
        className="mv-animate-modal mv-scrollbar relative max-h-[calc(100dvh-2rem)] w-full max-w-[500px] overflow-y-auto rounded-[26px] border border-[#B5893F]/45 bg-[#2B0D15] p-5 text-[#F4EEDF] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.92)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-[#D9B777]" />
              <p className="mv-eyebrow text-[0.52rem] text-[#D9B777]/80">
                Miravel · Aviso importante
              </p>
            </div>
            <h2
              id="mv-disclaimer-title"
              className="mv-title mt-2.5 text-[1.75rem] leading-[1.05] sm:text-[2rem]"
            >
              Información{" "}
              <span className="text-[#D9B777]">ilustrativa.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4EEDF]/16 text-[#F4EEDF]/65 transition-colors hover:border-[#D9B777]/55 hover:text-[#D9B777]"
            aria-label="Cerrar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-4 flex flex-col gap-2.5 border-y border-[#B5893F]/24 py-4 text-[0.81rem] leading-[1.6] text-[#F4EEDF]/74">
          {NOTES.map((note) => (
            <li key={note.title} className="flex items-start gap-2.5">
              <AlertCircle className="mt-1 h-3.5 w-3.5 shrink-0 text-[#D9B777]" />
              <span>
                <strong className="font-bold text-[#F4EEDF]">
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
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#F4EEDF] px-5 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#3F101B] shadow-[0_12px_30px_-10px_rgba(217,183,119,0.45)] transition-all hover:bg-[#D9B777]"
        >
          <Check className="h-3.5 w-3.5" />
          Entendido, continuar
        </button>
      </div>
    </div>
  );
}
