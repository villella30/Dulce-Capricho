import type { Metadata } from "next";

import { Nosotros } from "@/components/home/Nosotros";
import { getDefaultContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Conocé Dulce Capricho, un emprendimiento de tortas caseras y pastelería.",
  alternates: {
    canonical: "/nosotros",
  },
};

export default function NosotrosPage() {
  const content = getDefaultContent();

  return (
    <main id="contenido-principal">
      <Nosotros
        title={content["nosotros.title"]}
        body={content["nosotros.body"]}
        headingLevel="h1"
      />
    </main>
  );
}
