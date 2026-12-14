"use client";

import { AlertCircle, Check, X } from "lucide-react";
import { useEffect } from "react";

interface MadreceibaDisclaimerModalProps {
  open: boolean;
  onClose: () => void;
}

export const MADRECEIBA_DISCLAIMER_STORAGE_KEY =
  "viw-madreceiba-disclaimer-v1";

export default function MadreceibaDisclaimerModal({
  open,
  onClose,
}: MadreceibaDisclaimerModalProps) {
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
      className="mrd-animate-fade fixed inset-0 z-[130] flex items-center justify-center bg-[#07100c]/82 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mrd-disclaimer-title"
      onClick={onClose}
    >
      <div
        className="mrd-animate-modal mrd-scrollbar relative max-h-[calc(100dvh-2rem)] w-full max-w-[460px] overflow-y-auto rounded-[26px] border border-[#F1E8DD]/16 bg-[#101b17] p-5 text-[#F1E8DD] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.9)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-[#D33E00]" />
              <p className="mrd-mono text-[7px] text-[#F1E8DD]/55">
                Etapa 1 · Aviso importante
              </p>
            </div>
            <h2
              id="mrd-disclaimer-title"
              className="mrd-serif mt-2.5 text-[28px] font-light leading-[0.95] tracking-[-0.045em] sm:text-[32px]"
            >
              Información{" "}
              <span className="italic text-[#F1E8DD]/72">ilustrativa.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F1E8DD]/14 text-[#F1E8DD]/65 transition-colors hover:border-[#F1E8DD]/35 hover:text-[#F1E8DD]"
            aria-label="Cerrar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-5 flex flex-col gap-3 border-y border-[#F1E8DD]/10 py-4 text-[11px] leading-[1.65] text-[#F1E8DD]/74">
          <li className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D33E00]" />
            <span>
              <strong className="font-medium text-[#F1E8DD]">
                Disponibilidad pública:
              </strong>{" "}
              es una réplica de la información pública del sitio web de
              Madreceiba a mediados de dic 2026 y no afecta de ninguna manera al
              master plan original.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D33E00]" />
            <span>
              <strong className="font-medium text-[#F1E8DD]">
                Precios ilustrativos:
              </strong>{" "}
              los montos y planes mostrados en modo asesor son de referencia y
              están sujetos a cambios. En modo cliente se cotizan por WhatsApp.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D33E00]" />
            <span>
              <strong className="font-medium text-[#F1E8DD]">
                Aportaciones ilustrativas de ULTEA:
              </strong>{" "}
              las imágenes de la casa del lote de muestra (C1-79) y las vistas
              360° son aportaciones de ULTEA únicamente en calidad ilustrativa.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D33E00]" />
            <span>
              <strong className="font-medium text-[#F1E8DD]">
                Referencias y validación del proyecto:
              </strong>{" "}
              la fecha de entrega y otros datos no confirmados son únicamente
              una referencia. En caso de aceptar una colaboración, antes se
              valida que toda la información corresponda y se precise con los
              datos reales del proyecto.
            </span>
          </li>
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#F1E8DD] px-5 py-3.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#1b2526] transition-colors hover:bg-white"
        >
          <Check className="h-3.5 w-3.5" />
          Entendido, continuar
        </button>
      </div>
    </div>
  );
}
