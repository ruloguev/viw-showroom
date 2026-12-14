import type { Metadata, Viewport } from "next";
import { Fraunces, Space_Mono } from "next/font/google";
import MadreceibaSeal from "@/components/madreceiba/MadreceibaSeal";
import { MadreceibaAudioProvider } from "@/context/MadreceibaAudioContext";
import { MadreceibaInventoryProvider } from "@/context/MadreceibaInventoryContext";
import "./madreceiba.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Madreceiba · Etapa 1 | Terrenos residenciales premium en Mérida",
    template: "%s · Madreceiba",
  },
  description:
    "Explora la Etapa 1 de Madreceiba: 280 lotes residenciales en San Ignacio, al norte de Mérida. Masterplan interactivo, disponibilidad en vivo, casa concepto y recorridos 360°.",
  applicationName: "Madreceiba · Showroom Etapa 1",
  authors: [{ name: "Ekasa" }],
  keywords: [
    "Madreceiba",
    "terrenos en Mérida",
    "lotes residenciales",
    "San Ignacio",
    "Yucatán",
    "bienes raíces",
    "masterplan",
    "casa club",
    "Ekasa",
  ],
  openGraph: {
    title: "Madreceiba · Etapa 1",
    description:
      "280 lotes entre naturaleza, casa club y más de 18 amenidades. A 12 minutos de Mérida y del Puerto de Progreso.",
    siteName: "Madreceiba",
    type: "website",
    locale: "es_MX",
    images: [
      {
        url: "/madreceiba/og.jpg",
        width: 1200,
        height: 630,
        alt: "Madreceiba, terrenos residenciales premium en Mérida",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Madreceiba · Etapa 1",
    description:
      "Terrenos residenciales premium en San Ignacio, Mérida. Masterplan interactivo y disponibilidad en vivo.",
    images: ["/madreceiba/og.jpg"],
  },
  icons: {
    icon: "/madreceiba/icon.svg",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#101B17",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function MadreceibaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`mrd-root ${fraunces.variable} ${spaceMono.variable}`}>
      <MadreceibaAudioProvider>
        <MadreceibaInventoryProvider>{children}</MadreceibaInventoryProvider>
      </MadreceibaAudioProvider>

      {/* Desktop seal · bottom-right corner */}
      <div className="pointer-events-none fixed bottom-2.5 right-3 z-[55] hidden lg:block">
        <div className="rounded-full border border-[#F1E8DD]/14 bg-[#101b17]/52 px-3 py-1.5 backdrop-blur-md">
          <MadreceibaSeal />
        </div>
      </div>
    </div>
  );
}
