import { Info } from "lucide-react";

import { formatearPrecioARS } from "@/lib/format";

interface ResumenCarritoProps {
  totalUnidades: number;
  total: number | null;
}

export function ResumenCarrito({
  totalUnidades,
  total,
}: ResumenCarritoProps) {
  const contador =
    totalUnidades === 1 ? "1 producto" : `${totalUnidades} productos`;

  return (
    <aside
      aria-labelledby="resumen-carrito-titulo"
      className="rounded-[16px] border border-borde-sutil bg-blanco p-6 lg:sticky lg:top-24"
    >
      <h2
        id="resumen-carrito-titulo"
        className="text-h4 text-texto-titulos"
      >
        Resumen del pedido
      </h2>
      <p className="mt-1 text-body-sm text-texto-secundario">{contador}</p>

      <dl className="mt-5 space-y-3">
        <div className="flex items-baseline justify-between gap-4 border-t border-borde-sutil pt-4">
          <dt className="text-label text-chocolate">Total de productos</dt>
          <dd className="text-price tabular-nums text-chocolate">
            {total === null ? "A confirmar" : formatearPrecioARS(total)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-body-sm text-texto-cuerpo">
        Envío: a coordinar por WhatsApp.
      </p>

      <div className="mt-5 flex gap-3 rounded-[12px] border border-borde-sutil bg-crema p-4">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-chocolate"
        />
        <p className="text-body-sm text-tinta">
          <strong className="font-semibold text-chocolate">
            Abrir WhatsApp no confirma tu pedido.
          </strong>{" "}
          Lo revisamos y te respondemos para confirmar disponibilidad, total y
          entrega.
        </p>
      </div>
    </aside>
  );
}
