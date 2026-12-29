import { describe, expect, it } from "vitest";

import {
  CAMPOS_PEDIDO,
  VALORES_INICIALES_PEDIDO,
  construirPayloadPedido,
  mapearDetallesValidacion,
  validarFormularioPedido,
  type ValoresFormPedido,
} from "@/lib/form-pedido";
import { parsearPedidoPendiente } from "@/lib/pedido-pendiente";

const REFERENCIA = new Date("2026-01-05T15:00:00Z"); // 12:00 en Argentina

function valoresValidos(
  cambios: Partial<ValoresFormPedido> = {},
): ValoresFormPedido {
  return {
    ...VALORES_INICIALES_PEDIDO,
    nombre: "Ana Pérez",
    telefono: "11 2345-6789",
    fechaDeseada: "2026-01-06",
    ...cambios,
  };
}

describe("form-pedido · validación en cliente", () => {
  it("marca los obligatorios vacíos y no exige los opcionales", () => {
    const resultado = validarFormularioPedido(
      { ...VALORES_INICIALES_PEDIDO },
      REFERENCIA,
    );

    expect(resultado.errores).toMatchObject({
      nombre: "Ingresá tu nombre y apellido.",
      telefono: "Ingresá un teléfono válido (con o sin código de área).",
      fechaDeseada: "Elegí una fecha válida.",
    });
    expect(resultado.errores.email).toBeUndefined();
    expect(resultado.errores.observaciones).toBeUndefined();
    expect(resultado.errores.fulfillment).toBeUndefined();
    expect(resultado.primerCampo).toBe("nombre");
  });

  it("acepta datos válidos con fecha futura en Argentina", () => {
    const resultado = validarFormularioPedido(valoresValidos(), REFERENCIA);
    expect(resultado.errores).toEqual({});
    expect(resultado.primerCampo).toBeNull();
  });

  it("rechaza teléfono, email y fecha inválidos", () => {
    const resultado = validarFormularioPedido(
      valoresValidos({
        telefono: "123",
        email: "no-es-email",
        fechaDeseada: "2026-01-05",
      }),
      REFERENCIA,
    );

    expect(resultado.errores.telefono).toBeDefined();
    expect(resultado.errores.email).toBe(
      "Revisá el email: tiene que tener formato nombre@dominio.com.",
    );
    expect(resultado.errores.fechaDeseada).toBe("Elegí una fecha futura.");
    expect(resultado.primerCampo).toBe("telefono");
  });

  it("rechaza observaciones de más de 1000 caracteres", () => {
    const resultado = validarFormularioPedido(
      valoresValidos({ observaciones: "a".repeat(1001) }),
      REFERENCIA,
    );
    expect(resultado.errores.observaciones).toContain("1000");
    expect(resultado.primerCampo).toBe("observaciones");
  });

  it("respeta el orden de campos para enfocar el primero con error", () => {
    const resultado = validarFormularioPedido(
      valoresValidos({ nombre: "", fechaDeseada: "2026-01-04" }),
      REFERENCIA,
    );
    expect(CAMPOS_PEDIDO.indexOf(resultado.primerCampo!)).toBe(0);
  });
});

describe("form-pedido · mapeo de detalles del servidor", () => {
  it("mapea campos conocidos y devuelve los desconocidos aparte", () => {
    const { errores, sinMapear } = mapearDetallesValidacion([
      { campo: "cliente.nombre", motivo: "Nombre inválido." },
      { campo: "cliente.email", motivo: "Email inválido." },
      { campo: "items", motivo: "Producto inválido." },
      { campo: "honeypot", motivo: "No permitido." },
    ]);

    expect(errores).toEqual({
      nombre: "Nombre inválido.",
      email: "Email inválido.",
    });
    expect(sinMapear).toEqual([
      { campo: "items", motivo: "Producto inválido." },
      { campo: "honeypot", motivo: "No permitido." },
    ]);
  });

  it("tolera detalles ausentes o vacíos", () => {
    expect(mapearDetallesValidacion(undefined)).toEqual({
      errores: {},
      sinMapear: [],
    });
  });
});

describe("form-pedido · payload", () => {
  it("envía solo ids y cantidades del carrito, sin datos de precio", () => {
    const items = [
      {
        productoId: "11111111-1111-4111-8111-111111111111",
        cantidad: 2,
        nombre: "Precio falso",
        precio: 1,
      },
    ];
    const payload = construirPayloadPedido(
      valoresValidos(),
      items,
      "22222222-2222-4222-8222-222222222222",
    );

    expect(payload.items).toEqual([
      {
        productoId: "11111111-1111-4111-8111-111111111111",
        cantidad: 2,
      },
    ]);
    expect(JSON.stringify(payload)).not.toContain("Precio falso");
  });

  it("omite opcionales vacíos e incluye los completos y el honeypot", () => {
    const base = construirPayloadPedido(
      valoresValidos(),
      [{ productoId: "p1", cantidad: 1 }],
      "key",
    );
    expect(base.cliente).toEqual({
      nombre: "Ana Pérez",
      telefono: "11 2345-6789",
    });
    expect(base.fulfillment).toBeUndefined();
    expect(base.observaciones).toBeUndefined();
    expect(base.honeypot).toBe("");

    const completo = construirPayloadPedido(
      valoresValidos({
        nombre: "  Ana Pérez  ",
        email: " ana@ejemplo.com ",
        fulfillment: "retiro",
        observaciones: "  Sin azúcar  ",
        honeypot: "spam",
      }),
      [{ productoId: "p1", cantidad: 1 }],
      "key",
    );
    expect(completo.cliente).toEqual({
      nombre: "Ana Pérez",
      telefono: "11 2345-6789",
      email: "ana@ejemplo.com",
    });
    expect(completo.fulfillment).toBe("retiro");
    expect(completo.observaciones).toBe("Sin azúcar");
    expect(completo.honeypot).toBe("spam");
  });
});

describe("pedido-pendiente · parseo defensivo", () => {
  it("acepta un pedido guardado válido", () => {
    expect(
      parsearPedidoPendiente(
        JSON.stringify({
          referencia: "ABC123",
          whatsappUrl: "https://wa.me/5491136951534?text=Hola",
        }),
      ),
    ).toEqual({
      referencia: "ABC123",
      whatsappUrl: "https://wa.me/5491136951534?text=Hola",
    });
  });

  it("rechaza JSON roto, referencias vacías y URLs ajenas a WhatsApp", () => {
    expect(parsearPedidoPendiente(null)).toBeNull();
    expect(parsearPedidoPendiente("{roto")).toBeNull();
    expect(
      parsearPedidoPendiente(
        JSON.stringify({ referencia: "", whatsappUrl: null }),
      ),
    ).toBeNull();
    expect(
      parsearPedidoPendiente(
        JSON.stringify({
          referencia: "ABC123",
          whatsappUrl: "https://evil.example/robo",
        }),
      ),
    ).toBeNull();
  });
});
