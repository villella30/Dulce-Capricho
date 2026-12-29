import { expect, test, type Page } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../src/types/database";
import { createServiceE2EClient } from "./helpers/supabase";

const PRODUCTO_SEED_SLUG = "tarta-frutal";

let service: SupabaseClient<Database>;
let producto: { id: string; name: string; price: number | null };
let pedidoCreadoId: string | null = null;

function fechaFuturaISO(diasAdelante = 3): string {
  const fecha = new Date();
  fecha.setUTCDate(fecha.getUTCDate() + diasAdelante);
  return fecha.toISOString().slice(0, 10);
}

async function limpiarRateLimits() {
  const { error } = await service
    .from("rate_limits")
    .delete()
    .neq("ip_hash", "");
  expect(error).toBeNull();
}

test.describe("Pedido completo — E2E comercial (#2)", () => {
  test.beforeAll(async () => {
    service = createServiceE2EClient();
    await limpiarRateLimits();

    const { data, error } = await service
      .from("products")
      .select("id,name,price")
      .eq("slug", PRODUCTO_SEED_SLUG)
      .eq("is_active", true)
      .single();

    if (error || !data) {
      throw new Error(
        `Falta el producto seed "${PRODUCTO_SEED_SLUG}". Ejecutá "npm run db:test:reset" antes de los E2E.`,
      );
    }
    producto = data;
  });

  test.afterAll(async () => {
    if (service) {
      if (pedidoCreadoId) {
        await service.from("orders").delete().eq("id", pedidoCreadoId);
      }
      await limpiarRateLimits();
    }
  });

  test("catálogo → carrito → formulario → wa.me y pedido pendiente en BD", async ({
    page,
  }) => {
    const erroresPagina: string[] = [];
    page.on("pageerror", (error) => {
      erroresPagina.push(error.message);
    });

    let whatsappUrl = "";
    await page.route("https://wa.me/**", async (route) => {
      whatsappUrl = route.request().url();
      await route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<html><body>WhatsApp interceptado</body></html>",
      });
    });

    await irAlCarritoConProducto(page);

    await expect(
      page.getByRole("heading", { name: "Tus datos", level: 2 }),
    ).toBeVisible();

    await page.getByLabel("Nombre y apellido").fill("Ana Pérez");
    await page.getByLabel("Teléfono").fill("11 2345-6789");
    await page.getByLabel(/Email/).fill("ana@ejemplo.com");

    const fechaDeseada = fechaFuturaISO();
    await page.getByLabel("Fecha deseada").fill(fechaDeseada);
    await page.getByLabel("Retiro").check();
    await page
      .getByLabel(/Observaciones/)
      .fill("Torta para cumpleaños, sin nueces.");

    await page
      .getByRole("button", { name: "Enviar pedido por WhatsApp" })
      .click();

    await expect.poll(() => whatsappUrl).not.toBe("");
    await expect(page).toHaveURL(/^https:\/\/wa\.me\//);

    const url = new URL(whatsappUrl);
    expect(url.pathname).toBe("/5491136951534");
    const texto = url.searchParams.get("text") ?? "";
    expect(texto).toContain("Hola, Dulce Capricho. Soy Ana Pérez.");
    expect(texto).toContain(`• 1 × ${producto.name}`);
    expect(texto).toContain("Entrega: Retiro");
    expect(texto).toContain("Fecha deseada:");
    expect(texto).toContain("Observaciones: Torta para cumpleaños, sin nueces.");
    expect(texto).toContain("Abrir WhatsApp no confirma el pedido");

    const coincidencia = texto.match(/Pedido ([A-Z0-9]+)\./);
    expect(coincidencia).not.toBeNull();
    const referencia = coincidencia![1];

    const { data: pedido, error: pedidoError } = await service
      .from("orders")
      .select(
        "id,reference,status,customer_name,customer_phone,customer_email,desired_date,fulfillment,customer_notes,total_amount,idempotency_key",
      )
      .eq("reference", referencia)
      .single();

    expect(pedidoError).toBeNull();
    expect(pedido).not.toBeNull();
    pedidoCreadoId = pedido!.id;

    expect(pedido).toMatchObject({
      reference: referencia,
      status: "pendiente",
      customer_name: "Ana Pérez",
      customer_phone: "+54 9 11 2345-6789",
      customer_email: "ana@ejemplo.com",
      desired_date: fechaDeseada,
      fulfillment: "retiro",
      customer_notes: "Torta para cumpleaños, sin nueces.",
      total_amount: producto.price,
    });
    expect(pedido?.idempotency_key).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );

    const { data: items, error: itemsError } = await service
      .from("order_items")
      .select("product_name,unit_price,quantity")
      .eq("order_id", pedido!.id);
    expect(itemsError).toBeNull();
    expect(items).toEqual([
      {
        product_name: producto.name,
        unit_price: producto.price,
        quantity: 1,
      },
    ]);
    expect(erroresPagina).toEqual([]);
  });
});

async function irAlCarritoConProducto(page: Page) {
  await page.goto("/catalogo");
  await expect(
    page.getByRole("heading", { name: "Catálogo", level: 1 }),
  ).toBeVisible();

  await page
    .getByRole("button", {
      name: `Agregar ${producto.name} al carrito`,
    })
    .click();

  await page
    .getByRole("link", { name: /Carrito/ })
    .first()
    .click();

  await expect(page).toHaveURL(/\/carrito$/);
  await expect(
    page.getByRole("heading", { name: /Tus productos/ }),
  ).toBeVisible();
}
