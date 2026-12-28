import type { Metadata } from "next";

import { Contacto } from "@/components/home/Contacto";
import { getDefaultContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contacto | Dulce Capricho",
  description:
    "Consultá por pedidos, envíos y retiro por WhatsApp o Instagram.",
};

export default function ContactoPage() {
  const content = getDefaultContent();

  return (
    <main id="contenido-principal">
      <Contacto
        whatsapp={content["contact.whatsapp"]}
        instagram={content["contact.instagram"]}
        zonaEnvio={content["contact.zona_envio"]}
        texto={content["contacto.texto"]}
        headingLevel="h1"
      />
    </main>
  );
}
