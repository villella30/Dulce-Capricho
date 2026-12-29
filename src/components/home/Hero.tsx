import Link from "next/link";
import { MessageCircle, ArrowDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/home/Carousel";
import type { HeroSlide } from "@/lib/content";

interface HeroProps {
  title: string;
  slides: readonly HeroSlide[];
}

export function Hero({ title, slides }: HeroProps) {
  return (
    <section
      className="overflow-hidden py-12 sm:py-16 lg:py-20"
    >
      <div className="contenedor">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="max-w-[35rem] lg:col-span-6">
          <p className="mb-5 inline-flex items-center rounded-full border border-borde-sutil bg-rosa-pastel/45 px-4 py-2 font-heading text-sm italic text-chocolate">
            Pastelería artesanal
          </p>
          <h1 className="max-w-[11ch] text-display text-texto-titulos">
            {title}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lead text-texto-cuerpo">
            Tortas caseras, clásicas y personalizadas para tus celebraciones.
          </p>
          <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/catalogo">Descubrí nuestras tortas <ArrowDown aria-hidden="true" /></Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full bg-transparent sm:w-auto"
            >
              <Link href="/carrito"><MessageCircle aria-hidden="true" />Hacé tu pedido</Link>
            </Button>
          </div>
        </div>

        <div className="relative w-full lg:col-span-6 lg:min-w-0">
          <Carousel slides={slides} />
        </div>
      </div>
      <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-borde-sutil pt-8 lg:mt-20 lg:grid-cols-4">
        {[
          ["Elaboración artesanal", "Tortas hechas con dedicación"],
          ["Pedidos por WhatsApp", "Consultá y coordiná tu pedido"],
          ["Tortas a medida", "Sabores y tamaños personalizados"],
          ["Confirmación directa", "La disponibilidad se confirma por WhatsApp"],
        ].map(([titleText, copy]) => (
          <div key={titleText} className="flex gap-3">
            <span aria-hidden="true" className="mt-1 size-2 shrink-0 rounded-full bg-rosa-frutilla" />
            <div>
              <h2 className="text-body-sm font-semibold">{titleText}</h2>
              <p className="mt-1 text-caption text-texto-cuerpo">{copy}</p>
            </div>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}
