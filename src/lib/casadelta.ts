import { CASADELTA_PROJECT } from "@/data/casadelta";

export function whatsappLink(message?: string) {
  const text =
    message ??
    `Hola, me interesa recibir más información sobre ${CASADELTA_PROJECT.name}.`;
  return `https://wa.me/${CASADELTA_PROJECT.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function mailtoLink(subject?: string) {
  const title =
    subject ?? `${CASADELTA_PROJECT.name} · Solicitud de información`;
  return `mailto:${CASADELTA_PROJECT.email}?subject=${encodeURIComponent(title)}`;
}
