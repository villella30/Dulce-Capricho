"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import {
  formatearErroresZod,
  crearPedidoSchema,
  tieneHoneypotCompleto,
} from "@/lib/validations/pedido";
import { MAX_ORDERS_PER_HOUR_PER_IP } from "@/lib/constants";
import {
  construirResumenWhatsApp,
  hashearIp,
  mapearErrorRpc,
  obtenerIpDeHeaders,
  parsearPedidoRpc,
} from "@/lib/pedidos";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CodigoErrorAccion, ResultadoAccion } from "@/types/acciones";
import type { CrearPedidoData } from "@/types/pedidos";

const MENSAJE_INTERNO =
  "No pudimos registrar tu pedido. Probá de nuevo en unos minutos.";
const MENSAJE_HONEYPOT =
  "No pudimos procesar el pedido. Revisá los datos e intentá de nuevo.";
const MENSAJE_VALIDACION = "Revisá los datos del pedido.";
const MENSAJE_RATE_LIMIT =
  "Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.";

function fallo(
  code: CodigoErrorAccion,
  message: string,
): ResultadoAccion<CrearPedidoData> {
  return { ok: false, error: { code, message } };
}

export async function crearPedido(
  input: unknown,
): Promise<ResultadoAccion<CrearPedidoData>> {
  if (tieneHoneypotCompleto(input)) {
    return fallo("VALIDATION_ERROR", MENSAJE_HONEYPOT);
  }

  const parseado = crearPedidoSchema.safeParse(input);
  if (!parseado.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: MENSAJE_VALIDACION,
        details: formatearErroresZod(parseado.error),
      },
    };
  }

  const salt = process.env.IP_HASH_SALT;
  if (!salt) {
    console.error("[pedidos] Falta configurar IP_HASH_SALT.");
    return fallo("INTERNAL_ERROR", MENSAJE_INTERNO);
  }

  try {
    const datos = parseado.data;
    const listaHeaders = await headers();
    const ipHash = hashearIp(obtenerIpDeHeaders(listaHeaders), salt);
    const supabase = createAdminClient();

    const { data: intento, error: intentoError } = await supabase.rpc(
      "register_order_attempt",
      { p_ip_hash: ipHash },
    );

    if (intentoError) {
      console.error(
        "[pedidos] Falló register_order_attempt:",
        intentoError.code ?? "sin-código",
      );
      return fallo("INTERNAL_ERROR", MENSAJE_INTERNO);
    }

    const conteo = Number(intento);
    if (!Number.isFinite(conteo)) {
      console.error("[pedidos] Respuesta inválida de register_order_attempt.");
      return fallo("INTERNAL_ERROR", MENSAJE_INTERNO);
    }

    if (conteo > MAX_ORDERS_PER_HOUR_PER_IP) {
      return fallo("RATE_LIMITED", MENSAJE_RATE_LIMIT);
    }

    const { data, error } = await supabase.rpc("create_order", {
      p_payload: {
        items: datos.items.map((item) => ({
          productId: item.productoId,
          quantity: item.cantidad,
        })),
        customerName: datos.cliente.nombre,
        customerPhone: datos.cliente.telefono,
        customerEmail: datos.cliente.email ?? null,
        desiredDate: datos.fechaDeseada,
        fulfillment: datos.fulfillment ?? null,
        customerNotes: datos.observaciones ?? null,
        idempotencyKey: datos.idempotencyKey,
        ipHash,
      },
    });

    if (error) {
      console.error("[pedidos] Falló create_order:", error.code ?? "sin-código");
      const mapeado = mapearErrorRpc(error.message);
      return { ok: false, error: mapeado };
    }

    const pedidoRpc = parsearPedidoRpc(data);
    if (!pedidoRpc) {
      console.error("[pedidos] Respuesta inválida de create_order.");
      return fallo("INTERNAL_ERROR", MENSAJE_INTERNO);
    }

    revalidatePath("/admin");

    return {
      ok: true,
      data: {
        pedido: {
          id: pedidoRpc.id,
          referencia: pedidoRpc.reference,
          estado: pedidoRpc.status,
          totalAmount: pedidoRpc.totalAmount,
          fechaDeseada: pedidoRpc.desiredDate,
        },
        resumenWhatsApp: construirResumenWhatsApp(pedidoRpc),
      },
    };
  } catch (error) {
    console.error(
      "[pedidos] Error inesperado al crear pedido:",
      error instanceof Error ? error.name : "desconocido",
    );
    return fallo("INTERNAL_ERROR", MENSAJE_INTERNO);
  }
}
