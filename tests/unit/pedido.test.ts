import { describe, expect, it } from "vitest";

import { construirResumenWhatsApp, type PedidoRpc } from "@/lib/pedidos";
import { MAX_LENGTH } from "@/lib/whatsapp";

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
