import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Fraunces } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { SITE_CONTENT_DEFAULTS } from "@/lib/content";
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
  title: "Dulce Capricho",
  description: "Tortas caseras, frutales y personalizadas para tus celebraciones.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es-AR" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-fondo-base font-sans text-texto-cuerpo antialiased">
        <a
          href="#contenido-principal"
          className="focus-marca fixed top-2 left-2 z-[100] -translate-y-20 rounded-sm bg-chocolate px-4 py-3 text-crema transition-transform focus:translate-y-0"
        >
          Ir al contenido
        </a>
        <Header
          whatsapp={SITE_CONTENT_DEFAULTS["contact.whatsapp"]}
          instagram={SITE_CONTENT_DEFAULTS["contact.instagram"]}
        />
        {children}
      </body>
    </html>
  );
}
