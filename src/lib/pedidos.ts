import { createHmac } from "node:crypto";

import {
  esEstadoPedido,
  esMetodoEntrega,
  type FulfillmentMethod,
  type OrderStatus,
} from "@/lib/constants";
import { parseFechaIso } from "@/lib/format";
import {
  construirMensajeResumenPedido,
  MAX_LENGTH as MAX_LENGTH_RESUMEN_WHATSAPP,
  truncarMensaje,
} from "@/lib/whatsapp";
import type { CodigoErrorAccion } from "@/types/acciones";

export interface PedidoRpc {
  id: string;
  reference: string;
  status: OrderStatus;
  totalAmount: number | null;
  desiredDate: string;
  customerName: string;
  fulfillment: FulfillmentMethod | null;
  customerNotes: string | null;
  items: {
    productName: string;
    quantity: number;
    unitPrice: number | null;
  }[];
}

export function obtenerIpDeHeaders(headers: {
  get(nombre: string): string | null;
}): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const primera = forwarded.split(",")[0]?.trim();
    if (primera) return primera;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "sin-ip";
}

export function hashearIp(ip: string, salt: string): string {
  if (!salt) throw new Error("Falta IP_HASH_SALT.");
  return createHmac("sha256", salt).update(ip.trim() || "sin-ip").digest("hex");
}

export function mapearErrorRpc(mensaje: string | null | undefined): {
  code: CodigoErrorAccion;
  message: string;
} {
  const normalizado = (mensaje ?? "").toLowerCase();

  if (normalizado.includes("producto inexistente")) {
    return {
      code: "NOT_FOUND",
      message:
        "Uno de los productos de tu pedido ya no existe o fue dado de baja. Revisá tu carrito.",
    };
  }

  if (normalizado.includes("producto no disponible")) {
    return {
      code: "CONFLICT",
      message:
        "Uno de los productos de tu pedido ya no está disponible. Revisá tu carrito.",
    };
  }

  const erroresValidacion = [
    "payload inválido",
    "idempotencykey inválida",
    "nombre de cliente inválido",
    "teléfono de cliente inválido",
    "fecha deseada inválida",
    "items inválidos",
    "productos duplicados",
    "cantidad inválida",
  ];

  if (erroresValidacion.some((texto) => normalizado.includes(texto))) {
    return {
      code: "VALIDATION_ERROR",
      message: "Revisá los datos del pedido.",
    };
  }

  return {
    code: "INTERNAL_ERROR",
    message: "No pudimos registrar tu pedido. Probá de nuevo en unos minutos.",
  };
}

function esNumeroONull(valor: unknown): valor is number | null {
  if (valor === null) return true;
  return typeof valor === "number" && Number.isFinite(valor);
}

function parsearTotal(valor: unknown): number | null | undefined {
  if (valor === null) return null;
  if (typeof valor === "number" && Number.isFinite(valor)) return valor;
  if (typeof valor === "string" && valor.trim() !== "") {
    const numero = Number(valor);
    if (Number.isFinite(numero)) return numero;
  }
  return undefined;
}

export function construirResumenWhatsApp(pedido: PedidoRpc): string {
  const mensaje = construirMensajeResumenPedido({
    nombreCliente: pedido.customerName,
    referencia: pedido.reference,
    items: pedido.items.map((item) => ({
      nombre: item.productName,
      cantidad: item.quantity,
      precioUnitario: item.unitPrice,
    })),
    total: pedido.totalAmount,
    fechaDeseada: pedido.desiredDate,
    entrega: pedido.fulfillment,
    observaciones: pedido.customerNotes,
  });

  return truncarMensaje(mensaje, MAX_LENGTH_RESUMEN_WHATSAPP);
}

export function parsearPedidoRpc(valor: unknown): PedidoRpc | null {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return null;
  }

  const registro = valor as Record<string, unknown>;
  const totalAmount = parsearTotal(registro.totalAmount);

  if (
    typeof registro.id !== "string" ||
    typeof registro.reference !== "string" ||
    !esEstadoPedido(registro.status) ||
    totalAmount === undefined ||
    typeof registro.desiredDate !== "string" ||
    !parseFechaIso(registro.desiredDate) ||
    typeof registro.customerName !== "string" ||
    !Array.isArray(registro.items)
  ) {
    return null;
  }

  const fulfillment =
    registro.fulfillment === null || registro.fulfillment === undefined
      ? null
      : esMetodoEntrega(registro.fulfillment)
        ? registro.fulfillment
        : undefined;

  if (fulfillment === undefined) return null;

  const customerNotes =
    registro.customerNotes === null || registro.customerNotes === undefined
      ? null
      : typeof registro.customerNotes === "string"
        ? registro.customerNotes
        : undefined;

  if (customerNotes === undefined) return null;

  const items: PedidoRpc["items"] = [];
  for (const item of registro.items) {
    if (typeof item !== "object" || item === null) return null;
    const fila = item as Record<string, unknown>;
    if (
      typeof fila.productName !== "string" ||
      typeof fila.quantity !== "number" ||
      !esNumeroONull(fila.unitPrice)
    ) {
      return null;
    }
    items.push({
      productName: fila.productName,
      quantity: fila.quantity,
      unitPrice: fila.unitPrice,
    });
  }

  return {
    id: registro.id,
    reference: registro.reference,
    status: registro.status,
    totalAmount,
    desiredDate: registro.desiredDate,
    customerName: registro.customerName,
    fulfillment,
    customerNotes,
    items,
  };
}
