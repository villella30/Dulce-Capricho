/**
 * Constantes de dominio, estados, límites de validación y helpers puros.
 *
 * Fuente: `docs/MODELO_DATOS.md`, `docs/CONTRATO_ACCIONES.md` §3 y
 * `docs/propuesta-diseno.md` §5/§10. Sin dependencias externas.
 */

/* -------------------------------------------------------------------------- */
/* Zona horaria y locales                                                      */
/* -------------------------------------------------------------------------- */

export const BUSINESS_TIMEZONE = "America/Argentina/Buenos_Aires";
export const BUSINESS_LOCALE = "es-AR";

/* -------------------------------------------------------------------------- */
/* Estados de pedido                                                           */
/* -------------------------------------------------------------------------- */

export const ORDER_STATUS_VALUES = [
  "pendiente",
  "confirmado",
  "en_preparacion",
  "entregado",
  "cancelado",
] as const;

export type OrderStatus = (typeof ORDER_STATUS_VALUES)[number];

export const ORDER_STATUS_LABELS = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  en_preparacion: "En preparación",
  entregado: "Entregado",
  cancelado: "Cancelado",
} as const satisfies Record<OrderStatus, string>;

/**
 * Transiciones permitidas (fuente única en servidor, `CONTRATO_ACCIONES.md`):
 * pendiente → confirmado | cancelado
 * confirmado → en_preparacion | entregado | cancelado
 * en_preparacion → entregado
 */
export const ORDER_STATUS_TRANSITIONS = {
  pendiente: ["confirmado", "cancelado"],
  confirmado: ["en_preparacion", "entregado", "cancelado"],
  en_preparacion: ["entregado"],
  entregado: [],
  cancelado: [],
} as const satisfies Record<OrderStatus, readonly OrderStatus[]>;

export function esEstadoPedido(valor: unknown): valor is OrderStatus {
  return (
    typeof valor === "string" &&
    (ORDER_STATUS_VALUES as readonly string[]).includes(valor)
  );
}

export function puedeTransicionarPedido(
  desde: OrderStatus,
  hacia: OrderStatus,
): boolean {
  return (
    ORDER_STATUS_TRANSITIONS[desde] as readonly OrderStatus[]
  ).includes(hacia);
}

/* -------------------------------------------------------------------------- */
/* Disponibilidad de producto                                                  */
/* -------------------------------------------------------------------------- */

export const PRODUCT_AVAILABILITY_VALUES = [
  "disponible",
  "a_pedido",
  "no_disponible",
] as const;

export type ProductAvailability = (typeof PRODUCT_AVAILABILITY_VALUES)[number];

export const PRODUCT_AVAILABILITY_LABELS = {
  disponible: "Disponible",
  a_pedido: "A pedido",
  no_disponible: "No disponible",
} as const satisfies Record<ProductAvailability, string>;

export function esDisponibilidadProducto(
  valor: unknown,
): valor is ProductAvailability {
  return (
    typeof valor === "string" &&
    (PRODUCT_AVAILABILITY_VALUES as readonly string[]).includes(valor)
  );
}

/* -------------------------------------------------------------------------- */
/* Forma de entrega                                                            */
/* -------------------------------------------------------------------------- */

export const FULFILLMENT_METHOD_VALUES = ["envio", "retiro"] as const;

export type FulfillmentMethod = (typeof FULFILLMENT_METHOD_VALUES)[number];

export const FULFILLMENT_METHOD_LABELS = {
  envio: "Envío",
  retiro: "Retiro",
} as const satisfies Record<FulfillmentMethod, string>;

export function esMetodoEntrega(valor: unknown): valor is FulfillmentMethod {
  return (
    typeof valor === "string" &&
    (FULFILLMENT_METHOD_VALUES as readonly string[]).includes(valor)
  );
}

/* -------------------------------------------------------------------------- */
/* Límites de entrada                                                          */
/* -------------------------------------------------------------------------- */

export const MAX_ORDER_LINES = 20;
export const MIN_ORDER_QUANTITY = 1;
export const MAX_ORDER_QUANTITY = 999;

export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 120;

export const MIN_CATEGORY_NAME_LENGTH = 2;
export const MAX_CATEGORY_NAME_LENGTH = 80;
export const MAX_CATEGORY_DESCRIPTION_LENGTH = 300;

export const MIN_PHONE_LENGTH = 7;
export const MAX_PHONE_LENGTH = 30;

export const MAX_EMAIL_LENGTH = 254;
export const MAX_NOTES_LENGTH = 1000;
export const MAX_IDEMPOTENCY_KEY_LENGTH = 64;
export const MAX_ORDER_REFERENCE_LENGTH = 12;
export const MAX_ORDERS_PER_HOUR_PER_IP = 5;
export const RATE_LIMIT_WINDOW_HOURS = 1;

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const MAX_PRODUCT_SLUG_LENGTH = 140;
export const MAX_CATEGORY_SLUG_LENGTH = 80;

export const MAX_IMAGE_SIZE_BYTES = 2_621_440; // 2,5 MB (2,5 * 1024 * 1024)
export const CLIENT_IMAGE_COMPRESSION_TARGET_BYTES = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const SITE_CONTENT_VALUE_MAX_LENGTH = 20_000;
export const SITE_CONTENT_KEY_MAX_LENGTH = 64;

export const MIN_HERO_SLIDES = 1;
export const MAX_HERO_SLIDES = 10;
export const MAX_HERO_SLIDE_URL_LENGTH = 200;
export const MAX_HERO_SLIDE_ALT_LENGTH = 200;
export const MAX_HERO_SLIDES_JSON_LENGTH = 8_000;

/** Anticipación mínima confirmada solo para tortas personalizadas (7 días). */
export const MIN_CUSTOM_CAKE_ADVANCE_DAYS = 7;

/* -------------------------------------------------------------------------- */
/* Storage                                                                     */
/* -------------------------------------------------------------------------- */

export const STORAGE_BUCKET_NAMES = [
  "product-images",
  "hero-images",
] as const;

export type StorageBucket = (typeof STORAGE_BUCKET_NAMES)[number];

export const STORAGE_BUCKETS = {
  productImages: "product-images",
  heroImages: "hero-images",
} as const satisfies Record<string, StorageBucket>;

export function esStorageBucket(valor: unknown): valor is StorageBucket {
  return (
    typeof valor === "string" &&
    (STORAGE_BUCKET_NAMES as readonly string[]).includes(valor)
  );
}

/* -------------------------------------------------------------------------- */
/* Helpers de validación                                                       */
/* -------------------------------------------------------------------------- */

export function esCantidadValida(cantidad: number): boolean {
  return (
    Number.isInteger(cantidad) &&
    cantidad >= MIN_ORDER_QUANTITY &&
    cantidad <= MAX_ORDER_QUANTITY
  );
}

export function esSlugValido(
  slug: string,
  maxLength: number = MAX_PRODUCT_SLUG_LENGTH,
): boolean {
  return slug.length > 0 && slug.length <= maxLength && SLUG_REGEX.test(slug);
}

export function esMimeImagenPermitido(
  mime: string,
): mime is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
}

export function esTamanoImagenPermitido(bytes: number): boolean {
  return (
    Number.isFinite(bytes) && bytes > 0 && bytes <= MAX_IMAGE_SIZE_BYTES
  );
}
