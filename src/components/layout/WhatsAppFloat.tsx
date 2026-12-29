import { MessageCircle } from "lucide-react";

import {
  buildWhatsAppUrl,
  construirMensajeConsultaGeneral,
} from "@/lib/whatsapp";

interface WhatsAppFloatProps {
  whatsapp: string;
}

export function WhatsAppFloat({ whatsapp }: WhatsAppFloatProps) {
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajeConsultaGeneral(),
  );

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp, abre una pestaña nueva"
      className="wa-float focus-marca fixed right-4 bottom-4 z-30 flex size-12 items-center justify-center rounded-full bg-chocolate text-crema transition-transform hover:-translate-y-0.5 md:right-6 md:bottom-6 md:size-14"
    >
      <MessageCircle aria-hidden="true" className="size-5 md:size-6" />
    </a>
  );
}
