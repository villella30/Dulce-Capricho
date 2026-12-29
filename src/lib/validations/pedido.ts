import { z } from "zod";

import type { DetalleValidacion } from "@/types/acciones";
import { esIdempotencyKeyValida } from "@/lib/carrito";
import {
  FULFILLMENT_METHOD_VALUES,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_ORDER_LINES,
  MAX_ORDER_QUANTITY,
  MAX_PHONE_LENGTH,
  MIN_NAME_LENGTH,
  MIN_ORDER_QUANTITY,
  MIN_PHONE_LENGTH,
} from "@/lib/constants";
import {
  esFechaFuturaEnArgentina,
  normalizarTelefonoAR,
  parseFechaIso,
} from "@/lib/format";

const MENSAJE_NOMBRE = "Ingresá tu nombre y apellido.";
const MENSAJE_TELEFONO =
  "Ingresá un teléfono válido (con o sin código de área).";
const MENSAJE_EMAIL =
  "Revisá el email: tiene que tener formato nombre@dominio.com.";
const MENSAJE_OBSERVACIONES = `Las observaciones no pueden superar los ${MAX_NOTES_LENGTH} caracteres.`;
const MENSAJE_ENTREGA = "La forma de entrega no es válida.";
const MENSAJE_FECHA_INVALIDA = "Elegí una fecha válida.";
const MENSAJE_FECHA_FUTURA = "Elegí una fecha futura.";
const MENSAJE_ITEMS_VACIO = "Agregá al menos un producto al pedido.";
const MENSAJE_ITEMS_LIMITE = `Un pedido puede tener como máximo ${MAX_ORDER_LINES} productos distintos.`;
const MENSAJE_ITEMS_DUPLICADOS = "No puede haber productos repetidos en el pedido.";
const MENSAJE_ITEM_INVALIDO = "Hay un producto inválido en el carrito.";
const MENSAJE_CANTIDAD = `La cantidad debe ser un número entero entre ${MIN_ORDER_QUANTITY} y ${MAX_ORDER_QUANTITY}.`;
const MENSAJE_IDEMPOTENCIA =
  "El pedido no se pudo identificar. Recargá la página e intentá de nuevo.";
const MENSAJE_CLIENTE = "Completá tus datos.";

const nombreSchema = z
  .string({ error: MENSAJE_NOMBRE })
  .trim()
  .min(MIN_NAME_LENGTH, { error: MENSAJE_NOMBRE })
  .max(MAX_NAME_LENGTH, {
    error: `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`,
  });

const telefonoSchema = z
  .string({ error: MENSAJE_TELEFONO })
  .trim()
  .min(MIN_PHONE_LENGTH, { error: MENSAJE_TELEFONO })
  .max(MAX_PHONE_LENGTH, { error: MENSAJE_TELEFONO })
  .refine((valor) => normalizarTelefonoAR(valor) !== null, {
    error: MENSAJE_TELEFONO,
  })
  .transform((valor) => normalizarTelefonoAR(valor) ?? valor);

const emailSchema = z.preprocess(
  (valor) => {
    if (typeof valor !== "string") {
      return valor === null ? undefined : valor;
    }
    const recortado = valor.trim();
    return recortado === "" ? undefined : recortado;
  },
  z
    .email({ error: MENSAJE_EMAIL })
    .max(MAX_EMAIL_LENGTH, {
      error: `El email no puede superar los ${MAX_EMAIL_LENGTH} caracteres.`,
    })
    .optional(),
);

const clienteSchema = z.object(
  {
    nombre: nombreSchema,
    telefono: telefonoSchema,
    email: emailSchema,
  },
  { error: MENSAJE_CLIENTE },
);

const itemSchema = z.object(
  {
    productoId: z.uuid({ error: MENSAJE_ITEM_INVALIDO }),
    cantidad: z
      .number({ error: MENSAJE_CANTIDAD })
      .int({ error: MENSAJE_CANTIDAD })
      .min(MIN_ORDER_QUANTITY, { error: MENSAJE_CANTIDAD })
      .max(MAX_ORDER_QUANTITY, { error: MENSAJE_CANTIDAD }),
  },
  { error: MENSAJE_ITEM_INVALIDO },
);

const itemsSchema = z
  .array(itemSchema, { error: MENSAJE_ITEMS_VACIO })
  .min(1, { error: MENSAJE_ITEMS_VACIO })
  .max(MAX_ORDER_LINES, { error: MENSAJE_ITEMS_LIMITE })
  .refine(
    (items) =>
      new Set(items.map((item) => item.productoId.toLowerCase())).size ===
      items.length,
    { error: MENSAJE_ITEMS_DUPLICADOS },
  );

const fechaSchema = z
  .string({ error: MENSAJE_FECHA_INVALIDA })
  .trim()
  .refine((valor) => parseFechaIso(valor) !== null, {
    error: MENSAJE_FECHA_INVALIDA,
  })
  .refine((valor) => esFechaFuturaEnArgentina(valor), {
    error: MENSAJE_FECHA_FUTURA,
  });

const fulfillmentSchema = z.preprocess(
  (valor) => (valor === "" || valor === null ? undefined : valor),
  z
    .enum(FULFILLMENT_METHOD_VALUES, { error: MENSAJE_ENTREGA })
    .optional(),
);

const observacionesSchema = z.preprocess(
  (valor) => {
    if (typeof valor !== "string") {
      return valor === null ? undefined : valor;
    }
    const recortado = valor.trim();
    return recortado === "" ? undefined : recortado;
  },
  z
    .string({ error: MENSAJE_OBSERVACIONES })
    .max(MAX_NOTES_LENGTH, { error: MENSAJE_OBSERVACIONES })
    .optional(),
);

const idempotencyKeySchema = z
  .string({ error: MENSAJE_IDEMPOTENCIA })
  .refine(esIdempotencyKeyValida, { error: MENSAJE_IDEMPOTENCIA });

export const crearPedidoSchema = z.object({
  items: itemsSchema,
  cliente: clienteSchema,
  fechaDeseada: fechaSchema,
  fulfillment: fulfillmentSchema,
  observaciones: observacionesSchema,
  idempotencyKey: idempotencyKeySchema,
});

export type CrearPedidoInput = z.infer<typeof crearPedidoSchema>;

export function tieneHoneypotCompleto(input: unknown): boolean {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return false;
  }

  const valor = (input as Record<string, unknown>).honeypot;
  if (valor === undefined || valor === null) return false;
  if (typeof valor === "string") return valor.trim().length > 0;
  return true;
}

export function formatearErroresZod(error: z.ZodError): DetalleValidacion[] {
  return error.issues.map((issue) => ({
    campo: issue.path.length > 0 ? issue.path.join(".") : "pedido",
    motivo: issue.message,
  }));
}
