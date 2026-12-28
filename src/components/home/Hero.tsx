import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/home/Carousel";
import type { HeroSlide } from "@/lib/content";

interface HeroProps {
  title: string;
  slides: readonly HeroSlide[];
}

export function Hero({ title, slides }: HeroProps) {
  return (
    <main
      id="contenido-principal"
      className="contenedor min-h-[calc(100vh-64px)] pb-12 pt-10 md:pb-16 md:pt-14 lg:min-h-[calc(100vh-72px)] lg:py-16"
    >
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="max-w-[560px] lg:col-span-6">
          <h1 className="text-display max-w-[12ch] text-texto-titulos">
            {title}
          </h1>
          <p className="mt-5 max-w-[34rem] text-lead text-texto-cuerpo">
            Tortas caseras, frutales y personalizadas para tus celebraciones.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/carrito">Hacé tu pedido</Link>
            </Button>
            <Button asChild variant="link" size="lg" className="w-full sm:w-auto">
              <Link href="/catalogo">Descubrí nuestras tortas</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] lg:col-span-6">
          <div className="lg:absolute lg:-inset-x-3 lg:-bottom-3 lg:top-3 lg:rounded-lg lg:border lg:border-dashed lg:border-borde-control" />
          <div className="relative">
            <Carousel slides={slides} />
          </div>
        </div>
      </div>
    </main>
  );
}
