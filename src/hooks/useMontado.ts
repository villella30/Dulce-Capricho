"use client";

import { useSyncExternalStore } from "react";

function suscribir() {
  return () => {};
}

function obtenerCliente() {
  return true;
}

function obtenerServidor() {
  return false;
}

/** `true` solo después de hidratar en el cliente; `false` en SSR/hidratación. */
export function useMontado(): boolean {
  return useSyncExternalStore(suscribir, obtenerCliente, obtenerServidor);
}
