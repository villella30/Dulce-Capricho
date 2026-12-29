import { describe, expect, it } from "vitest";

import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_CATEGORY_SLUG_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_HERO_SLIDE_ALT_LENGTH,
  MAX_HERO_SLIDE_URL_LENGTH,
  MAX_HERO_SLIDES,
  MAX_HERO_SLIDES_JSON_LENGTH,
  MAX_IMAGE_SIZE_BYTES,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_ORDER_LINES,
  MAX_ORDER_QUANTITY,
  MAX_ORDERS_PER_HOUR_PER_IP,
  MAX_PHONE_LENGTH,
  MAX_PRODUCT_SLUG_LENGTH,
  MIN_HERO_SLIDES,
  MIN_NAME_LENGTH,
  MIN_ORDER_QUANTITY,
  MIN_PHONE_LENGTH,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TRANSITIONS,
  ORDER_STATUS_VALUES,
  PRODUCT_AVAILABILITY_LABELS,
  PRODUCT_AVAILABILITY_VALUES,
  SLUG_REGEX,
  STORAGE_BUCKETS,
  STORAGE_BUCKET_NAMES,
  SITE_CONTENT_VALUE_MAX_LENGTH,
  esCantidadValida,
  esDisponibilidadProducto,
  esEstadoPedido,
  esMetodoEntrega,
  esMimeImagenPermitido,
  esSlugValido,
  esStorageBucket,
  esTamanoImagenPermitido,
  puedeTransicionarPedido,
  type OrderStatus,
} from "@/lib/constants";

describe("constants · estados de pedido", () => {
  it("define los cinco estados con etiquetas en español", () => {
    expect(ORDER_STATUS_VALUES).toEqual([
      "pendiente",
      "confirmado",
      "en_preparacion",
      "entregado",
      "cancelado",
    ]);
    expect(ORDER_STATUS_LABELS).toEqual({
      pendiente: "Pendiente",
      confirmado: "Confirmado",
      en_preparacion: "En preparación",
      entregado: "Entregado",
      cancelado: "Cancelado",
    });
  });

  it("reconoce solo estados válidos", () => {
    for (const estado of ORDER_STATUS_VALUES) {
      expect(esEstadoPedido(estado)).toBe(true);
    }
    expect(esEstadoPedido("enviado")).toBe(false);
    expect(esEstadoPedido(null)).toBe(false);
    expect(esEstadoPedido(1)).toBe(false);
  });

  it("permite solo las transiciones definidas", () => {
    expect(puedeTransicionarPedido("pendiente", "confirmado")).toBe(true);
    expect(puedeTransicionarPedido("pendiente", "cancelado")).toBe(true);
    expect(puedeTransicionarPedido("pendiente", "en_preparacion")).toBe(false);
    expect(puedeTransicionarPedido("pendiente", "entregado")).toBe(false);

    expect(puedeTransicionarPedido("confirmado", "en_preparacion")).toBe(true);
    expect(puedeTransicionarPedido("confirmado", "entregado")).toBe(true);
    expect(puedeTransicionarPedido("confirmado", "cancelado")).toBe(true);
    expect(puedeTransicionarPedido("confirmado", "pendiente")).toBe(false);

    expect(puedeTransicionarPedido("en_preparacion", "entregado")).toBe(true);
    expect(puedeTransicionarPedido("en_preparacion", "cancelado")).toBe(false);
    expect(puedeTransicionarPedido("en_preparacion", "confirmado")).toBe(false);
    expect(puedeTransicionarPedido("en_preparacion", "pendiente")).toBe(false);

    const estadosFinales: OrderStatus[] = ["entregado", "cancelado"];
    for (const desde of estadosFinales) {
      for (const hacia of ORDER_STATUS_VALUES) {
        expect(puedeTransicionarPedido(desde, hacia)).toBe(false);
      }
    }
  });

  it("el mapa de transiciones es coherente con el helper", () => {
    for (const desde of ORDER_STATUS_VALUES) {
      const permitidas = ORDER_STATUS_TRANSITIONS[desde];
      for (const hacia of ORDER_STATUS_VALUES) {
        expect(puedeTransicionarPedido(desde, hacia)).toBe(
          (permitidas as readonly OrderStatus[]).includes(hacia),
        );
      }
    }
  });
});

