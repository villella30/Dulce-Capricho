import { describe, expect, it } from "vitest";

import { generarIdempotencyKey } from "@/lib/carrito";
import { hoyEnArgentina } from "@/lib/format";
import {
  construirResumenWhatsApp,
  hashearIp,
  mapearErrorRpc,
  obtenerIpDeHeaders,
  parsearPedidoRpc,
  type PedidoRpc,
} from "@/lib/pedidos";
import {
  crearPedidoSchema,
  formatearErroresZod,
  tieneHoneypotCompleto,
} from "@/lib/validations/pedido";
import { MAX_LENGTH } from "@/lib/whatsapp";

const PRODUCTO_ID = "11111111-1111-4111-8111-111111111111";

function payloadValido() {
  return {
    items: [{ productoId: PRODUCTO_ID, cantidad: 2 }],
    cliente: {
      nombre: "  Ana Pérez  ",
      telefono: "11 2345-6789",
      email: "  ana@ejemplo.com  ",
    },
    fechaDeseada: "2099-05-10",
    fulfillment: "retiro",
    observaciones: "  Sin azúcar  ",
    idempotencyKey: generarIdempotencyKey(),
  };
}

function pedidoBase(overrides: Partial<PedidoRpc> = {}): PedidoRpc {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    reference: "ABCDEF123456",
    status: "pendiente",
    totalAmount: 36000,
    desiredDate: "2099-05-10",
    customerName: "Ana Pérez",
    fulfillment: "retiro",
    customerNotes: "Sin azúcar",
    items: [
      { productName: "Torta de chocolate", quantity: 2, unitPrice: 18000 },
    ],
    ...overrides,
  };
}

describe("pedidos · validación Zod", () => {
  it("acepta un payload válido, normaliza teléfono y limpia opcionales", () => {
    const resultado = crearPedidoSchema.safeParse(payloadValido());

    expect(resultado.success).toBe(true);
    if (!resultado.success) return;
    expect(resultado.data.cliente).toEqual({
      nombre: "Ana Pérez",
      telefono: "+54 9 11 2345-6789",
      email: "ana@ejemplo.com",
    });
    expect(resultado.data.observaciones).toBe("Sin azúcar");
  });

  it("normaliza variantes de teléfono argentino", () => {
    for (const [entrada, esperado] of [
      ["+54 9 11 3695-1534", "+54 9 11 3695-1534"],
      ["011 3695-1534", "+54 9 11 3695-1534"],
      ["351 123-4567", "+54 9 351 123-4567"],
      ["11 15 3695-1534", "+54 9 11 3695-1534"],
    ]) {
      const payload = payloadValido();
      payload.cliente.telefono = entrada;
      const resultado = crearPedidoSchema.safeParse(payload);
      expect(resultado.success).toBe(true);
      if (resultado.success) {
        expect(resultado.data.cliente.telefono).toBe(esperado);
      }
    }
  });

  it("trata email vacío, fulfillment vacío y observaciones vacías como opcionales", () => {
    const payload = payloadValido();
    payload.cliente.email = "   ";
    payload.fulfillment = "";
    payload.observaciones = "   ";

    const resultado = crearPedidoSchema.safeParse(payload);
    expect(resultado.success).toBe(true);
    if (!resultado.success) return;
    expect(resultado.data.cliente.email).toBeUndefined();
    expect(resultado.data.fulfillment).toBeUndefined();
    expect(resultado.data.observaciones).toBeUndefined();
  });

  it("rechaza listas vacías, más de 20 líneas y productos duplicados", () => {
    const vacio = payloadValido();
    vacio.items = [];
    expect(crearPedidoSchema.safeParse(vacio).success).toBe(false);

    const veintiuno = payloadValido();
    veintiuno.items = Array.from({ length: 21 }, () => ({
      productoId: crypto.randomUUID(),
      cantidad: 1,
    }));
    expect(crearPedidoSchema.safeParse(veintiuno).success).toBe(false);

    const duplicado = payloadValido();
    duplicado.items = [
      { productoId: PRODUCTO_ID, cantidad: 1 },
      { productoId: PRODUCTO_ID, cantidad: 2 },
    ];
    const resultado = crearPedidoSchema.safeParse(duplicado);
    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      expect(resultado.error.issues[0]?.message).toBe(
        "No puede haber productos repetidos en el pedido.",
      );
    }
  });

  it("rechaza cantidades fuera de rango o no enteras", () => {
    for (const cantidad of [0, 1000, 1.5, "2", Number.NaN]) {
      const payload = payloadValido();
      (payload.items[0] as { cantidad: unknown }).cantidad = cantidad;
      expect(crearPedidoSchema.safeParse(payload).success).toBe(false);
    }

    const maximo = payloadValido();
    maximo.items[0].cantidad = 999;
    expect(crearPedidoSchema.safeParse(maximo).success).toBe(true);
  });

  it("valida nombre, teléfono, email y observaciones", () => {
    for (const nombre of ["A", "x".repeat(121), ""]) {
      const payload = payloadValido();
      payload.cliente.nombre = nombre;
      expect(crearPedidoSchema.safeParse(payload).success).toBe(false);
    }

    for (const telefono of ["abc", "123", "11 2345-678", "x".repeat(31)]) {
      const payload = payloadValido();
      payload.cliente.telefono = telefono;
      expect(crearPedidoSchema.safeParse(payload).success).toBe(false);
    }

    for (const email of ["no-es-email", "a@b", `${"a".repeat(250)}@x.com`]) {
      const payload = payloadValido();
      payload.cliente.email = email;
      expect(crearPedidoSchema.safeParse(payload).success).toBe(false);
    }

    const notasOk = payloadValido();
    notasOk.observaciones = "n".repeat(1000);
    expect(crearPedidoSchema.safeParse(notasOk).success).toBe(true);

    const notasLargas = payloadValido();
    notasLargas.observaciones = "n".repeat(1001);
    expect(crearPedidoSchema.safeParse(notasLargas).success).toBe(false);
  });

  it("exige una fecha real y estrictamente futura en Argentina", () => {
    for (const fecha of [
      "2000-01-01",
      hoyEnArgentina(),
      "2099-02-30",
      "2099/05/10",
      "mañana",
    ]) {
      const payload = payloadValido();
      payload.fechaDeseada = fecha;
      expect(crearPedidoSchema.safeParse(payload).success).toBe(false);
    }
  });

  it("valida fulfillment e idempotencyKey UUID v4", () => {
    const fulfillment = payloadValido();
    (fulfillment as { fulfillment: unknown }).fulfillment = "delivery";
    expect(crearPedidoSchema.safeParse(fulfillment).success).toBe(false);

    for (const key of ["no-es-uuid", "", "12345678-1234-1234-1234-123456789012"]) {
      const payload = payloadValido();
      payload.idempotencyKey = key;
      expect(crearPedidoSchema.safeParse(payload).success).toBe(false);
    }
  });

  it("formatea los errores con campo y motivo en español", () => {
    const payload = payloadValido();
    payload.cliente.telefono = "abc";
    payload.fechaDeseada = "2000-01-01";
    const resultado = crearPedidoSchema.safeParse(payload);
    expect(resultado.success).toBe(false);
    if (resultado.success) return;

    const detalles = formatearErroresZod(resultado.error);
    expect(detalles).toContainEqual({
      campo: "cliente.telefono",
      motivo: "Ingresá un teléfono válido (con o sin código de área).",
    });
    expect(detalles).toContainEqual({
      campo: "fechaDeseada",
      motivo: "Elegí una fecha futura.",
    });
    expect(JSON.stringify(detalles)).not.toContain("honeypot");
  });
});

