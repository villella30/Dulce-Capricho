/**
 * Construcción de enlaces `wa.me` y mensajes prearmados en español rioplatense.
 *
 * El número de WhatsApp no se hardcodea acá: lo provee `site_content`
 * (`contact.whatsapp`) a través de quien invoca estas funciones.
 */

import {
  FULFILLMENT_METHOD_LABELS,
  type FulfillmentMethod,
} from "@/lib/constants";
import {
  formatearFechaEsAR,
  formatearPrecioARS,
  formatearTelefonoWhatsApp,
} from "@/lib/format";

/**
 * Largo máximo (en unidades UTF-16) del texto del mensaje antes de codificarlo
 * en la URL. Deja margen seguro para `wa.me` sin recortar el mensaje completo.
 */
export const MAX_LENGTH = 1800;

const ELLIPSIS = "…";

/**
 * Trunca un mensaje a `maxLength` caracteres como máximo, con corte limpio
 * (preferentemente en salto de línea o espacio) y elipsis final. Nunca parte
 * un par sustituto (emoji) al medio.
 */
export function truncarMensaje(
  mensaje: string,
  maxLength: number = MAX_LENGTH,
): string {
  if (maxLength <= 0) return "";
  if (mensaje.length <= maxLength) return mensaje;
  if (maxLength === 1) return ELLIPSIS;

  const limite = maxLength - ELLIPSIS.length;
  let corte = mensaje.slice(0, limite);

  // No cortar entre el high surrogate y el low surrogate de un emoji.
  const ultimoCodigo = corte.charCodeAt(corte.length - 1);
  if (ultimoCodigo >= 0xd800 && ultimoCodigo <= 0xdbff) {
    corte = corte.slice(0, -1);
  }

  const ultimoSalto = corte.lastIndexOf("\n");
  const ultimoEspacio = corte.lastIndexOf(" ");
  const minimo = Math.floor(limite * 0.6);

  if (ultimoSalto >= minimo) {
    corte = corte.slice(0, ultimoSalto);
  } else if (ultimoEspacio >= minimo) {
    corte = corte.slice(0, ultimoEspacio);
  }

  return `${corte.trimEnd()}${ELLIPSIS}`;
}

/**
 * Arma una URL de WhatsApp (`https://wa.me/<digitos>?text=<mensaje>`).
 *
 * - Normaliza el número argentino a solo dígitos (`549...`).
 * - Trunca el mensaje a `MAX_LENGTH` antes de codificarlo.
 * - Lanza `Error` si el número no es un teléfono argentino válido.
 */
export function buildWhatsAppUrl(numero: string, mensaje: string): string {
  const digitos = formatearTelefonoWhatsApp(numero);
  if (!digitos) {
    throw new Error("Número de WhatsApp inválido.");
  }

  const mensajeSeguro = truncarMensaje(mensaje, MAX_LENGTH);
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensajeSeguro)}`;
}

/** Mensaje prearmado para el CTA general de WhatsApp. */
export function construirMensajeConsultaGeneral(): string {
  return "Hola, Dulce Capricho. Quiero hacer un pedido.";
}

/** Mensaje prearmado para consultar por una torta personalizada. */
export function construirMensajePedidoPersonalizado(): string {
  return "¡Hola Dulce Capricho! Quiero hacer una torta personalizada. Les cuento lo que necesito:";
}

export interface ResumenPedidoItem {
  nombre: string;
  cantidad: number;
  precioUnitario: number | null;
}

export interface ResumenPedidoDatos {
  nombreCliente: string;
  /** Referencia corta del pedido registrado (opcional si todavía no se registró). */
  referencia?: string | null;
  items: readonly ResumenPedidoItem[];
  /** Total del pedido; `null` se muestra como "A confirmar". */
  total: number | null;
  /** Fecha `YYYY-MM-DD`. */
  fechaDeseada: string;
  entrega?: FulfillmentMethod | null;
  observaciones?: string | null;
}

function formatearTotalPedido(total: number | null): string {
  if (total === null || !Number.isFinite(total) || total < 0) {
    return "A confirmar";
  }
  return formatearPrecioARS(total);
}

function formatearPrecioItem(precioUnitario: number | null): string {
  if (
    precioUnitario === null ||
    !Number.isFinite(precioUnitario) ||
    precioUnitario < 0
  ) {
    return "Precio a consultar";
  }
  return `${formatearPrecioARS(precioUnitario)} c/u`;
}

/**
 * Arma el resumen de pedido para enviar por WhatsApp. Usa solo los datos
 * recibidos (no inventa valores) y aclara que el pedido queda pendiente de
 * confirmación.
 */
export function construirMensajeResumenPedido(
  datos: ResumenPedidoDatos,
): string {
  const lineas: string[] = [];

  const nombre = datos.nombreCliente.trim();
  lineas.push(
    nombre
      ? `Hola, Dulce Capricho. Soy ${nombre}.`
      : "Hola, Dulce Capricho.",
  );

  const referencia = datos.referencia?.trim();
  if (referencia) {
    lineas.push(`Pedido ${referencia}.`);
  }

  if (datos.items.length > 0) {
    lineas.push("", "Productos:");
    for (const item of datos.items) {
      lineas.push(
        `• ${item.cantidad} × ${item.nombre} — ${formatearPrecioItem(item.precioUnitario)}`,
      );
    }
  }

  const fecha = formatearFechaEsAR(datos.fechaDeseada) || datos.fechaDeseada;
  const entrega = datos.entrega
    ? FULFILLMENT_METHOD_LABELS[datos.entrega]
    : "A coordinar";

  lineas.push(
    "",
    `Total: ${formatearTotalPedido(datos.total)}`,
    `Fecha deseada: ${fecha}`,
    `Entrega: ${entrega}`,
  );

  const observaciones = datos.observaciones?.trim();
  if (observaciones) {
    lineas.push(`Observaciones: ${observaciones}`);
  }

  lineas.push(
    "",
    "Abrir WhatsApp no confirma el pedido: queda pendiente hasta que lo confirmemos.",
  );

  return lineas.join("\n");
}
