"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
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

const QUESTIONS: Array<{ id: string; label: string; options: string[] }> = [
  {
    id: "modelo",
    label: "¿Ya cuentas con modelo 3D de tu proyecto?",
    options: ["Sí, ya tengo modelo 3D", "No, necesito un modelo 3D"],
  },
  {
    id: "materiales",
    label: "¿Cuentas con renders y panorámicas de tu proyecto?",
    options: ["Sí, ya tengo renders y panorámicas", "No, necesito los materiales"],
  },
  {
    id: "tipo",
    label: "¿De qué va tu proyecto?",
    options: [
      "Casa habitación",
      "Edificio de departamentos",
      "Complejo residencial en preventa",
    ],
  },
];

export default function CasaDeltaContact({
  onOpenLobby,
  onNavigate,
}: CasaDeltaContactProps) {
  const [panel, setPanel] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const touchX = useRef<number | null>(null);
  const touchY = useRef(0);

  const message = [
    `Hola, soy ${name.trim() || "…"}. Quiero un showroom así para mi proyecto.`,
    answers.modelo ? `Modelo 3D: ${answers.modelo}.` : null,
    answers.materiales ? `Materiales: ${answers.materiales}.` : null,
    answers.tipo ? `Proyecto: ${answers.tipo}.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      id="contacto"
      className="relative h-full w-full overflow-hidden text-[#F2ECE3] transition-colors duration-[1300ms] ease-in-out"
      style={{ backgroundColor: panel === 0 ? "#1E1A17" : "#F2ECE3" }}
      aria-label="Contacto de Casa Delta"
      onTouchStart={(event) => {
        touchX.current = event.touches[0]?.clientX ?? null;
        touchY.current = event.touches[0]?.clientY ?? 0;
      }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return;
        const touch = event.changedTouches[0];
        const dx = (touch?.clientX ?? touchX.current) - touchX.current;
        const dy = (touch?.clientY ?? touchY.current) - touchY.current;
        if (Math.abs(dy) > Math.abs(dx)) {
          if (dy < -56 && panel === 0) setPanel(1);
          if (dy > 56 && panel === 1) setPanel(0);
        } else {
          if (dx < -56 && panel === 0) setPanel(1);
          if (dx > 56 && panel === 1) setPanel(0);
        }
        touchX.current = null;
      }}
      onWheel={(event) => {
        if (event.deltaY > 24 && panel === 0) setPanel(1);
        if (event.deltaY < -24 && panel === 1) setPanel(0);
      }}
    >
      <div className="relative h-full w-full">
        {/* Panel 1: dark, what is included */}
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-500"
          style={{
            opacity: panel === 0 ? 1 : 0,
            pointerEvents: panel === 0 ? "auto" : "none",
          }}
        >
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#E3A857]/12 blur-[120px]"
            aria-hidden="true"
          />
          <div className="flex h-full flex-col justify-center px-5 pb-24 pt-24 sm:px-8 lg:pl-32 lg:pr-16 lg:pt-28 lg:pb-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <div
                className="max-w-[760px] transition-all duration-[900ms] ease-[cubic-bezier(0.55,0,0.85,0.36)]"
                style={{
                  opacity: panel === 0 ? 1 : 0,
                  transform:
                    panel === 0 ? "translateX(0)" : "translateX(-38vw)",
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="h-px w-7 bg-[#E3A857]" />
                  <p className="cd-eyebrow text-[#E3A857]">06 · Contacto</p>
                </div>
                <h1 className="cd-title mt-4 text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[0.95]">
                  ¿Quieres esto para
                  <br />
                  <span className="text-[#E3A857]">tus casas?</span>
                </h1>
                <p className="mt-4 max-w-[540px] text-[0.95rem] leading-[1.7] text-[#F2ECE3]/70">
                  Casa Delta es un concepto de showroom de ULTEA. Si construyes
                  o vendes casas, así las recorre tu cliente antes de
                  visitarlas.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPanel(1)}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#F2ECE3] px-6 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#1E1A17] transition-colors hover:bg-[#E3A857]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Quiero un showroom así
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                  <a
                    href={mailtoLink()}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[#F2ECE3]/24 px-6 py-3.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3]/82 transition-colors hover:border-[#E3A857] hover:text-[#E3A857]"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    Escribir por correo
                  </a>
                </div>
                <p className="mt-4 text-[0.7rem] leading-relaxed text-[#F2ECE3]/42">
                  {CASADELTA_PROJECT.name} es un proyecto conceptual de
                  showroom. Imágenes, plantas y recorridos son material
                  ilustrativo.
                </p>
              </div>

              <div
                className="hidden rounded-[28px] border border-[#E3A857]/28 bg-[#24201C]/86 p-6 shadow-[0_32px_90px_-36px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all delay-150 duration-[900ms] ease-[cubic-bezier(0.55,0,0.85,0.36)] lg:block"
                style={{
                  opacity: panel === 0 ? 1 : 0,
                  transform:
                    panel === 0 ? "translateX(0)" : "translateX(-30vw)",
                }}
              >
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
                          <Icon className="h-4 w-4 shrink-0 text-[#E3A857]" aria-hidden="true" />
                          <span className="min-w-0 flex-1">{item.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#F2ECE3]/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E3A857]" aria-hidden="true" />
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
            <p className="cd-mono mt-8 text-[0.58rem] uppercase tracking-[0.16em] text-[#F2ECE3]/45">
              Desliza para continuar ↓
            </p>
          </div>
        </div>

        {/* Panel 2: light, Consigue el sí + form */}
        <div
          className="absolute inset-0 overflow-hidden text-[#1E1A17] transition-opacity duration-500"
          style={{
            opacity: panel === 1 ? 1 : 0,
            pointerEvents: panel === 1 ? "auto" : "none",
          }}
        >
          <div className="flex h-full flex-col justify-start overflow-y-auto px-5 pb-28 pt-24 sm:px-8 lg:justify-center lg:pl-32 lg:pr-16 lg:pt-28 lg:pb-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div
                className="transition-all delay-[450ms] duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  opacity: panel === 1 ? 1 : 0,
                  transform:
                    panel === 1 ? "translateX(0)" : "translateX(32vw)",
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="h-px w-7 bg-[#B97F2E]" />
                  <p className="cd-eyebrow text-[#686158]">06 · Contacto</p>
                </div>
                <h2 className="cd-title mt-4 text-[clamp(2.6rem,5.6vw,4.8rem)] leading-[0.95]">
                  Consigue <span className="text-[#B97F2E]">el sí.</span>
                </h2>
                <p className="mt-5 max-w-[480px] text-[1rem] leading-[1.75] text-[#686158]">
                  Tus clientes deciden más rápido cuando logran imaginarse
                  dentro. Esta experiencia inmersiva los pone ahí antes de la
                  visita, y nosotros nos alineamos con tu proyecto para
                  construirla a tu medida.
                </p>
                <button
                  type="button"
                  onClick={() => setPanel(0)}
                  className="cd-mono mt-6 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#B97F2E] transition-colors hover:text-[#1E1A17]"
                >
                  ← Volver
                </button>
              </div>

              <div
                className="rounded-[28px] border border-[#1E1A17]/10 bg-[#FBF8F3] p-6 shadow-[0_32px_90px_-40px_rgba(30,26,23,0.45)] transition-all delay-[600ms] duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-7"
                style={{
                  opacity: panel === 1 ? 1 : 0,
                  transform:
                    panel === 1
                      ? "translateX(0) scale(1)"
                      : "translateX(26vw) scale(0.985)",
                }}
              >
                <h3 className="cd-title text-[1.6rem] leading-none">
                  Conozcamos tu proyecto
                </h3>
                {QUESTIONS.map((question) => (
                  <div key={question.id} className="mt-5">
                    <p className="text-[0.86rem] font-semibold">{question.label}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {question.options.map((option) => {
                        const active = answers[question.id] === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [question.id]: option }))
                            }
                            className={`rounded-full border px-3.5 py-2 text-[0.76rem] font-semibold transition-all ${
                              active
                                ? "border-[#B97F2E] bg-[#E3A857]/30 shadow-[0_0_14px_rgba(227,168,87,0.45)]"
                                : "border-[#1E1A17]/14 bg-white/60 hover:border-[#E3A857]"
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <label className="mt-5 block">
                  <span className="text-[0.86rem] font-semibold">Tu nombre</span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="¿Cómo te llamas?"
                    className="mt-2 w-full rounded-full border border-[#1E1A17]/14 bg-white/70 px-4 py-3 text-[0.9rem] outline-none transition-colors placeholder:text-[#686158]/60 focus:border-[#B97F2E]"
                  />
                </label>
                <a
                  href={whatsappLink(message)}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1E1A17] px-6 py-4 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#F2ECE3] transition-colors hover:bg-[#B97F2E]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Enviar por WhatsApp
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
                <p className="mt-3 text-center text-[0.68rem] text-[#686158]">
                  Llega directo a nuestro WhatsApp, ya redactado.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
