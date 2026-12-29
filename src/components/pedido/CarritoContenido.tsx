"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ShoppingBasket } from "lucide-react";

import { FormPedido } from "@/components/pedido/FormPedido";
import { ItemCarrito } from "@/components/pedido/ItemCarrito";
import { PedidoPendiente } from "@/components/pedido/PedidoPendiente";
import { ResumenCarrito } from "@/components/pedido/ResumenCarrito";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCarrito } from "@/hooks/useCarrito";
import { useMontado } from "@/hooks/useMontado";
import {
  calcularTotal,
  type CarritoItem,
} from "@/lib/carrito";
import {
  guardarPedidoPendiente,
  limpiarPedidoPendiente,
  obtenerSnapshotPedidoPendiente,
  obtenerSnapshotServidorPedidoPendiente,
  parsearPedidoPendiente,
  suscribirPedidoPendiente,
} from "@/lib/pedido-pendiente";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { CrearPedidoData } from "@/types/pedidos";

interface CarritoContenidoProps {
  whatsapp: string;
  zonaEnvio: string;
}

interface ToastQuitado {
  item: CarritoItem;
  indice: number;
}

export function CarritoContenido({
  whatsapp,
  zonaEnvio,
}: CarritoContenidoProps) {
  const {
    hidratado,
    persistente,
    items,
    idempotencyKey,
    totalUnidades,
    quitar,
    restaurarItem,
    cambiarCantidad,
    vaciar,
  } = useCarrito();

  const montado = useMontado();
  const crudoPedidoPendiente = useSyncExternalStore(
    suscribirPedidoPendiente,
    obtenerSnapshotPedidoPendiente,
    obtenerSnapshotServidorPedidoPendiente,
  );
  const pedidoPendiente = parsearPedidoPendiente(crudoPedidoPendiente);

  const [toast, setToast] = useState<ToastQuitado | null>(null);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [anuncio, setAnuncio] = useState("");

  useEffect(() => {
    if (!toast) return;
    const temporizador = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(temporizador);
  }, [toast]);

  useEffect(() => {
    if (!hidratado || !montado) return;
    if (items.length > 0 && crudoPedidoPendiente !== null) {
      limpiarPedidoPendiente();
    }
  }, [hidratado, montado, items.length, crudoPedidoPendiente]);

  if (!hidratado || !montado) {
    return (
      <div
        aria-busy="true"
        className="min-h-[320px] rounded-[16px] border border-borde-sutil bg-blanco/60"
      >
        <span className="sr-only">Cargando carrito…</span>
      </div>
    );
  }

  if (items.length === 0 && pedidoPendiente) {
    return (
      <PedidoPendiente
        referencia={pedidoPendiente.referencia}
        whatsappUrl={pedidoPendiente.whatsappUrl}
        onVolver={limpiarPedidoPendiente}
      />
    );
  }

  const conProductos = items.length > 0;
  const total = calcularTotal(items);

  const manejarExito = (data: CrearPedidoData) => {
    let whatsappUrl: string | null = null;
    try {
      whatsappUrl = buildWhatsAppUrl(whatsapp, data.resumenWhatsApp);
    } catch {
      console.error("[pedidos] No se pudo armar el enlace de WhatsApp.");
    }

    guardarPedidoPendiente({
      referencia: data.pedido.referencia,
      whatsappUrl,
    });
    vaciar();

    if (whatsappUrl) {
      window.location.assign(whatsappUrl);
    }
  };

  const enfocar = (id: string) => {
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.focus();
    });
  };

  const manejarCambiarCantidad = (productoId: string, cantidad: number) => {
    cambiarCantidad(productoId, cantidad);
    setAnuncio(`Cantidad: ${cantidad}. Subtotal actualizado.`);
  };

  const manejarQuitar = (productoId: string) => {
    const indice = items.findIndex(
      (item) => item.productoId === productoId,
    );
    if (indice === -1) return;

    const item = items[indice];
    const restantes = items.filter(
      (actual) => actual.productoId !== productoId,
    );
    const siguiente = restantes[indice] ?? restantes[indice - 1] ?? null;

    quitar(productoId);
    setToast({ item, indice });
    setAnuncio(`${item.nombre} se quitó del carrito.`);

    enfocar(
      siguiente
        ? `quitar-${siguiente.productoId}`
        : "carrito-vacio-titulo",
    );
  };

  const deshacerQuitar = () => {
    if (!toast) return;
    restaurarItem(toast.item, toast.indice);
    setAnuncio(`${toast.item.nombre} volvió al carrito.`);
    enfocar(`quitar-${toast.item.productoId}`);
    setToast(null);
  };

  const confirmarVaciar = () => {
    vaciar();
    setDialogoAbierto(false);
    setToast(null);
    setAnuncio("Vaciaste el carrito.");
    enfocar("carrito-vacio-titulo");
  };

  return (
    <>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {anuncio}
      </p>

      {!persistente && (
        <p className="mb-6 rounded-sm border border-borde-control bg-superficie-suave px-4 py-3 text-body-sm text-tinta">
          Tu carrito no se guarda al cerrar el navegador.
        </p>
      )}

      {!conProductos ? (
        <section className="flex min-h-[360px] flex-col items-center justify-center rounded-[16px] border border-borde-sutil bg-blanco px-6 py-12 text-center">
          <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-rosa-pastel">
            <ShoppingBasket aria-hidden="true" className="size-8 text-chocolate" />
          </div>
          <h2
            id="carrito-vacio-titulo"
            tabIndex={-1}
            className="focus-marca rounded-sm text-h3 text-texto-titulos"
          >
            Tu carrito está vacío
          </h2>
          <p className="mt-3 max-w-md text-body text-texto-cuerpo">
            Cuando agregues productos del catálogo, los vas a ver acá.
          </p>
          <Button asChild className="mt-6">
            <Link href="/catalogo">Ver catálogo</Link>
          </Button>
        </section>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <section
            aria-labelledby="productos-carrito-titulo"
            className="rounded-[16px] border border-borde-sutil bg-blanco p-5 sm:p-6 lg:col-span-8 lg:col-start-1 lg:row-start-1"
          >
            <h2
              id="productos-carrito-titulo"
              tabIndex={-1}
              className="focus-marca rounded-sm text-h4 text-texto-titulos"
            >
              Tus productos ({totalUnidades})
            </h2>

            <ul className="mt-4">
              {items.map((item) => (
                <ItemCarrito
                  key={item.productoId}
                  item={item}
                  onCambiarCantidad={manejarCambiarCantidad}
                  onQuitar={manejarQuitar}
                />
              ))}
            </ul>

            <div className="mt-5 border-t border-borde-sutil pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setDialogoAbierto(true)}
                className="px-0 text-chocolate underline underline-offset-4 hover:bg-transparent hover:text-tinta"
              >
                Vaciar carrito
              </Button>
            </div>
          </section>

          <div className="lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
            <ResumenCarrito
              totalUnidades={totalUnidades}
              total={total}
            />
          </div>

          <div className="lg:col-span-8 lg:col-start-1 lg:row-start-2">
            <FormPedido
              items={items}
              idempotencyKey={idempotencyKey}
              zonaEnvio={zonaEnvio}
              onExito={manejarExito}
            />
          </div>
        </div>
      )}

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent role="alertdialog" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>¿Vaciar el carrito?</DialogTitle>
            <DialogDescription>
              Se{" "}
              {totalUnidades === 1
                ? "va a quitar 1 producto"
                : `van a quitar ${totalUnidades} productos`}
              .
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" autoFocus>
                Cancelar
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmarVaciar}
            >
              Vaciar carrito
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 left-4 z-40 mx-auto flex max-w-md items-center justify-between gap-4 rounded-lg border border-borde-sutil bg-chocolate px-4 py-3 text-body-sm text-crema shadow-flotante sm:right-auto sm:bottom-6 sm:left-6 sm:mx-0"
        >
          <span>{toast.item.nombre} se quitó del carrito.</span>
          <button
            type="button"
            onClick={deshacerQuitar}
            className="focus-marca shrink-0 rounded-sm px-2 py-1 text-label font-semibold text-crema underline underline-offset-4"
          >
            Deshacer
          </button>
        </div>
      )}
    </>
  );
}
