import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Fraunces } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { CarritoProvider } from "@/components/pedido/CarritoProvider";
import { SITE_CONTENT_DEFAULTS } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Dulce Capricho",
    template: "%s | Dulce Capricho",
  },
  description: "Tortas caseras, frutales y personalizadas para tus celebraciones.",
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Dulce Capricho",
    title: "Dulce Capricho",
    description: "Tortas caseras, frutales y personalizadas para tus celebraciones.",
  },
  twitter: {
    card: "summary",
    title: "Dulce Capricho",
    description: "Tortas caseras, frutales y personalizadas para tus celebraciones.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const content = SITE_CONTENT_DEFAULTS;

  return (
    <html lang="es-AR" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="flex min-h-screen flex-col bg-fondo-base font-sans text-texto-cuerpo antialiased">
        <CarritoProvider>
          <a
            href="#contenido-principal"
            className="focus-marca fixed top-2 left-2 z-[100] -translate-y-20 rounded-sm bg-chocolate px-4 py-3 text-crema transition-transform focus:translate-y-0"
          >
            Ir al contenido
          </a>
          <Header
            whatsapp={content["contact.whatsapp"]}
            instagram={content["contact.instagram"]}
          />
          <div className="flex-1">{children}</div>
          <WhatsAppFloat whatsapp={content["contact.whatsapp"]} />
          <Footer
            whatsapp={content["contact.whatsapp"]}
            instagram={content["contact.instagram"]}
            zonaEnvio={content["contact.zona_envio"]}
            texto={content["footer.texto"]}
          />
        </CarritoProvider>
      </body>
    </html>
  );
}
