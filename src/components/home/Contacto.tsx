import { Camera, MessageCircle, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { esPlaceholderPendiente } from "@/lib/content";
import {
  buildWhatsAppUrl,
  construirMensajeConsultaGeneral,
} from "@/lib/whatsapp";

interface ContactoProps {
  whatsapp: string;
  instagram: string;
  zonaEnvio: string;
  texto: string;
  headingLevel?: "h1" | "h2";
}

export function Contacto({
  whatsapp,
  instagram,
  zonaEnvio,
  texto,
  headingLevel = "h2",
}: ContactoProps) {
  const Heading = headingLevel;
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajeConsultaGeneral(),
  );
  const instagramUrl = `https://instagram.com/${instagram.replace(/^@/, "")}`;
  const textoPendiente = esPlaceholderPendiente(texto);

  return (
    <section
      aria-labelledby="contacto-titulo"
      className="bg-superficie-base py-12 md:py-16"
    >
      <div className="contenedor">
        <header className="max-w-2xl">
          <Heading
            id="contacto-titulo"
            className={
              headingLevel === "h1"
                ? "text-h1 text-texto-titulos"
                : "text-h2 text-texto-titulos"
            }
          >
            Contacto
          </Heading>
          {textoPendiente && (
            <span className="mt-4 inline-flex rounded-sm bg-rosa-pastel px-3 py-1.5 text-caption text-tinta">
              Pendiente de confirmar
            </span>
          )}
          <p className="mt-4 max-w-[42rem] text-lead text-texto-cuerpo">
            {textoPendiente
              ? "Escribinos y te respondemos por WhatsApp."
              : texto}
          </p>
        </header>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Escribir por WhatsApp al ${whatsapp}, abre una pestaña nueva`}
            className="focus-marca flex min-h-[220px] flex-col rounded-lg border border-borde-sutil bg-superficie-base p-6 transition-[background-color,border-color] hover:border-borde-control hover:bg-fondo-base"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-rosa-pastel">
              <MessageCircle
                aria-hidden="true"
                className="size-5 text-chocolate"
              />
            </span>
            <h3 className="mt-5 text-h4">WhatsApp</h3>
            <p className="mt-2 text-body text-tinta">{whatsapp}</p>
            <span className="mt-auto pt-5 text-label text-chocolate underline underline-offset-4">
              Escribinos
            </span>
          </a>

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ver ${instagram} en Instagram, abre una pestaña nueva`}
            className="focus-marca flex min-h-[220px] flex-col rounded-lg border border-borde-sutil bg-superficie-base p-6 transition-[background-color,border-color] hover:border-borde-control hover:bg-fondo-base"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-rosa-pastel">
              <Camera
                aria-hidden="true"
                className="size-5 text-chocolate"
              />
            </span>
            <h3 className="mt-5 text-h4">Instagram</h3>
            <p className="mt-2 break-words text-body text-tinta">
              {instagram}
            </p>
            <span className="mt-auto pt-5 text-label text-chocolate underline underline-offset-4">
              Ver perfil
            </span>
          </a>

          <article className="flex min-h-[220px] flex-col rounded-lg border border-borde-sutil bg-superficie-base p-6 md:col-span-2 lg:col-span-1">
            <span className="flex size-11 items-center justify-center rounded-full bg-rosa-pastel">
              <Package
                aria-hidden="true"
                className="size-5 text-chocolate"
              />
            </span>
            <h3 className="mt-5 text-h4">Envíos y retiro</h3>
            <p className="mt-2 text-body text-tinta">
              Envíos en {zonaEnvio}.
            </p>
            <p className="mt-1 text-body text-tinta">
              También podés retirar tu pedido.
            </p>
            <p className="mt-3 text-body-sm text-texto-secundario">
              Coordinamos el retiro por WhatsApp.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-auto w-full">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Consultar entrega
              </a>
            </Button>
          </article>
        </div>
      </div>
    </section>
  );
}
