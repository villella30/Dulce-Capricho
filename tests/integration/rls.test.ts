import { afterAll, describe, expect, it } from "vitest";

import {
  createAnonTestClient,
  createAuthenticatedAdmin,
  createServiceTestClient,
} from "./helpers/supabase";

describe("RLS", () => {
  let cleanup: (() => Promise<void>) | undefined;

  afterAll(async () => {
    await cleanup?.();
  });

  it("permite SELECT público de productos activos", async () => {
    const anon = createAnonTestClient();
    const { data, error } = await anon
      .from("products")
      .select("id,name,is_active")
      .eq("is_active", true);

    expect(error).toBeNull();
    expect(data?.length).toBeGreaterThan(0);
  });

  it("rechaza INSERT público directo de pedidos", async () => {
    const anon = createAnonTestClient();
    const { error } = await anon.from("orders").insert({
      reference: "TEST00000001",
      customer_name: "Cliente Prueba",
      customer_phone: "+54 9 11 1234-5678",
      desired_date: "2030-01-01",
    });

    expect(error).not.toBeNull();
  });

  it("permite ALL al perfil admin autenticado", async () => {
    const fixture = await createAuthenticatedAdmin();
    cleanup = async () => {
      await fixture.authenticated.auth.signOut();
      await fixture.service.auth.admin.deleteUser(fixture.userId);
    };

    const categoryName = `Categoría ${crypto.randomUUID().slice(0, 8)}`;
    const { data, error } = await fixture.authenticated
      .from("categories")
      .insert({
        name: categoryName,
        slug: `categoria-${crypto.randomUUID().slice(0, 8)}`,
        is_active: true,
      })
      .select("id")
      .single();

    expect(error).toBeNull();
    expect(data?.id).toBeTruthy();

    if (data) {
      await fixture.authenticated
        .from("categories")
        .update({ is_active: false })
        .eq("id", data.id);
    }
  });

  it("rechaza ejecutar las RPC de pedidos con anon", async () => {
    const anon = createAnonTestClient();
    const [attempt, order] = await Promise.all([
      anon.rpc("register_order_attempt", { p_ip_hash: "anon-test" }),
      anon.rpc("create_order", { p_payload: {} }),
    ]);

    expect(attempt.error).not.toBeNull();
    expect(order.error).not.toBeNull();
  });

  it("permite leer seed con el cliente service", async () => {
    const service = createServiceTestClient();
    const { data, error } = await service
      .from("products")
      .select("name,price")
      .limit(1);

    expect(error).toBeNull();
    expect(data?.length).toBe(1);
  });
});
