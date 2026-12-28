import { MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  buildWhatsAppUrl,
  construirMensajePedidoPersonalizado,
} from "@/lib/whatsapp";

interface PersonalizadasProps {
  whatsapp: string;
  headingLevel?: "h1" | "h2";
}

export function Personalizadas({
  whatsapp,
  headingLevel = "h2",
}: PersonalizadasProps) {
  const Heading = headingLevel;
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajePedidoPersonalizado(),
  );

  return (
    <section
      aria-labelledby="personalizadas-titulo"
      className="bg-fondo-banda py-12 md:py-16"
    >
      <div className="contenedor grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-7">
          <Heading
            id="personalizadas-titulo"
            className={
              headingLevel === "h1"
                ? "text-h1 text-texto-titulos"
                : "text-h2 text-texto-titulos"
            }
          >
            Tortas personalizadas
          </Heading>
          <p className="mt-4 text-lead text-tinta">
            Para cumpleaños, celebraciones y eventos.
          </p>
          <p className="mt-4 max-w-[34rem] text-body text-tinta">
            Elegí sabores y tamaños y armamos tu torta a medida. Hacé tu pedido
            con al menos 1 semana de anticipación.
          </p>
          <Button asChild size="lg" className="mt-7 w-full sm:w-auto">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden="true" />
              Pedir mi torta personalizada
            </a>
          </Button>
        </div>

        <div className="lg:col-span-5">
          <div className="relative rounded-lg bg-superficie-base p-6 sm:p-8">
            <div className="pointer-events-none absolute -inset-2 rounded-lg border border-dashed border-borde-control" />
            <div className="relative divide-y divide-borde-sutil">
              <dl className="py-5 first:pt-0">
                <dt className="text-label text-texto-secundario">
                  Qué se puede personalizar
                </dt>
                <dd className="mt-1 text-h4 text-chocolate">
                  Sabores y tamaños
                </dd>
              </dl>
              <dl className="py-5">
                <dt className="text-label text-texto-secundario">
                  Anticipación mínima
                </dt>
                <dd className="mt-1 text-h4 text-chocolate">1 semana</dd>
              </dl>
              <dl className="py-5 last:pb-0">
                <dt className="text-label text-texto-secundario">
                  Cómo seguir
                </dt>
                <dd className="mt-3">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Escribinos por WhatsApp
                    </a>
                  </Button>
                </dd>
              </dl>
            </div>
          </div>
          <p className="mt-5 text-caption text-tinta">
            La disponibilidad de cada fecha se confirma por WhatsApp.
          </p>
        </div>
      </div>
    </section>
  );
}
