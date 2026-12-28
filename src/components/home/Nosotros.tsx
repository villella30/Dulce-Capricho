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
      className="bg-fondo-base py-12 md:py-16"
    >
      <div className="contenedor grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex justify-center lg:col-span-5 lg:justify-start">
          <div className="flex size-28 items-center justify-center sm:size-32 lg:size-[240px]">
            <Image
              src="/brand/LogoDC.jpeg"
              alt="Logo de Dulce Capricho"
              width={240}
              height={240}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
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

          <p className="mt-5 max-w-[42rem] text-lead text-texto-cuerpo">
            Dulce Capricho es un emprendimiento de tortas caseras y pastelería.
          </p>

          {pendiente ? (
            <div className="mt-6 max-w-[42rem] rounded-lg border border-borde-sutil bg-superficie-base p-5 sm:p-6">
              <span className="inline-flex rounded-sm bg-rosa-pastel px-3 py-1.5 text-caption text-tinta">
                Pendiente de confirmar
              </span>
              <p className="mt-4 text-body text-texto-cuerpo">
                Estamos terminando de escribir esta presentación. Mientras
                tanto, podés conocer nuestras tortas en el catálogo.
              </p>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-5"
              >
                <Link href="/catalogo">Ver catálogo</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-6 max-w-[42rem]">
              <h3 className="text-h3 text-texto-titulos">{title}</h3>
              <p className="mt-3 text-body text-texto-cuerpo">{body}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