describe("pedidos · honeypot", () => {
  it("considera completo cualquier valor no vacío", () => {
    expect(tieneHoneypotCompleto({ honeypot: undefined })).toBe(false);
    expect(tieneHoneypotCompleto({ honeypot: null })).toBe(false);
    expect(tieneHoneypotCompleto({ honeypot: "" })).toBe(false);
    expect(tieneHoneypotCompleto({ honeypot: "   " })).toBe(false);
    expect(tieneHoneypotCompleto({})).toBe(false);

    expect(tieneHoneypotCompleto({ honeypot: "spam" })).toBe(true);
    expect(tieneHoneypotCompleto({ honeypot: "  x  " })).toBe(true);
    expect(tieneHoneypotCompleto({ honeypot: 1 })).toBe(true);
    expect(tieneHoneypotCompleto({ honeypot: {} })).toBe(true);
    expect(tieneHoneypotCompleto(null)).toBe(false);
    expect(tieneHoneypotCompleto([])).toBe(false);
  });
});

describe("pedidos · IP y hash", () => {
  it("toma la primera IP de x-forwarded-for y usa x-real-ip como fallback", () => {
    expect(
      obtenerIpDeHeaders(
        new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }),
      ),
    ).toBe("203.0.113.5");
    expect(
      obtenerIpDeHeaders(new Headers({ "x-real-ip": "203.0.113.9" })),
    ).toBe("203.0.113.9");
    expect(
      obtenerIpDeHeaders(
        new Headers({
          "x-forwarded-for": " , 10.0.0.1",
          "x-real-ip": "203.0.113.9",
        }),
      ),
    ).toBe("203.0.113.9");
    expect(obtenerIpDeHeaders(new Headers())).toBe("sin-ip");
  });

  it("hashea la IP con HMAC-SHA256 y salt, sin exponer la IP", () => {
    const hash = hashearIp("203.0.113.5", "salt-uno");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).toBe(hashearIp("203.0.113.5", "salt-uno"));
    expect(hash).not.toBe(hashearIp("203.0.113.5", "salt-dos"));
    expect(hash).not.toBe(hashearIp("203.0.113.6", "salt-uno"));
    expect(hash).not.toContain("203.0.113.5");
    expect(() => hashearIp("203.0.113.5", "")).toThrow();
  });
});

