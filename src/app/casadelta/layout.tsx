import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Manrope,
} from "next/font/google";
import { CasaDeltaAudioProvider } from "@/context/CasaDeltaAudioContext";
import "./casadelta.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://viw-showroom.vercel.app"),
  title: {
    default: "Casa Delta — Recorre la casa antes de que exista",
    template: "%s — Casa Delta",
  },
  description:
    "Showroom interactivo de una casa de dos niveles: recorrido 360° caminable, galería, plantas y vista aérea. Así se presenta una casa hoy, por ULTEA.",
  applicationName: "Casa Delta — Showroom interactivo",
  keywords: [
    "Casa Delta",
    "residencia de autor",
    "showroom interactivo",
    "recorrido virtual 360",
    "plantas de casa",
    "renders arquitectónicos",
    "ULTEA",
  ],
  openGraph: {
    title: "Casa Delta — Recorre la casa antes de que exista",
    description:
      "Recorre Casa Delta en 360°: fachada, vestíbulo, cocina, jardín y recámara, con plantas y vista aérea.",
    siteName: "Casa Delta",
    type: "website",
    locale: "es_MX",
    images: [
      {
        url: "/casadelta/renders/fachada-dia.webp",
        width: 2560,
        height: 1440,
        alt: "Fachada de Casa Delta de día",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Casa Delta — Recorre la casa antes de que exista",
    description:
      "Showroom interactivo de Casa Delta: recorrido 360° caminable, plantas y vista aérea, por ULTEA.",
    images: ["/casadelta/renders/fachada-dia.webp"],
  },
  icons: {
    icon: "/casadelta/icon.svg",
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
  themeColor: "#1E1A17",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function CasaDeltaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`casadelta-theme ${cormorant.variable} ${manrope.variable} ${plexMono.variable}`}
    >
      <CasaDeltaAudioProvider>
        {children}
        <div id="casadelta-portal-root" />
      </CasaDeltaAudioProvider>
    </div>
  );
}