describe("constants · disponibilidad y entrega", () => {
  it("define disponibilidad con etiquetas", () => {
    expect(PRODUCT_AVAILABILITY_VALUES).toEqual([
      "disponible",
      "a_pedido",
      "no_disponible",
    ]);
    expect(PRODUCT_AVAILABILITY_LABELS).toEqual({
      disponible: "Disponible",
      a_pedido: "A pedido",
      no_disponible: "No disponible",
    });
    expect(esDisponibilidadProducto("a_pedido")).toBe(true);
    expect(esDisponibilidadProducto("agotado")).toBe(false);
  });

  it("reconoce métodos de entrega válidos", () => {
    expect(esMetodoEntrega("envio")).toBe(true);
    expect(esMetodoEntrega("retiro")).toBe(true);
    expect(esMetodoEntrega("delivery")).toBe(false);
    expect(esMetodoEntrega(undefined)).toBe(false);
  });
});

describe("constants · límites y helpers", () => {
  it("expone los límites del contrato", () => {
    expect(MAX_ORDER_LINES).toBe(20);
    expect(MIN_ORDER_QUANTITY).toBe(1);
    expect(MAX_ORDER_QUANTITY).toBe(999);
    expect(MIN_NAME_LENGTH).toBe(2);
    expect(MAX_NAME_LENGTH).toBe(120);
    expect(MIN_PHONE_LENGTH).toBe(7);
    expect(MAX_PHONE_LENGTH).toBe(30);
    expect(MAX_EMAIL_LENGTH).toBe(254);
    expect(MAX_NOTES_LENGTH).toBe(1000);
    expect(MAX_ORDERS_PER_HOUR_PER_IP).toBe(5);
    expect(MAX_IMAGE_SIZE_BYTES).toBe(2_621_440);
    expect(ALLOWED_IMAGE_MIME_TYPES).toEqual([
      "image/jpeg",
      "image/png",
      "image/webp",
    ]);
    expect(SITE_CONTENT_VALUE_MAX_LENGTH).toBe(20_000);
    expect(MIN_HERO_SLIDES).toBe(1);
    expect(MAX_HERO_SLIDES).toBe(10);
    expect(MAX_HERO_SLIDE_URL_LENGTH).toBe(200);
    expect(MAX_HERO_SLIDE_ALT_LENGTH).toBe(200);
    expect(MAX_HERO_SLIDES_JSON_LENGTH).toBe(8_000);
    expect(MAX_PRODUCT_SLUG_LENGTH).toBe(140);
    expect(MAX_CATEGORY_SLUG_LENGTH).toBe(80);
    expect(STORAGE_BUCKETS).toEqual({
      productImages: "product-images",
      heroImages: "hero-images",
    });
    expect(STORAGE_BUCKET_NAMES).toEqual(["product-images", "hero-images"]);
  });

  it("valida cantidades enteras entre 1 y 999", () => {
    expect(esCantidadValida(1)).toBe(true);
    expect(esCantidadValida(999)).toBe(true);
    expect(esCantidadValida(0)).toBe(false);
    expect(esCantidadValida(1000)).toBe(false);
    expect(esCantidadValida(1.5)).toBe(false);
    expect(esCantidadValida(Number.NaN)).toBe(false);
  });

  it("valida slugs con el regex del modelo de datos", () => {
    expect(SLUG_REGEX.test("torta-chocolate")).toBe(true);
    expect(esSlugValido("torta-chocolate")).toBe(true);
    expect(esSlugValido("torta-chocolate", 15)).toBe(true);
    expect(esSlugValido("torta-chocolate", 14)).toBe(false);
    expect(esSlugValido("Torta-Chocolate")).toBe(false);
    expect(esSlugValido("-torta")).toBe(false);
    expect(esSlugValido("torta--chocolate")).toBe(false);
    expect(esSlugValido("torta_chocolate")).toBe(false);
    expect(esSlugValido("")).toBe(false);
  });

  it("valida MIME y tamaño de imagen", () => {
    expect(esMimeImagenPermitido("image/jpeg")).toBe(true);
    expect(esMimeImagenPermitido("image/png")).toBe(true);
    expect(esMimeImagenPermitido("image/webp")).toBe(true);
    expect(esMimeImagenPermitido("image/gif")).toBe(false);
    expect(esMimeImagenPermitido("application/pdf")).toBe(false);

    expect(esTamanoImagenPermitido(1)).toBe(true);
    expect(esTamanoImagenPermitido(MAX_IMAGE_SIZE_BYTES)).toBe(true);
    expect(esTamanoImagenPermitido(MAX_IMAGE_SIZE_BYTES + 1)).toBe(false);
    expect(esTamanoImagenPermitido(0)).toBe(false);
    expect(esTamanoImagenPermitido(Number.NaN)).toBe(false);
  });

  it("reconoce buckets de Storage válidos", () => {
    expect(esStorageBucket("product-images")).toBe(true);
    expect(esStorageBucket("hero-images")).toBe(true);
    expect(esStorageBucket("otro-bucket")).toBe(false);
    expect(esStorageBucket(null)).toBe(false);
  });
});
