import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "viw — Recorre el proyecto antes de que exista",
  description: "Showrooms interactivos para desarrollos en preventa. Disponibilidad en tiempo real, recorrido 360 y cotizador, en un solo enlace.",
  openGraph: {
    title: "viw — Recorre el proyecto antes de que exista",
    description: "Showrooms interactivos para preventa. Ejemplos en vivo: Miravel y Casa Delta.",
    images: ["https://viw.ultea.space/miravel/covers/08-casa-de-las-virtudes.webp"],
  },
};
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
