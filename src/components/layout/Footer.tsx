import Image from "next/image";
import Link from "next/link";

import { esPlaceholderPendiente } from "@/lib/content";
import {
  buildWhatsAppUrl,
  construirMensajeConsultaGeneral,
} from "@/lib/whatsapp";

interface FooterProps {
  whatsapp: string;
  instagram: string;
  zonaEnvio: string;
  texto: string;
}

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/personalizadas", label: "Personalizadas" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const;

export function Footer({
  whatsapp,
  instagram,
  zonaEnvio,
  texto,
}: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajeConsultaGeneral(),
  );
  const instagramUrl = `https://instagram.com/${instagram.replace(/^@/, "")}`;
  const textoPendiente = esPlaceholderPendiente(texto);

  return (
    <footer className="bg-chocolate text-crema">
      <div className="contenedor py-12 md:py-14">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5 lg:col-span-5">
            <div className="flex size-20 items-center justify-center rounded-md bg-crema">
              <Image
                src="/brand/LogoDC.jpeg"
                alt=""
                width={72}
                height={72}
                className="size-[72px] object-contain"
              />
            </div>
            <p className="mt-4 font-heading text-h3 text-crema">
              Dulce Capricho
            </p>
            {textoPendiente ? (
              <p className="mt-3 text-body-sm text-crema/70">
                Pendiente de confirmar
              </p>
            ) : (
              <p className="mt-3 max-w-md text-body-sm text-crema/80">
                {texto}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 border-t border-borde-sobre-inverso pt-7 md:col-span-7 md:grid-cols-5 md:border-t-0 md:border-l md:pt-0 md:pl-8 lg:col-span-7 lg:pl-12">
            <nav aria-label="Navegación de pie" className="md:col-span-2">
              <h2 className="text-label font-medium text-crema/70">Navegación</h2>
              <ul className="mt-3 space-y-0.5">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="focus-marca flex min-h-10 items-center rounded-sm text-body-sm text-crema underline-offset-4 hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="md:col-span-3">
              <h2 className="text-label font-medium text-crema/70">Contacto</h2>
              <ul className="mt-3 space-y-0.5">
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Escribinos por WhatsApp, abre una pestaña nueva"
                    className="focus-marca flex min-h-10 items-center rounded-sm text-body-sm text-crema underline-offset-4 hover:underline"
                  >
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver ${instagram} en Instagram, abre una pestaña nueva`}
                    className="focus-marca flex min-h-10 items-center break-all rounded-sm text-body-sm text-crema underline-offset-4 hover:underline"
                  >
                    {instagram}
                  </a>
                </li>
                <li className="flex min-h-10 items-center text-body-sm text-crema/85">
                  Envíos · {zonaEnvio}
                </li>
                <li className="flex min-h-10 items-center text-body-sm text-crema/85">
                  Retiro disponible
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-borde-sobre-inverso pt-6 text-caption text-crema/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Dulce Capricho.</p>
          <p>Los pedidos se confirman por WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}
