"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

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
        <h1 className="mt-8 text-h1 text-texto-titulos">
          Algo salió mal
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-lead text-texto-cuerpo">
          No pudimos cargar esta página. Probá nuevamente o volvés al inicio.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button type="button" onClick={reset}>
            Intentar nuevamente
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Volver al inicio</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
