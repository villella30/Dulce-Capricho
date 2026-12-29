/**
 * Dominio puro del carrito: estado serializable, persistencia en `localStorage`
 * y operaciones inmutables. Sin React ni acceso directo a `window`, para poder
 * testearse en Node con un almacenamiento inyectado.
 */

import {
  MAX_IDEMPOTENCY_KEY_LENGTH,
  MAX_ORDER_LINES,
  MAX_ORDER_QUANTITY,
  MIN_ORDER_QUANTITY,
} from "@/lib/constants";

export const CARRITO_STORAGE_KEY = "dulce-capricho.carrito.v1";

export interface CarritoItem {
  productoId: string;
  nombre: string;
  precio: number | null;
  imagenUrl: string | null;
  cantidad: number;
}

export interface EstadoCarrito {
  items: CarritoItem[];
  idempotencyKey: string;
}

export interface AlmacenamientoCarrito {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface ProductoParaCarrito {
  id: string;
  nombre: string;
  precio: number | null;
  imagenUrl?: string | null;
}

export type ResultadoAgregar =
  | { ok: true; estado: EstadoCarrito }
  | { ok: false; motivo: "LIMITE"; estado: EstadoCarrito };

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_PRODUCTO_ID_LENGTH = 128;
const MAX_NOMBRE_LENGTH = 200;

export function generarIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function esIdempotencyKeyValida(
  valor: unknown,
): valor is string {
  return (
    typeof valor === "string" &&
    valor.length > 0 &&
    valor.length <= MAX_IDEMPOTENCY_KEY_LENGTH &&
    UUID_V4_REGEX.test(valor)
  );
}

export function crearCarritoVacio(
  idempotencyKey: string = generarIdempotencyKey(),
): EstadoCarrito {
  return { items: [], idempotencyKey };
}

function normalizarCantidad(valor: unknown): number | null {
  if (typeof valor !== "number" || !Number.isFinite(valor)) return null;
  const entera = Math.trunc(valor);
  return Math.min(MAX_ORDER_QUANTITY, Math.max(MIN_ORDER_QUANTITY, entera));
}

function sanitizarItem(raw: unknown): CarritoItem | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }

  const registro = raw as Record<string, unknown>;
  const productoId =
    typeof registro.productoId === "string"
      ? registro.productoId.trim()
      : "";
  if (
    productoId.length === 0 ||
    productoId.length > MAX_PRODUCTO_ID_LENGTH
  ) {
    return null;
  }

  const nombre =
    typeof registro.nombre === "string" ? registro.nombre.trim() : "";
  if (nombre.length === 0 || nombre.length > MAX_NOMBRE_LENGTH) {
    return null;
  }

  let precio: number | null;
  if (registro.precio === null || registro.precio === undefined) {
    precio = null;
  } else if (
    typeof registro.precio === "number" &&
    Number.isFinite(registro.precio) &&
    registro.precio >= 0
  ) {
    precio = registro.precio;
  } else {
    return null;
  }

  let imagenUrl: string | null = null;
  if (typeof registro.imagenUrl === "string") {
    const recortada = registro.imagenUrl.trim();
    imagenUrl = recortada.length > 0 ? recortada : null;
  } else if (
    registro.imagenUrl !== null &&
    registro.imagenUrl !== undefined
  ) {
    return null;
  }

  const cantidad = normalizarCantidad(registro.cantidad);
  if (cantidad === null) return null;

  return { productoId, nombre, precio, imagenUrl, cantidad };
}

function sanitizarItems(raw: unknown): CarritoItem[] {
  if (!Array.isArray(raw)) return [];

  const porProducto = new Map<string, CarritoItem>();

  for (const candidato of raw) {
    const item = sanitizarItem(candidato);
    if (!item) continue;

    const existente = porProducto.get(item.productoId);
    if (existente) {
      porProducto.set(item.productoId, {
        ...existente,
        cantidad: Math.min(
          MAX_ORDER_QUANTITY,
          existente.cantidad + item.cantidad,
        ),
      });
      continue;
    }

    if (porProducto.size >= MAX_ORDER_LINES) continue;
    porProducto.set(item.productoId, item);
  }

  return Array.from(porProducto.values());
}

/** Lee y sanea el carrito guardado. Devuelve un estado válido siempre. */
export function leerCarrito(
  storage?: AlmacenamientoCarrito | null,
): EstadoCarrito {
  if (!storage) return crearCarritoVacio();

  let raw: string | null = null;
  try {
    raw = storage.getItem(CARRITO_STORAGE_KEY);
  } catch {
    return crearCarritoVacio();
  }

  if (!raw) return crearCarritoVacio();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return crearCarritoVacio();
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed)
  ) {
    return crearCarritoVacio();
  }

  const registro = parsed as Record<string, unknown>;
  const items = sanitizarItems(registro.items);
  const idempotencyKey = esIdempotencyKeyValida(registro.idempotencyKey)
    ? registro.idempotencyKey
    : generarIdempotencyKey();

  return { items, idempotencyKey };
}

