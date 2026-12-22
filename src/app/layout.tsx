import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { SITE_META } from "@/lib/site-data";
import { CapacitorBridge } from "@/components/native/CapacitorBridge";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_META.url),
  title: {
    default: `${SITE_META.nome} — ${SITE_META.tagline}`,
    template: `%s | ${SITE_META.nome}`,
  },
  description:
    "Plataforma profissional de arquitetura, planta baixa 2D em metros reais, visualização 3D sincronizada, design de interiores, inteligência artificial e orçamento de materiais.",
  keywords: [
    "arquitetura 3D",
    "planta baixa 2D",
    "design de interiores",
    "software de arquitetura web",
    "modelagem residencial",
    "orçamento de obra",
    "Home Designer 3D",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_META.url,
    siteName: SITE_META.nome,
    title: `${SITE_META.nome} — Arquitetura, Interiores e Visualização 3D`,
    description:
      "Crie plantas baixas com medidas reais em metros, visualize em 3D automaticamente, personalize acabamentos e gere listas de materiais.",
    images: [
      {
        url: "/assets/hero-architecture-twilight.jpg",
        width: 1408,
        height: 768,
        alt: "Residência contemporânea projetada no Home Designer 3D",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_META.nome} — Arquitetura e Design de Interiores 3D`,
    description:
      "Software web profissional de planta baixa 2D, visualização 3D sincronizada, decoração e inteligência artificial.",
    images: ["/assets/hero-architecture-twilight.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#20242B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#20242B] text-[#DDE1E6]">
        <CapacitorBridge />
        {children}
      </body>
    </html>
  );
}
