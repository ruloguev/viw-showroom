import type { Metadata, Viewport } from "next";
import {
  Alegreya_Sans,
  Cinzel_Decorative,
  Marcellus_SC,
} from "next/font/google";
import { MiravelAudioProvider } from "@/context/MiravelAudioContext";
import { MiravelInventoryProvider } from "@/context/MiravelInventoryContext";
import "./miravel.css";

const marcellusSc = Marcellus_SC({
  variable: "--font-marcellus-sc",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const cinzelDecorative = Cinzel_Decorative({
  variable: "--font-cinzel-decorative",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const alegreyaSans = Alegreya_Sans({
  variable: "--font-alegreya-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://viw-showroom.vercel.app"),
  title: {
    default: "Miravel — Un lugar para crear tus propias historias",
    template: "%s — Miravel",
  },
  description:
    "Miravel es una experiencia residencial temática en los bosques de la falda del volcán: 45 lotes entre lago y arquitectura con alma. Recorrido virtual 360°, diez rincones narrativos y masterplan interactivo.",
  applicationName: "Miravel — Showroom y recorrido virtual",
  keywords: [
    "Miravel",
    "experiencia residencial temática",
    "falda del volcán",
    "lotes residenciales",
    "Popocatépetl",
    "masterplan interactivo",
    "recorrido virtual",
    "bienes raíces",
  ],
  openGraph: {
    title: "Miravel — Un lugar para crear tus propias historias",
    description:
      "45 lotes, un lago y diez rincones para crear tus propias historias en los bosques de la falda del volcán.",
    siteName: "Miravel",
    type: "website",
    locale: "es_MX",
    images: [
      {
        url: "/miravel/covers/01-arcos-del-asombro.webp",
        width: 1920,
        height: 1080,
        alt: "Los Arcos del Asombro, acceso a Miravel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Miravel — Un lugar para crear tus propias historias",
    description:
      "Experiencia residencial temática en los bosques de la falda del volcán, entre lago y virtudes. Recorrido virtual y masterplan interactivo.",
    images: ["/miravel/covers/01-arcos-del-asombro.webp"],
  },
  icons: {
    icon: "/miravel/icon.svg",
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
  themeColor: "#3F101B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function MiravelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`miravel-theme ${marcellusSc.variable} ${cinzelDecorative.variable} ${alegreyaSans.variable}`}
    >
      <MiravelInventoryProvider>
        <MiravelAudioProvider>{children}</MiravelAudioProvider>
      </MiravelInventoryProvider>
    </div>
  );
}