describe("pedidos · errores RPC", () => {
  it("mapea inexistente a NOT_FOUND y no disponible a CONFLICT", () => {
    expect(mapearErrorRpc("producto inexistente")).toMatchObject({
      code: "NOT_FOUND",
    });
    expect(mapearErrorRpc("producto no disponible")).toMatchObject({
      code: "CONFLICT",
    });
  });

  it("mapea errores de validación de la RPC a VALIDATION_ERROR", () => {
    for (const mensaje of [
      "payload inválido",
      "idempotencyKey inválida",
      "nombre de cliente inválido",
      "teléfono de cliente inválido",
      "fecha deseada inválida",
      "items inválidos",
      "productos duplicados",
      "cantidad inválida",
    ]) {
      expect(mapearErrorRpc(mensaje)).toEqual({
        code: "VALIDATION_ERROR",
        message: "Revisá los datos del pedido.",
      });
    }
  });

  it("mapea errores desconocidos o nulos a INTERNAL_ERROR", () => {
    expect(mapearErrorRpc("boom")).toEqual({
      code: "INTERNAL_ERROR",
      message: "No pudimos registrar tu pedido. Probá de nuevo en unos minutos.",
    });
    expect(mapearErrorRpc(null)).toMatchObject({ code: "INTERNAL_ERROR" });
    expect(mapearErrorRpc(undefined)).toMatchObject({ code: "INTERNAL_ERROR" });
  });
});

describe("pedidos · parseo de respuesta RPC", () => {
  it("parsea la respuesta completa y normaliza totales numéricos o null", () => {
    expect(parsearPedidoRpc(pedidoBase())).toEqual(pedidoBase());
    expect(
      parsearPedidoRpc({
        ...pedidoBase(),
        totalAmount: "12500.50",
        fulfillment: null,
        customerNotes: null,
      }),
    ).toMatchObject({
      totalAmount: 12500.5,
      fulfillment: null,
      customerNotes: null,
    });
    expect(parsearPedidoRpc({ ...pedidoBase(), totalAmount: null })).toMatchObject({
      totalAmount: null,
    });
  });

  it("rechaza respuestas incompletas o con formas inválidas", () => {
    for (const valor of [
      null,
      [],
      {},
      { ...pedidoBase(), status: "inventado" },
      { ...pedidoBase(), desiredDate: "2099-02-30" },
      { ...pedidoBase(), fulfillment: "delivery" },
      { ...pedidoBase(), totalAmount: "abc" },
      { ...pedidoBase(), items: [{ productName: "X", quantity: 1, unitPrice: "1" }] },
    ]) {
      expect(parsearPedidoRpc(valor)).toBeNull();
    }
  });
});

describe("pedidos · resumen WhatsApp", () => {
  it("arma el resumen con los datos persistidos del pedido", () => {
    const resumen = construirResumenWhatsApp(pedidoBase());

    expect(resumen).toContain("Soy Ana Pérez.");
    expect(resumen).toContain("Pedido ABCDEF123456.");
    expect(resumen).toContain("• 2 × Torta de chocolate — $ 18.000 c/u");
    expect(resumen).toContain("Total: $ 36.000");
    expect(resumen).toContain("Entrega: Retiro");
    expect(resumen).toContain("Observaciones: Sin azúcar");
    expect(resumen).toContain("no confirma el pedido");
  });

  it("muestra total a confirmar cuando es null", () => {
    const resumen = construirResumenWhatsApp(
      pedidoBase({
        totalAmount: null,
        items: [
          { productName: "Torta especial", quantity: 1, unitPrice: null },
        ],
      }),
    );
    expect(resumen).toContain("Precio a consultar");
    expect(resumen).toContain("Total: A confirmar");
  });

  it("trunca el resumen al largo máximo de wa.me", () => {
    const items = Array.from({ length: 20 }, (_, indice) => ({
      productName: `Producto ${indice + 1} ${"x".repeat(110)}`,
      quantity: 999,
      unitPrice: 123456.78,
    }));
    const resumen = construirResumenWhatsApp(
      pedidoBase({
        items,
        customerNotes: "n".repeat(1000),
        totalAmount: 999999.99,
      }),
    );

    expect(resumen.length).toBeLessThanOrEqual(MAX_LENGTH);
    expect(resumen.endsWith("…")).toBe(true);
  });
});
