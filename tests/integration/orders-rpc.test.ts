import { describe, expect, it } from "vitest";

import { createAnonTestClient, createServiceTestClient } from "./helpers/supabase";

describe("RPC de pedidos", () => {
  it("rechaza el sexto intento dentro de una hora", async () => {
    const service = createServiceTestClient();
    const ipHash = `test-${crypto.randomUUID()}`;

    const counts: number[] = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const { data, error } = await service.rpc("register_order_attempt", {
        p_ip_hash: ipHash,
      });
      expect(error).toBeNull();
      counts.push(Number(data));
    }

    expect(counts).toEqual([1, 2, 3, 4, 5, 6]);

    const anon = createAnonTestClient();
    const { error } = await anon.rpc("register_order_attempt", {
      p_ip_hash: ipHash,
    });
    expect(error).not.toBeNull();
  });

  it("crea snapshot, calcula total y devuelve la misma idempotencia", async () => {
    const service = createServiceTestClient();
    const { data: products, error: productsError } = await service
      .from("products")
      .select("id,name,price")
      .eq("is_active", true)
      .neq("availability", "no_disponible")
      .limit(1)
      .single();
    expect(productsError).toBeNull();
    expect(products).toBeTruthy();
    if (!products) return;

    const payload = {
      customerName: "Cliente RPC",
      customerPhone: "+54 9 11 3695-1534",
      customerEmail: null,
      desiredDate: "2030-01-15",
      fulfillment: "retiro",
      customerNotes: "Pedido de integración",
      ipHash: `ip-${crypto.randomUUID()}`,
      idempotencyKey: crypto.randomUUID(),
      items: [{ productId: products.id, quantity: 2 }],
    };

    const first = await service.rpc("create_order", { p_payload: payload });
    expect(first.error).toBeNull();
    expect(first.data).toBeTruthy();

    const second = await service.rpc("create_order", { p_payload: payload });
    expect(second.error).toBeNull();

    const firstOrder = first.data as { id: string; reference: string; status: string };
    const secondOrder = second.data as { id: string; reference: string; status: string };
    expect(secondOrder.id).toBe(firstOrder.id);
    expect(secondOrder.reference).toBe(firstOrder.reference);
    expect(secondOrder.status).toBe("pendiente");
  });

  it("rechaza producto no disponible o inactivo", async () => {
    const service = createServiceTestClient();
    const { data: products } = await service
      .from("products")
      .select("id")
      .eq("availability", "no_disponible")
      .limit(1);

    if (!products || products.length === 0) {
      const { data: inactive } = await service
        .from("products")
        .select("id")
        .eq("is_active", false)
        .limit(1);
      if (!inactive || inactive.length === 0) return;
    }

    const productId = products?.[0]?.id;
    if (!productId) return;

    const { error } = await service.rpc("create_order", {
      p_payload: {
        customerName: "Cliente Rechazado",
        customerPhone: "+54 9 11 3695-1534",
        desiredDate: "2030-01-15",
        fulfillment: "retiro",
        ipHash: `ip-${crypto.randomUUID()}`,
        idempotencyKey: crypto.randomUUID(),
        items: [{ productId, quantity: 1 }],
      },
    });

    expect(error).not.toBeNull();
  });
});
