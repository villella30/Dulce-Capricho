import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

import { crearPedido } from "@/actions/pedidos";
import { generarIdempotencyKey } from "@/lib/carrito";
import { hashearIp } from "@/lib/pedidos";
import { MAX_LENGTH } from "@/lib/whatsapp";
import type { Database } from "@/types/database";
import {
  createServiceTestClient,
  getLocalSupabaseStatus,
} from "./helpers/supabase";

const nextMocks = vi.hoisted(() => ({
  currentHeaders: new Headers(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: async () => nextMocks.currentHeaders,
}));

vi.mock("next/cache", () => ({
  revalidatePath: nextMocks.revalidatePath,
}));

const ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "IP_HASH_SALT",
] as const;

type EnvKey = (typeof ENV_KEYS)[number];

interface PayloadPedido {
  items: { productoId: string; cantidad: number }[];
  cliente: { nombre: string; telefono: string; email?: string };
  fechaDeseada: string;
  fulfillment?: "envio" | "retiro";
  observaciones?: string;
  idempotencyKey: string;
  honeypot?: string;
}

describe("crearPedido (action)", () => {
  let service: SupabaseClient<Database>;
  let categoryId = "";
  let productPrecioId = "";
  let productConsultarId = "";
  let productNoDisponibleId = "";
  let productInactivoId = "";
  const envPrevio = new Map<EnvKey, string | undefined>();
  const idempotencyKeys: string[] = [];
  const ipHashes = new Set<string>();
  const SALT = "salt-de-prueba-6-3a";
  let contadorIp = 0;

  function usarIp(ip: string) {
    nextMocks.currentHeaders = new Headers({ "x-forwarded-for": ip });
    ipHashes.add(hashearIp(ip, SALT));
  }

  beforeAll(async () => {
    const status = getLocalSupabaseStatus();
    for (const key of ENV_KEYS) {
      envPrevio.set(key, process.env[key]);
    }
    process.env.NEXT_PUBLIC_SUPABASE_URL = status.API_URL;
    process.env.SUPABASE_SERVICE_ROLE_KEY = status.SERVICE_ROLE_KEY;
    process.env.IP_HASH_SALT = SALT;

    service = createServiceTestClient();

    const sufijo = crypto.randomUUID().slice(0, 8);
    const { data: categoria, error: categoriaError } = await service
      .from("categories")
      .insert({
        name: `Categoría pedidos ${sufijo}`,
        slug: `categoria-pedidos-${sufijo}`,
        is_active: true,
      })
      .select("id")
      .single();
    expect(categoriaError).toBeNull();
    if (!categoria) throw new Error("No se pudo crear la categoría de prueba.");
    categoryId = categoria.id;

    const { data: productos, error: productosError } = await service
      .from("products")
      .insert([
        {
          category_id: categoryId,
          name: "Torta fixture 6.3a precio",
          slug: `fixture-6-3a-precio-${sufijo}`,
          price: 12500.5,
          availability: "disponible",
          is_active: true,
        },
        {
          category_id: categoryId,
          name: "Torta fixture 6.3a consultar",
          slug: `fixture-6-3a-consultar-${sufijo}`,
          price: null,
          availability: "a_pedido",
          is_active: true,
        },
        {
          category_id: categoryId,
          name: "Torta fixture 6.3a no disponible",
          slug: `fixture-6-3a-no-disponible-${sufijo}`,
          price: 10000,
          availability: "no_disponible",
          is_active: true,
        },
        {
          category_id: categoryId,
          name: "Torta fixture 6.3a inactiva",
          slug: `fixture-6-3a-inactiva-${sufijo}`,
          price: 10000,
          availability: "disponible",
          is_active: false,
        },
      ])
      .select("id,name");
    expect(productosError).toBeNull();
    if (!productos || productos.length !== 4) {
      throw new Error("No se pudieron crear los productos de prueba.");
    }

    productPrecioId = productos.find((p) => p.name.includes("precio"))!.id;
    productConsultarId = productos.find((p) => p.name.includes("consultar"))!.id;
    productNoDisponibleId = productos.find((p) =>
      p.name.includes("no disponible"),
    )!.id;
    productInactivoId = productos.find((p) => p.name.includes("inactiva"))!.id;
  });

  beforeEach(() => {
    usarIp(`198.51.100.${++contadorIp}`);
    nextMocks.revalidatePath.mockClear();
  });

  afterAll(async () => {
    if (service) {
      if (idempotencyKeys.length > 0) {
        await service.from("orders").delete().in("idempotency_key", idempotencyKeys);
      }
      if (ipHashes.size > 0) {
        await service.from("rate_limits").delete().in("ip_hash", [...ipHashes]);
      }
      const productIds = [
        productPrecioId,
        productConsultarId,
        productNoDisponibleId,
        productInactivoId,
      ].filter(Boolean);
      if (productIds.length > 0) {
        await service.from("products").delete().in("id", productIds);
      }
      if (categoryId) {
        await service.from("categories").delete().eq("id", categoryId);
      }
    }

    for (const key of ENV_KEYS) {
      const previo = envPrevio.get(key);
      if (previo === undefined) delete process.env[key];
      else process.env[key] = previo;
    }
  });

  function crearPayload(): PayloadPedido {
    const idempotencyKey = generarIdempotencyKey();
    idempotencyKeys.push(idempotencyKey);
    return {
      items: [{ productoId: productPrecioId, cantidad: 2 }],
      cliente: {
        nombre: "Ana Pérez",
        telefono: "11 2345-6789",
        email: "",
      },
      fechaDeseada: "2099-05-10",
      fulfillment: "retiro",
      observaciones: "Sin azúcar",
      idempotencyKey,
    };
  }

  it("hace snapshot del precio y nombre desde la BD e ignora valores del cliente", async () => {
    const payload = crearPayload();
    const payloadConPrecioFalso = {
      ...payload,
      total: 1,
      items: [{ ...payload.items[0], precio: 1, nombre: "Precio falso" }],
    };

    const resultado = await crearPedido(payloadConPrecioFalso);

    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.data.pedido).toMatchObject({
      estado: "pendiente",
      totalAmount: 25001,
      fechaDeseada: "2099-05-10",
    });
    expect(resultado.data.pedido.referencia).toHaveLength(12);
    expect(resultado.data.pedido.id).toBeTruthy();

    const { data: orden, error } = await service
      .from("orders")
      .select(
        "id,total_amount,ip_hash,status,customer_name,customer_phone,customer_email,idempotency_key,desired_date,fulfillment,customer_notes",
      )
      .eq("id", resultado.data.pedido.id)
      .single();
    expect(error).toBeNull();
    expect(orden).toMatchObject({
      id: resultado.data.pedido.id,
      total_amount: 25001,
      status: "pendiente",
      customer_name: "Ana Pérez",
      customer_phone: "+54 9 11 2345-6789",
      customer_email: null,
      desired_date: "2099-05-10",
      fulfillment: "retiro",
      customer_notes: "Sin azúcar",
    });
    expect(orden?.ip_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(orden?.ip_hash).not.toContain("203.0.113.10");

    const { data: items, error: itemsError } = await service
      .from("order_items")
      .select("product_name,unit_price,quantity")
      .eq("order_id", resultado.data.pedido.id);
    expect(itemsError).toBeNull();
    expect(items).toEqual([
      {
        product_name: "Torta fixture 6.3a precio",
        unit_price: 12500.5,
        quantity: 2,
      },
    ]);

    expect(nextMocks.revalidatePath).toHaveBeenCalledWith("/admin");

    const resumen = resultado.data.resumenWhatsApp;
    expect(resumen).toContain("Hola, Dulce Capricho. Soy Ana Pérez.");
    expect(resumen).toContain(`Pedido ${resultado.data.pedido.referencia}.`);
    expect(resumen).toContain("• 2 × Torta fixture 6.3a precio — $ 12.500,50 c/u");
    expect(resumen).toContain("Total: $ 25.001");
    expect(resumen).toContain("Entrega: Retiro");
    expect(resumen).toContain("Observaciones: Sin azúcar");
    expect(resumen).toContain("Abrir WhatsApp no confirma el pedido");
    expect(resumen.length).toBeLessThanOrEqual(MAX_LENGTH);
  });

  it("devuelve total null cuando algún producto se consulta", async () => {
    const payload = crearPayload();
    payload.items = [{ productoId: productConsultarId, cantidad: 3 }];

    const resultado = await crearPedido(payload);

    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.data.pedido.totalAmount).toBeNull();
    expect(resultado.data.resumenWhatsApp).toContain("Precio a consultar");
    expect(resultado.data.resumenWhatsApp).toContain("Total: A confirmar");
  });

  it("devuelve el mismo pedido ante reintento con la misma idempotencyKey", async () => {
    const payload = crearPayload();

    const primero = await crearPedido(payload);
    const segundo = await crearPedido({
      ...payload,
      cliente: {
        nombre: "Otra Persona",
        telefono: "351 123-4567",
        email: "otra@ejemplo.com",
      },
      fulfillment: "envio",
      observaciones: "Otro texto",
    });

    expect(primero.ok).toBe(true);
    expect(segundo.ok).toBe(true);
    if (!primero.ok || !segundo.ok) return;
    expect(segundo.data.pedido.id).toBe(primero.data.pedido.id);
    expect(segundo.data.pedido.referencia).toBe(primero.data.pedido.referencia);
    expect(segundo.data.resumenWhatsApp).toBe(primero.data.resumenWhatsApp);
    expect(segundo.data.resumenWhatsApp).toContain("Soy Ana Pérez.");
    expect(segundo.data.resumenWhatsApp).not.toContain("Otra Persona");
    expect(segundo.data.resumenWhatsApp).toContain("Entrega: Retiro");

    const { count } = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("idempotency_key", payload.idempotencyKey);
    expect(count).toBe(1);
  });

  it("rechaza el sexto intento por hora desde la misma IP sin crear pedido", async () => {
    usarIp("192.0.2.77");
    const payload = crearPayload();

    for (let intento = 1; intento <= 5; intento += 1) {
      const resultado = await crearPedido(payload);
      expect(resultado.ok).toBe(true);
    }

    const sexto = crearPayload();
    nextMocks.revalidatePath.mockClear();
    const resultado = await crearPedido(sexto);

    expect(resultado.ok).toBe(false);
    if (resultado.ok) return;
    expect(resultado.error.code).toBe("RATE_LIMITED");
    expect(resultado.error.message).toBe(
      "Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.",
    );
    expect(nextMocks.revalidatePath).not.toHaveBeenCalled();

    const { count } = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("idempotency_key", sexto.idempotencyKey);
    expect(count).toBe(0);
  });

  it("rechaza el honeypot con VALIDATION_ERROR genérica y no crea pedido", async () => {
    const payload = { ...crearPayload(), honeypot: "http://spam.example" };

    const resultado = await crearPedido(payload);

    expect(resultado.ok).toBe(false);
    if (resultado.ok) return;
    expect(resultado.error.code).toBe("VALIDATION_ERROR");
    expect(resultado.error.details).toBeUndefined();
    const serializado = JSON.stringify(resultado.error);
    expect(serializado).not.toContain("honeypot");
    expect(serializado).not.toContain("http://spam.example");

    const { count } = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("idempotency_key", payload.idempotencyKey);
    expect(count).toBe(0);
    expect(nextMocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("devuelve CONFLICT cuando el producto no está disponible", async () => {
    const payload = crearPayload();
    payload.items = [{ productoId: productNoDisponibleId, cantidad: 1 }];

    const resultado = await crearPedido(payload);

    expect(resultado.ok).toBe(false);
    if (resultado.ok) return;
    expect(resultado.error).toEqual({
      code: "CONFLICT",
      message:
        "Uno de los productos de tu pedido ya no está disponible. Revisá tu carrito.",
    });
    expect(nextMocks.revalidatePath).not.toHaveBeenCalled();

    const { count } = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("idempotency_key", payload.idempotencyKey);
    expect(count).toBe(0);
  });

  it("devuelve NOT_FOUND para producto inexistente o inactivo", async () => {
    const inexistente = crearPayload();
    inexistente.items = [{ productoId: crypto.randomUUID(), cantidad: 1 }];

    const primero = await crearPedido(inexistente);
    expect(primero.ok).toBe(false);
    if (!primero.ok) {
      expect(primero.error).toEqual({
        code: "NOT_FOUND",
        message:
          "Uno de los productos de tu pedido ya no existe o fue dado de baja. Revisá tu carrito.",
      });
    }

    const inactivo = crearPayload();
    inactivo.items = [{ productoId: productInactivoId, cantidad: 1 }];
    const segundo = await crearPedido(inactivo);
    expect(segundo.ok).toBe(false);
    if (!segundo.ok) {
      expect(segundo.error.code).toBe("NOT_FOUND");
    }

    const { count } = await service
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("idempotency_key", [
        inexistente.idempotencyKey,
        inactivo.idempotencyKey,
      ]);
    expect(count).toBe(0);
    expect(nextMocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("devuelve VALIDATION_ERROR con detalles en español y no consume rate limit", async () => {
    const payload = crearPayload();
    payload.cliente.telefono = "abc";
    payload.fechaDeseada = "2000-01-01";
    payload.items = [];

    const resultado = await crearPedido(payload);

    expect(resultado.ok).toBe(false);
    if (resultado.ok) return;
    expect(resultado.error.code).toBe("VALIDATION_ERROR");
    expect(resultado.error.message).toBe("Revisá los datos del pedido.");
    expect(resultado.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ campo: "items" }),
        expect.objectContaining({
          campo: "cliente.telefono",
          motivo: "Ingresá un teléfono válido (con o sin código de área).",
        }),
        expect.objectContaining({
          campo: "fechaDeseada",
          motivo: "Elegí una fecha futura.",
        }),
      ]),
    );

    const hashActual = [...ipHashes].at(-1);
    const { count } = await service
      .from("rate_limits")
      .select("ip_hash", { count: "exact", head: true })
      .eq("ip_hash", hashActual ?? "");
    expect(count).toBe(0);
    expect(nextMocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("devuelve INTERNAL_ERROR controlado si falta IP_HASH_SALT", async () => {
    const saltPrevio = process.env.IP_HASH_SALT;
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    delete process.env.IP_HASH_SALT;

    try {
      const payload = crearPayload();
      const resultado = await crearPedido(payload);

      expect(resultado.ok).toBe(false);
      if (!resultado.ok) {
        expect(resultado.error).toEqual({
          code: "INTERNAL_ERROR",
          message:
            "No pudimos registrar tu pedido. Probá de nuevo en unos minutos.",
        });
      }
      expect(errorSpy).toHaveBeenCalled();

      const { count } = await service
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("idempotency_key", payload.idempotencyKey);
      expect(count).toBe(0);
    } finally {
      process.env.IP_HASH_SALT = saltPrevio;
      errorSpy.mockRestore();
    }
  });
});
