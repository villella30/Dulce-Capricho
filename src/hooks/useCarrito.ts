"use client";

import { createContext, useContext } from "react";

import type {
  CarritoItem,
  ProductoParaCarrito,
  ResultadoAgregar,
} from "@/lib/carrito";

export interface ContextoCarrito {
  hidratado: boolean;
  persistente: boolean;
  items: readonly CarritoItem[];
  idempotencyKey: string;
  totalUnidades: number;
  agregar: (
    producto: ProductoParaCarrito,
    cantidad?: number,
  ) => ResultadoAgregar;
  quitar: (productoId: string) => void;
  restaurarItem: (item: CarritoItem, indice?: number) => void;
  cambiarCantidad: (productoId: string, cantidad: number) => void;
  vaciar: () => void;
}

export const CarritoContext = createContext<ContextoCarrito | null>(null);

export function useCarrito(): ContextoCarrito {
  const contexto = useContext(CarritoContext);
  if (!contexto) {
    throw new Error("useCarrito debe usarse dentro de CarritoProvider.");
  }
  return contexto;
}
