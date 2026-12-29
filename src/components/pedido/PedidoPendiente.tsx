import Link from "next/link";
import { Clock, Info, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PedidoPendienteProps {
  referencia: string;
  whatsappUrl: string | null;
  onVolver: () => void;
}

export function PedidoPendiente({
  referencia,
  whatsappUrl,
  onVolver,
}: PedidoPendienteProps) {
  return (
    <section
      aria-labelledby="pedido-pendiente-titulo"
      className="mx-auto max-w-2xl rounded-[16px] border border-borde-sutil bg-blanco p-6 text-center sm:p-10"
    >
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-rosa-pastel">
        <Clock aria-hidden="true" className="size-8 text-chocolate" />
      </div>
      <h2
        id="pedido-pendiente-titulo"
        className="text-h2 text-texto-titulos"
      >
        Tu pedido quedó pendiente
      </h2>
      <p className="mt-4 text-body text-texto-cuerpo">
        Registramos tu pedido con la referencia{" "}
        <strong className="font-semibold text-chocolate">{referencia}</strong>.
        Se confirma cuando te respondamos por WhatsApp.
      </p>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {whatsappUrl && (
          <Button asChild>
            <a href={whatsappUrl}>
              <MessageCircle aria-hidden="true" />
              Abrir WhatsApp con mi pedido
            </a>
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href="/catalogo" onClick={onVolver}>
            Volver al catálogo
          </Link>
        </Button>
      </div>

      <div className="mt-8 flex gap-3 rounded-[12px] border border-borde-control bg-crema p-4 text-left">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-chocolate"
        />
        <p className="text-body-sm text-tinta">
          Abrir WhatsApp no confirma el pedido. La confirmación depende de que
          lo revisemos y te respondamos.
        </p>
      </div>
    </section>
  );
}
