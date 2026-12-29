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
      className="border-t border-borde-sutil bg-superficie-base py-16 md:py-24 lg:py-28"
    >
      <div className="contenedor">
        <header className="mx-auto max-w-2xl text-center">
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
            <span className="mt-5 block text-caption text-placeholder-texto">
              Pendiente de confirmar
            </span>
          )}
          <p
            className={
              textoPendiente
                ? "mt-3 max-w-[42rem] text-lead text-texto-cuerpo"
                : "mt-5 max-w-[42rem] text-lead text-texto-cuerpo"
            }
          >
            {textoPendiente
              ? "Escribinos y te respondemos por WhatsApp."
              : texto}
          </p>
        </header>

        <div className="mt-10 grid gap-5 md:grid-cols-3 lg:mt-12">
          <article className="rounded-[20px] border border-borde-sutil bg-crema p-7 text-center">
            <h3 className="text-h4 text-texto-titulos">WhatsApp</h3>
            <p className="mt-3 break-words text-body text-tinta">{whatsapp}</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Escribir por WhatsApp al ${whatsapp}, abre una pestaña nueva`}
              className="focus-marca mt-5 inline-block text-label text-chocolate underline underline-offset-4"
            >
              Escribinos
            </a>
          </article>

          <article className="rounded-[20px] border border-borde-sutil bg-crema p-7 text-center">
            <h3 className="text-h4 text-texto-titulos">Instagram</h3>
            <p className="mt-3 break-words text-body text-tinta">
              {instagram}
            </p>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ver ${instagram} en Instagram, abre una pestaña nueva`}
              className="focus-marca mt-5 inline-block text-label text-chocolate underline underline-offset-4"
            >
              Ver perfil
            </a>
          </article>

          <article className="rounded-[20px] border border-borde-sutil bg-crema p-7 text-center">
            <h3 className="text-h4 text-texto-titulos">Envíos y retiro</h3>
            <dl className="mt-3 grid gap-3 text-body text-tinta">
              <div>
                <dt className="text-caption text-texto-secundario">Zona</dt>
                <dd>{zonaEnvio}</dd>
              </div>
              <div>
                <dt className="text-caption text-texto-secundario">Retiro</dt>
                <dd>Disponible; coordinamos por WhatsApp.</dd>
              </div>
            </dl>
          </article>
        </div>
      </div>
    </section>
  );
}
