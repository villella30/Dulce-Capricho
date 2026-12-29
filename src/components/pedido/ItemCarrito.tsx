import Image from "next/image";
import { CakeSlice, Minus, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  MAX_ORDER_QUANTITY,
  MIN_ORDER_QUANTITY,
} from "@/lib/constants";
import {
  calcularSubtotalItem,
  type CarritoItem,
} from "@/lib/carrito";
import { formatearPrecioARS } from "@/lib/format";

interface ItemCarritoProps {
  item: CarritoItem;
  onCambiarCantidad: (productoId: string, cantidad: number) => void;
  onQuitar: (productoId: string) => void;
}

export function ItemCarrito({
  item,
  onCambiarCantidad,
  onQuitar,
}: ItemCarritoProps) {
  const subtotal = calcularSubtotalItem(item);
  const precioUnitario =
    item.precio === null
      ? "Precio a consultar"
      : `${formatearPrecioARS(item.precio)} c/u`;

  return (
    <li className="flex flex-col gap-4 border-b border-borde-sutil py-5 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        <div className="relative aspect-[4/5] w-[72px] shrink-0 overflow-hidden rounded-[12px] bg-rosa-pastel">
          {item.imagenUrl ? (
            <Image
              src={item.imagenUrl}
              alt=""
              width={72}
              height={90}
              sizes="72px"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <CakeSlice aria-hidden="true" className="size-6 text-chocolate" />
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="text-h4 text-texto-titulos">{item.nombre}</h3>
          <p className="mt-1 text-body-sm text-texto-cuerpo">
            {precioUnitario}
          </p>
          <p className="mt-2 text-price tabular-nums text-chocolate">
            {subtotal === null ? "Precio a consultar" : formatearPrecioARS(subtotal)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end lg:flex-row lg:items-center">
        <div
          role="group"
          aria-label={`Cantidad de ${item.nombre}`}
          className="inline-flex items-center gap-1 rounded-full border border-borde-control bg-blanco p-1"
        >
          <button
            type="button"
            aria-label={`Quitar una unidad de ${item.nombre}`}
            disabled={item.cantidad <= MIN_ORDER_QUANTITY}
            onClick={() =>
              onCambiarCantidad(item.productoId, item.cantidad - 1)
            }
            className="focus-marca inline-flex size-11 items-center justify-center rounded-full text-chocolate transition-colors hover:bg-rosa-pastel disabled:cursor-not-allowed disabled:bg-accion-deshabilitado disabled:text-texto-cuerpo disabled:opacity-100"
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <span className="min-w-8 text-center text-button font-semibold text-chocolate tabular-nums">
            {item.cantidad}
          </span>
          <button
            type="button"
            aria-label={`Agregar una unidad de ${item.nombre}`}
            disabled={item.cantidad >= MAX_ORDER_QUANTITY}
            onClick={() =>
              onCambiarCantidad(item.productoId, item.cantidad + 1)
            }
            className="focus-marca inline-flex size-11 items-center justify-center rounded-full text-chocolate transition-colors hover:bg-rosa-pastel disabled:cursor-not-allowed disabled:bg-accion-deshabilitado disabled:text-texto-cuerpo disabled:opacity-100"
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          id={`quitar-${item.productoId}`}
          aria-label={`Quitar ${item.nombre} del carrito`}
          onClick={() => onQuitar(item.productoId)}
          className="text-chocolate"
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Quitar
        </Button>
      </div>
    </li>
  );
}
