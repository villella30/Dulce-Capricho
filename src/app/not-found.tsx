import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="contenido-principal"
      className="contenedor flex min-h-[calc(100vh-72px)] items-center py-12 md:py-16"
    >
      <section className="mx-auto w-full max-w-2xl text-center">
        <div className="mx-auto flex size-24 items-center justify-center rounded-lg bg-crema">
          <Image
            src="/brand/LogoDC.jpeg"
            alt="Dulce Capricho"
            width={96}
            height={96}
            className="size-24 object-contain"
          />
        </div>
        <p className="mt-8 text-h3 text-rosa-frutilla">Error 404</p>
        <h1 className="mt-3 text-h1 text-texto-titulos">
          Esta página no existe
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-lead text-texto-cuerpo">
          Puede que el enlace haya cambiado o que haya un dato mal escrito.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">Volver al inicio</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/catalogo">Ver el catálogo</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
