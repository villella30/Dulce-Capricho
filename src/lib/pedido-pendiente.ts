const CLAVE_PEDIDO_PENDIENTE = "dulce-capricho.pedido-pendiente.v1";
const EVENTO_PEDIDO_PENDIENTE = "dulce-capricho:pedido-pendiente";

export interface PedidoPendiente {
  referencia: string;
  whatsappUrl: string | null;
}

let memoria: string | null = null;

function haySessionStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const storage = window.sessionStorage;
    const prueba = "__dulce_pedido_prueba__";
    storage.setItem(prueba, "1");
    storage.removeItem(prueba);
    return true;
  } catch {
    return false;
  }
}

function emitir() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENTO_PEDIDO_PENDIENTE));
  }
}

export function suscribirPedidoPendiente(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const alCambiarStorage = (evento: StorageEvent) => {
    if (evento.key === null || evento.key === CLAVE_PEDIDO_PENDIENTE) {
      listener();
    }
  };
  const alCambiarLocal = () => listener();

  window.addEventListener("storage", alCambiarStorage);
  window.addEventListener(EVENTO_PEDIDO_PENDIENTE, alCambiarLocal);

  return () => {
    window.removeEventListener("storage", alCambiarStorage);
    window.removeEventListener(EVENTO_PEDIDO_PENDIENTE, alCambiarLocal);
  };
}

function leerCrudo(): string | null {
  if (typeof window === "undefined") return null;
  if (!haySessionStorage()) return memoria;
  try {
    return window.sessionStorage.getItem(CLAVE_PEDIDO_PENDIENTE);
  } catch {
    return memoria;
  }
}

function escribirCrudo(valor: string | null) {
  if (typeof window === "undefined") {
    memoria = valor;
    return;
  }

  if (haySessionStorage()) {
    try {
      if (valor === null) {
        window.sessionStorage.removeItem(CLAVE_PEDIDO_PENDIENTE);
      } else {
        window.sessionStorage.setItem(CLAVE_PEDIDO_PENDIENTE, valor);
      }
      memoria = null;
    } catch {
      memoria = valor;
    }
  } else {
    memoria = valor;
  }

  emitir();
}

export function obtenerSnapshotPedidoPendiente(): string | null {
  return leerCrudo();
}

export function obtenerSnapshotServidorPedidoPendiente(): string | null {
  return null;
}

function esUrlWhatsAppValida(valor: unknown): valor is string {
  return (
    typeof valor === "string" &&
    valor.startsWith("https://wa.me/") &&
    valor.length > "https://wa.me/".length
  );
}

export function parsearPedidoPendiente(
  crudo: string | null,
): PedidoPendiente | null {
  if (!crudo) return null;

  try {
    const parsed: unknown = JSON.parse(crudo);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }

    const registro = parsed as Record<string, unknown>;
    if (typeof registro.referencia !== "string" || !registro.referencia.trim()) {
      return null;
    }
    if (
      registro.whatsappUrl !== null &&
      !esUrlWhatsAppValida(registro.whatsappUrl)
    ) {
      return null;
    }

    return {
      referencia: registro.referencia,
      whatsappUrl: registro.whatsappUrl as string | null,
    };
  } catch {
    return null;
  }
}

export function guardarPedidoPendiente(pedido: PedidoPendiente) {
  escribirCrudo(JSON.stringify(pedido));
}

export function limpiarPedidoPendiente() {
  if (leerCrudo() === null) return;
  escribirCrudo(null);
}
