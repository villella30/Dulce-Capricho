import type { Metadata } from "next";

import { Personalizadas } from "@/components/home/Personalizadas";
import { getDefaultContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Tortas personalizadas",
  description:
    "Consultá por tortas personalizadas con sabores y tamaños a medida.",
  alternates: {
    canonical: "/personalizadas",
  },
};

export default function PersonalizadasPage() {
  const content = getDefaultContent();

  return (
    <main id="contenido-principal">
      <Personalizadas
        whatsapp={content["contact.whatsapp"]}
        headingLevel="h1"
      />
    </main>
  );
}
