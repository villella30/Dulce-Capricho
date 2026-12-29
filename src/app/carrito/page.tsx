import type { Metadata } from "next";

import { CarritoContenido } from "@/components/pedido/CarritoContenido";

export const metadata: Metadata = {
  title: "Tu carrito",
  description:
    "Revisá los productos de tu pedido y ajustá las cantidades antes de enviarlo.",
  alternates: {
    canonical: "/carrito",
  },
};

export default function CarritoPage() {
  return (
    <main
      id="contenido-principal"
      className="contenedor py-12 md:py-16 lg:py-20"
    >
      <h1 className="mb-8 text-h1 text-texto-titulos md:mb-10">
        Tu carrito
      </h1>
      <CarritoContenido />
    </main>
  );
}
