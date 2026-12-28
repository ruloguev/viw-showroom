"use client";

import {
  ArrowUpRight,
  Building2,
  Images,
  Mail,
  MessageCircle,
  Moon,
  Orbit,
  Sun,
} from "lucide-react";
import CasaDeltaLogo from "@/components/casadelta/CasaDeltaLogo";
import { CASADELTA_PROJECT } from "@/data/casadelta";
import { mailtoLink, whatsappLink } from "@/lib/casadelta";
import type { CasaDeltaView } from "@/types/casadelta.types";

interface CasaDeltaContactProps {
  onOpenLobby: () => void;
  onNavigate: (view: CasaDeltaView) => void;
}

const EXPERIENCE_LINKS: Array<{
  view: CasaDeltaView;
  label: string;
  icon: typeof Orbit;
}> = [
  { view: "recorrido", label: "Recorrido 360° · 5 espacios", icon: Orbit },
  { view: "galeria", label: "Galería de renders y cine", icon: Images },
  { view: "planos", label: "Plantas · Baja y alta", icon: Building2 },
  { view: "aereo", label: "Vista aérea del terreno", icon: ArrowUpRight },
];

export default function CasaDeltaContact({
  onOpenLobby,
  onNavigate,
}: CasaDeltaContactProps) {
  return (
    <section
      id="contacto"
      className="cd-view relative overflow-hidden bg-[#1E1A17] text-[#F2ECE3]"
      aria-label="Contacto de Casa Delta"
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#E3A857]/12 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/3 h-[380px] w-[380px] rounded-full bg-[#4E382C]/45 blur-[110px]"
        aria-hidden="true"
      />

      <div className="cd-view-inner relative z-10">
        <div className="grid grid-cols-1 gap-10 border-b border-[#E3A857]/22 pb-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
          <div className="max-w-[760px]">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#E3A857]" />
              <p className="cd-eyebrow text-[#E3A857]">05 · Contacto</p>
            </div>
            <h1 className="cd-title mt-4 text-[clamp(2.7rem,5.8vw,5.1rem)] leading-[0.95] text-[#F2ECE3]">
              ¿Quieres esto para
              <br />
              <span className="text-[#E3A857]">tus casas?</span>
            </h1>
            <p className="mt-5 max-w-[540px] text-[0.98rem] leading-[1.75] text-[#F2ECE3]/70">
              Casa Delta es un concepto de showroom de ULTEA. Si construyes o
              vendes casas, así las recorre tu cliente antes de visitarlas.
              Escríbenos y lo armamos para tu proyecto.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#F2ECE3] px-6 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#1E1A17] transition-colors hover:bg-[#E3A857]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Quiero un showroom así
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href={mailtoLink()}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#F2ECE3]/24 px-6 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3]/82 transition-colors hover:border-[#E3A857] hover:text-[#E3A857]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Escribir por correo
              </a>
            </div>

            <p className="mt-5 text-[0.7rem] leading-relaxed text-[#F2ECE3]/42">
              {CASADELTA_PROJECT.name} es un proyecto conceptual de showroom.
              Imágenes, plantas y recorridos son material ilustrativo.
            </p>
          </div>

          <div className="rounded-[28px] border border-[#E3A857]/28 bg-[#24201C]/86 p-5 shadow-[0_32px_90px_-36px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-7">
            <CasaDeltaLogo variant="lino" height={30} onClick={onOpenLobby} />

            <div className="mt-5 flex items-center gap-2 border-t border-[#E3A857]/20 pt-5">
              <Sun className="h-3.5 w-3.5 text-[#E3A857]" aria-hidden="true" />
              <span className="cd-mono text-[0.56rem] uppercase tracking-[0.16em] text-[#F2ECE3]/58">
                Fachada día y noche
              </span>
              <Moon className="ml-auto h-3.5 w-3.5 text-[#E3A857]" aria-hidden="true" />
            </div>

            <ul className="mt-4 flex flex-col gap-1.5">
              {EXPERIENCE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.view}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.view)}
                      className="group flex w-full items-center gap-3 rounded-[14px] border border-transparent px-3 py-2.5 text-left text-[0.82rem] text-[#F2ECE3]/76 transition-colors hover:border-[#E3A857]/30 hover:bg-[#E3A857]/8 hover:text-[#F2ECE3]"
                    >
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#E3A857]"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">{item.label}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[#F2ECE3]/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E3A857]"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3A857]/20 pt-4">
              <button
                type="button"
                onClick={onOpenLobby}
                className="inline-flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#E3A857] transition-colors hover:text-[#F2ECE3]"
              >
                Volver al inicio
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="cd-mono text-[0.54rem] uppercase tracking-[0.14em] text-[#F2ECE3]/38">
                {CASADELTA_PROJECT.whatsappDisplay}
              </span>
            </div>
          </div>
        </div>

        <footer className="flex flex-col gap-3 pt-7 text-[0.68rem] text-[#F2ECE3]/42 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © Casa Delta · Showroom interactivo. Concepto y tecnología por{" "}
            <a
              href={CASADELTA_PROJECT.developerUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#F2ECE3]/66 underline decoration-[#E3A857]/40 underline-offset-4 transition-colors hover:text-[#E3A857]"
            >
              viw by ULTEA
            </a>
            .
          </p>
          <button
            type="button"
            onClick={onOpenLobby}
            className="self-start text-left text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3]/52 transition-colors hover:text-[#E3A857] sm:self-auto"
          >
            Inicio
          </button>
        </footer>
      </div>
    </section>
  );
}
