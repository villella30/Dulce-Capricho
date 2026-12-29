"use client";

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { CarritoContext, type ContextoCarrito } from "@/hooks/useCarrito";
import {
  CARRITO_STORAGE_KEY,
  agregarItem,
  cambiarCantidad as cambiarCantidadEnEstado,
  contarUnidades,
  crearCarritoVacio,
  guardarCarrito,
  leerCarrito,
  obtenerStorageLocal,
  quitarItem as quitarItemDeEstado,
  restaurarItem as restaurarItemEnEstado,
  vaciarCarrito as vaciarEstado,
  type AlmacenamientoCarrito,
  type CarritoItem,
  type EstadoCarrito,
  type ProductoParaCarrito,
  type ResultadoAgregar,
} from "@/lib/carrito";

interface SnapshotCarrito {
  estado: EstadoCarrito;
  hidratado: boolean;
  persistente: boolean;
}

interface CarritoStore {
  suscribir: (listener: () => void) => () => void;
  obtenerSnapshot: () => SnapshotCarrito;
  obtenerSnapshotServidor: () => SnapshotCarrito;
  agregar: (
    producto: ProductoParaCarrito,
    cantidad?: number,
  ) => ResultadoAgregar;
  quitar: (productoId: string) => void;
  restaurarItem: (item: CarritoItem, indice?: number) => void;
  cambiarCantidad: (productoId: string, cantidad: number) => void;
  vaciar: () => void;
}

function crearCarritoStore(): CarritoStore {
  const snapshotServidor: SnapshotCarrito = {
    estado: crearCarritoVacio(),
    hidratado: false,
    persistente: true,
  };

  let snapshot: SnapshotCarrito | null = null;
  let storage: AlmacenamientoCarrito | null = null;
  let storageResuelto = false;
  let escuchandoStorage = false;
  const listeners = new Set<() => void>();

  const emitir = () => {
    for (const listener of listeners) listener();
  };

  const resolverStorage = (): AlmacenamientoCarrito | null => {
    if (!storageResuelto) {
      storage = obtenerStorageLocal();
      storageResuelto = true;
    }
    return storage;
  };

  const iniciar = (): SnapshotCarrito => {
    const almacenamiento = resolverStorage();
    const estado = almacenamiento
      ? leerCarrito(almacenamiento)
      : crearCarritoVacio();
    snapshot = {
      estado,
      hidratado: true,
      persistente: almacenamiento !== null,
    };
    return snapshot;
  };

  const obtenerSnapshot = (): SnapshotCarrito => {
    if (snapshot) return snapshot;
    return iniciar();
  };

  const aplicarEstado = (estadoNuevo: EstadoCarrito) => {
    const almacenamiento = resolverStorage();
    const guardado = almacenamiento
      ? guardarCarrito(almacenamiento, estadoNuevo)
      : false;
    snapshot = {
      estado: estadoNuevo,
      hidratado: true,
      persistente: guardado,
    };
    emitir();
  };

  const alCambiarStorage = (evento: StorageEvent) => {
    if (evento.key !== null && evento.key !== CARRITO_STORAGE_KEY) return;
    const almacenamiento = resolverStorage();
    snapshot = {
      estado: almacenamiento
        ? leerCarrito(almacenamiento)
        : crearCarritoVacio(),
      hidratado: true,
      persistente: almacenamiento !== null,
    };
    emitir();
  };

  const suscribir = (listener: () => void) => {
    listeners.add(listener);
    if (!escuchandoStorage && typeof window !== "undefined") {
      window.addEventListener("storage", alCambiarStorage);
      escuchandoStorage = true;
    }

    return () => {
      listeners.delete(listener);
      if (
        listeners.size === 0 &&
        escuchandoStorage &&
        typeof window !== "undefined"
      ) {
        window.removeEventListener("storage", alCambiarStorage);
        escuchandoStorage = false;
      }
    };
  };

  const agregar = (
    producto: ProductoParaCarrito,
    cantidad?: number,
  ): ResultadoAgregar => {
    const actual = obtenerSnapshot();
    const resultado = agregarItem(actual.estado, producto, cantidad);
    if (resultado.ok) aplicarEstado(resultado.estado);
    return resultado;
  };

  const quitar = (productoId: string) => {
    const actual = obtenerSnapshot();
    const siguiente = quitarItemDeEstado(actual.estado, productoId);
    if (siguiente === actual.estado) return;
    aplicarEstado(siguiente);
  };

  const restaurarItem = (item: CarritoItem, indice?: number) => {
    const actual = obtenerSnapshot();
    const siguiente = restaurarItemEnEstado(actual.estado, item, indice);
    if (siguiente === actual.estado) return;
    aplicarEstado(siguiente);
  };

  const cambiarCantidad = (productoId: string, cantidad: number) => {
    const actual = obtenerSnapshot();
    const siguiente = cambiarCantidadEnEstado(
      actual.estado,
      productoId,
      cantidad,
    );
    if (siguiente === actual.estado) return;
    aplicarEstado(siguiente);
  };

  const vaciar = () => {
    aplicarEstado(vaciarEstado());
  };

  return {
    suscribir,
    obtenerSnapshot,
    obtenerSnapshotServidor: () => snapshotServidor,
    agregar,
    quitar,
    restaurarItem,
    cambiarCantidad,
    vaciar,
  };
}

export function CarritoProvider({ children }: { children: ReactNode }) {
  const [store] = useState(crearCarritoStore);
  const snapshot = useSyncExternalStore(
    store.suscribir,
    store.obtenerSnapshot,
    store.obtenerSnapshotServidor,
  );

  const valor = useMemo<ContextoCarrito>(
    () => ({
      hidratado: snapshot.hidratado,
      persistente: snapshot.persistente,
      items: snapshot.estado.items as readonly CarritoItem[],
      idempotencyKey: snapshot.estado.idempotencyKey,
      totalUnidades: contarUnidades(snapshot.estado.items),
      agregar: store.agregar,
      quitar: store.quitar,
      restaurarItem: store.restaurarItem,
      cambiarCantidad: store.cambiarCantidad,
      vaciar: store.vaciar,
    }),
    [snapshot, store],
  );

  return (
    <CarritoContext.Provider value={valor}>
      {children}
    </CarritoContext.Provider>
  );
}
