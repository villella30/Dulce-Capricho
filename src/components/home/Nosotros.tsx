import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { esPlaceholderPendiente } from "@/lib/content";

interface NosotrosProps {
  title: string;
  body: string;
  headingLevel?: "h1" | "h2";
}

export function Nosotros({
  title,
  body,
  headingLevel = "h2",
}: NosotrosProps) {
  const Heading = headingLevel;
  const pendiente =
    esPlaceholderPendiente(title) || esPlaceholderPendiente(body);

  return (
    <section
      aria-labelledby="nosotros-titulo"
      className="bg-fondo-base py-16 md:py-24 lg:py-28"
    >
      <div className="contenedor grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="mx-auto flex w-full max-w-[17.5rem] items-center justify-center border-y border-borde-fuerte/30 py-7 sm:max-w-[20rem] md:py-9 lg:max-w-[26rem] lg:py-12">
            <Image
              src="/brand/LogoDC.jpeg"
              alt="Logo de Dulce Capricho"
              width={416}
              height={416}
              sizes="(max-width: 639px) 280px, (max-width: 1023px) 320px, 416px"
              className="h-auto w-full object-contain"
            />
          </div>
        </div>

        <div className="lg:col-span-7 lg:border-l lg:border-borde-sutil lg:pl-12 xl:pl-16">
          <Heading
            id="nosotros-titulo"
            className={
              headingLevel === "h1"
                ? "text-h1 text-texto-titulos"
                : "text-h2 text-texto-titulos"
            }
          >
            Nosotros
          </Heading>

          <p className="mt-5 max-w-[38rem] border-b border-borde-sutil pb-7 text-lead text-texto-cuerpo md:pb-8">
            Dulce Capricho es un emprendimiento de tortas caseras y pastelería.
          </p>

          {pendiente ? (
            <div className="mt-7 max-w-[38rem] border-b border-borde-sutil pb-8">
              <span className="text-caption text-placeholder-texto">
                Pendiente de confirmar
              </span>
              <p className="mt-3 text-body text-texto-cuerpo">
                Estamos terminando de escribir esta presentación. Mientras
                tanto, podés conocer nuestras tortas en el catálogo.
              </p>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-6"
              >
                <Link href="/catalogo">Ver catálogo</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-7 max-w-[38rem] border-b border-borde-sutil pb-8">
              <h3 className="text-h3 text-texto-titulos">{title}</h3>
              <p className="mt-4 text-body text-texto-cuerpo">{body}</p>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-6"
              >
                <Link href="/catalogo">Ver catálogo</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