export function serializarCarrito(estado: EstadoCarrito): string {
  return JSON.stringify({
    items: estado.items.map((item) => ({
      productoId: item.productoId,
      nombre: item.nombre,
      precio: item.precio,
      imagenUrl: item.imagenUrl,
      cantidad: item.cantidad,
    })),
    idempotencyKey: estado.idempotencyKey,
  });
}

export function guardarCarrito(
  storage: AlmacenamientoCarrito | null | undefined,
  estado: EstadoCarrito,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(CARRITO_STORAGE_KEY, serializarCarrito(estado));
    return true;
  } catch {
    return false;
  }
}

export function agregarItem(
  estado: EstadoCarrito,
  producto: ProductoParaCarrito,
  cantidad: number = 1,
): ResultadoAgregar {
  const cantidadAgregar = normalizarCantidad(cantidad) ?? MIN_ORDER_QUANTITY;
  const existente = estado.items.find(
    (item) => item.productoId === producto.id,
  );

  if (existente) {
    const cantidadNueva = Math.min(
      MAX_ORDER_QUANTITY,
      existente.cantidad + cantidadAgregar,
    );
    return {
      ok: true,
      estado: {
        ...estado,
        items: estado.items.map((item) =>
          item.productoId === producto.id
            ? {
                ...item,
                nombre: producto.nombre,
                precio: producto.precio,
                imagenUrl: producto.imagenUrl ?? item.imagenUrl,
                cantidad: cantidadNueva,
              }
            : item,
        ),
      },
    };
  }

  if (estado.items.length >= MAX_ORDER_LINES) {
    return { ok: false, motivo: "LIMITE", estado };
  }

  return {
    ok: true,
    estado: {
      ...estado,
      items: [
        ...estado.items,
        {
          productoId: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagenUrl: producto.imagenUrl ?? null,
          cantidad: cantidadAgregar,
        },
      ],
    },
  };
}

export function quitarItem(
  estado: EstadoCarrito,
  productoId: string,
): EstadoCarrito {
  if (!estado.items.some((item) => item.productoId === productoId)) {
    return estado;
  }

  const items = estado.items.filter(
    (item) => item.productoId !== productoId,
  );

  if (items.length === 0) {
    return { items: [], idempotencyKey: generarIdempotencyKey() };
  }

  return { ...estado, items };
}

export function cambiarCantidad(
  estado: EstadoCarrito,
  productoId: string,
  cantidad: number,
): EstadoCarrito {
  const cantidadNormalizada = normalizarCantidad(cantidad);
  if (cantidadNormalizada === null) return estado;

  const existente = estado.items.find(
    (item) => item.productoId === productoId,
  );
  if (!existente || existente.cantidad === cantidadNormalizada) return estado;

  return {
    ...estado,
    items: estado.items.map((item) =>
      item.productoId === productoId
        ? { ...item, cantidad: cantidadNormalizada }
        : item,
    ),
  };
}

export function vaciarCarrito(): EstadoCarrito {
  return { items: [], idempotencyKey: generarIdempotencyKey() };
}

export function restaurarItem(
  estado: EstadoCarrito,
  item: CarritoItem,
  indice?: number,
): EstadoCarrito {
  const cantidad = normalizarCantidad(item.cantidad);
  if (cantidad === null) return estado;

  const existente = estado.items.find(
    (actual) => actual.productoId === item.productoId,
  );
  if (existente) {
    const cantidadNueva = Math.min(
      MAX_ORDER_QUANTITY,
      existente.cantidad + cantidad,
    );
    return {
      ...estado,
      items: estado.items.map((actual) =>
        actual.productoId === item.productoId
          ? { ...actual, cantidad: cantidadNueva }
          : actual,
      ),
    };
  }

  if (estado.items.length >= MAX_ORDER_LINES) return estado;

  const items = [...estado.items];
  const posicion =
    indice === undefined || !Number.isFinite(indice)
      ? items.length
      : Math.min(Math.max(0, Math.trunc(indice)), items.length);
  items.splice(posicion, 0, { ...item, cantidad });

  return { ...estado, items };
}

export function calcularSubtotalItem(item: CarritoItem): number | null {
  if (item.precio === null) return null;
  return Math.round(item.precio * item.cantidad * 100) / 100;
}

export function contarUnidades(items: readonly CarritoItem[]): number {
  return items.reduce((total, item) => total + item.cantidad, 0);
}

export function calcularTotal(items: readonly CarritoItem[]): number | null {
  if (items.length === 0) return 0;

  let total = 0;
  for (const item of items) {
    if (item.precio === null) return null;
    total += item.precio * item.cantidad;
  }

  return Math.round(total * 100) / 100;
}

/** Devuelve `localStorage` si está disponible y es escribible; si no, `null`. */
export function obtenerStorageLocal(): AlmacenamientoCarrito | null {
  if (typeof window === "undefined") return null;

  try {
    const storage = window.localStorage;
    const prueba = "__dulce_carrito_prueba__";
    storage.setItem(prueba, prueba);
    storage.removeItem(prueba);
    return storage;
  } catch {
    return null;
  }
}
