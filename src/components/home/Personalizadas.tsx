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
      className="border-y border-borde-sutil bg-fondo-banda/70 py-16 md:py-24 lg:py-28"
    >
      <div className="contenedor grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
        <div className="lg:col-span-5">
          <span className="inline-flex rounded-full bg-rosa-pastel px-3.5 py-1.5 font-heading text-sm italic text-chocolate">
            A medida para tu celebración
          </span>
          <Heading
            id="personalizadas-titulo"
            className={
              headingLevel === "h1"
                ? "mt-5 max-w-[12ch] text-h1 text-texto-titulos"
                : "mt-5 max-w-[12ch] text-h2 text-texto-titulos"
            }
          >
            Tortas personalizadas
          </Heading>
          <p className="mt-5 max-w-[32rem] text-lead text-tinta">
            Para cumpleaños, celebraciones y eventos.
          </p>
          <p className="mt-4 max-w-[34rem] text-body text-tinta">
            Elegí sabores y tamaños y armamos tu torta a medida. Hacé tu pedido
            con al menos 1 semana de anticipación.
          </p>
          <Button asChild size="lg" className="mt-8 w-full sm:w-auto">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Pedir mi torta personalizada
            </a>
          </Button>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[22px] border border-borde-sutil bg-blanco p-6 sm:p-8">
            <p className="text-caption uppercase tracking-[0.12em] text-texto-secundario">Cómo coordinarla</p>
            <ol className="mt-5 space-y-6">
              {[
                ["01", "Contanos tu idea", "Tipo de celebración, tamaño aproximado y fecha deseada."],
                ["02", "Elegimos juntos", "Sabores, tamaños y detalles se coordinan por WhatsApp."],
                ["03", "Confirmamos", "Disponibilidad y pedido se confirman antes de prepararla."],
              ].map(([number, title, copy]) => (
                <li key={number} className="flex gap-4 border-b border-borde-sutil pb-6 last:border-0 last:pb-0">
                  <span className="font-heading text-xl italic text-chocolate/45">{number}</span>
                  <div>
                    <h3 className="text-h4">{title}</h3>
                    <p className="mt-1 text-body-sm text-texto-cuerpo">{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
            <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-borde-sutil pt-5">
              <div><dt className="text-caption text-texto-secundario">Sabores</dt><dd className="mt-1 text-body-sm font-semibold">A elegir</dd></div>
              <div><dt className="text-caption text-texto-secundario">Tamaños</dt><dd className="mt-1 text-body-sm font-semibold">A medida</dd></div>
              <div><dt className="text-caption text-texto-secundario">Anticipación</dt><dd className="mt-1 text-body-sm font-semibold">1 semana</dd></div>
              <div><dt className="text-caption text-texto-secundario">WhatsApp</dt><dd className="mt-1 text-body-sm font-semibold">Consulta directa</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
