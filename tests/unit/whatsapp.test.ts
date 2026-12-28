import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  MAX_LENGTH,
  buildWhatsAppUrl,
  construirMensajeConsultaGeneral,
  construirMensajePedidoPersonalizado,
  construirMensajeResumenPedido,
  truncarMensaje,
} from "@/lib/whatsapp";

const NUMERO = "+54 9 11 3695-1534";

describe("whatsapp · buildWhatsAppUrl", () => {
  it("arma la URL wa.me con número en dígitos y mensaje codificado", () => {
    const mensaje = "Hola, ¿cómo estás?";
    const url = buildWhatsAppUrl(NUMERO, mensaje);

    expect(url).toBe(
      `https://wa.me/5491136951534?text=${encodeURIComponent(mensaje)}`,
    );
    expect(new URL(url).searchParams.get("text")).toBe(mensaje);
  });

  it("acepta el número en formatos argentinos comunes", () => {
    const url = buildWhatsAppUrl("11 3695-1534", "Hola");
    expect(url).toBe("https://wa.me/5491136951534?text=Hola");
  });

  it("codifica saltos de línea y caracteres especiales", () => {
    const url = buildWhatsAppUrl(NUMERO, "Hola\n¿Todo bien? & más");
    expect(url).toContain("text=Hola%0A%C2%BFTodo%20bien%3F%20%26%20m%C3%A1s");
  });

  it("lanza error si el número es inválido", () => {
    expect(() => buildWhatsAppUrl("", "Hola")).toThrow("WhatsApp inválido");
    expect(() => buildWhatsAppUrl("abc", "Hola")).toThrow();
    expect(() => buildWhatsAppUrl("123", "Hola")).toThrow();
  });

  it("trunca mensajes largos a MAX_LENGTH sin superar el límite", () => {
    const mensaje = "Producto de prueba\n".repeat(500);
    const url = buildWhatsAppUrl(NUMERO, mensaje);
    const texto = new URL(url).searchParams.get("text") ?? "";

    expect(texto.length).toBeLessThanOrEqual(MAX_LENGTH);
    expect(texto.endsWith("…")).toBe(true);
    expect(MAX_LENGTH).toBeGreaterThanOrEqual(1800);
    expect(MAX_LENGTH).toBeLessThanOrEqual(2000);
  });

  it("no corta un par sustituto (emoji) al truncar", () => {
    const mensaje = `abc${"😀".repeat(MAX_LENGTH)}`;
    const texto = new URL(buildWhatsAppUrl(NUMERO, mensaje)).searchParams.get(
      "text",
    );
    expect(texto).not.toBeNull();
    const resultado = texto ?? "";
    expect(resultado.length).toBeLessThanOrEqual(MAX_LENGTH);
    // No debe quedar un surrogate aislado.
    expect(resultado).not.toMatch(
      /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/,
    );
  });
});

describe("whatsapp · truncarMensaje", () => {
  it("devuelve el mensaje intacto si no supera el límite", () => {
    expect(truncarMensaje("Hola", 10)).toBe("Hola");
    expect(truncarMensaje("Hola", 4)).toBe("Hola");
  });

  it("corta limpio en un salto de línea y agrega elipsis", () => {
    expect(truncarMensaje("linea uno\nlinea dos", 15)).toBe("linea uno…");
  });

  it("corta en un espacio cuando no hay salto de línea cercano", () => {
    expect(truncarMensaje("palabra1 palabra2 palabra3", 14)).toBe("palabra1…");
  });

  it("no parte emojis al medio", () => {
    const resultado = truncarMensaje("abc😀def", 5);
    expect(resultado).toBe("abc…");
    expect(resultado.length).toBeLessThanOrEqual(5);
  });

  it("maneja límites borde", () => {
    expect(truncarMensaje("Hola mundo", 0)).toBe("");
    expect(truncarMensaje("Hola mundo", 1)).toBe("…");
    expect(truncarMensaje("Hola mundo", 2)).toBe("H…");
  });
});

describe("whatsapp · mensajes prearmados", () => {
  it("arma la consulta general y la de torta personalizada", () => {
    expect(construirMensajeConsultaGeneral()).toBe(
      "Hola, Dulce Capricho. Quiero hacer un pedido.",
    );
    expect(construirMensajePedidoPersonalizado()).toBe(
      "¡Hola Dulce Capricho! Quiero hacer una torta personalizada. Les cuento lo que necesito:",
    );
  });

  it("arma el resumen de pedido con items, total a confirmar y fecha", () => {
    const mensaje = construirMensajeResumenPedido({
      nombreCliente: "Ana Pérez",
      referencia: "DC-AB12CD",
      items: [
        { nombre: "Torta de chocolate", cantidad: 2, precioUnitario: 12000 },
        { nombre: "Tarta especial", cantidad: 1, precioUnitario: null },
      ],
      total: null,
      fechaDeseada: "2026-01-05",
      entrega: "envio",
      observaciones: "Mensaje: Feliz cumple",
    });

    expect(mensaje).toContain("Hola, Dulce Capricho. Soy Ana Pérez.");
    expect(mensaje).toContain("Pedido DC-AB12CD.");
    expect(mensaje).toContain("• 2 × Torta de chocolate — $ 12.000 c/u");
    expect(mensaje).toContain("• 1 × Tarta especial — Precio a consultar");
    expect(mensaje).toContain("Total: A confirmar");
    expect(mensaje).toContain("Fecha deseada: lunes 5 de enero de 2026");
    expect(mensaje).toContain("Entrega: Envío");
    expect(mensaje).toContain("Observaciones: Mensaje: Feliz cumple");
    expect(mensaje).toContain("queda pendiente");
    expect(mensaje).toContain("no confirma el pedido");
  });

  it("arma el resumen con total definido, retiro y sin referencia ni observaciones", () => {
    const mensaje = construirMensajeResumenPedido({
      nombreCliente: "Luis",
      items: [{ nombre: "Torta frutal", cantidad: 1, precioUnitario: 36000 }],
      total: 36000,
      fechaDeseada: "2026-01-06",
      entrega: "retiro",
    });

    expect(mensaje).toContain("Total: $ 36.000");
    expect(mensaje).toContain("Entrega: Retiro");
    expect(mensaje).not.toMatch(/^Pedido /m);
    expect(mensaje).not.toContain("Observaciones:");
  });

  it("usa 'A coordinar' si no se indicó forma de entrega", () => {
    const mensaje = construirMensajeResumenPedido({
      nombreCliente: "Luis",
      items: [],
      total: 0,
      fechaDeseada: "2026-01-06",
    });
    expect(mensaje).toContain("Entrega: A coordinar");
    expect(mensaje).not.toContain("Productos:");
  });

  it("no hardcodea el número de WhatsApp en el módulo", () => {
    const fuente = readFileSync(
      new URL("../../src/lib/whatsapp.ts", import.meta.url),
      "utf8",
    );
    expect(fuente).not.toContain("3695");
    expect(fuente).not.toContain("5491136951534");
  });
});
