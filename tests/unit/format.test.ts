import { describe, expect, it } from "vitest";

import {
  PRECIO_A_CONSULTAR,
  esFechaFuturaEnArgentina,
  esTelefonoArgentinoValido,
  fechaMinimaPedidoEnArgentina,
  formatearFechaCortaEsAR,
  formatearFechaEsAR,
  formatearPrecioARS,
  formatearTelefonoWhatsApp,
  hoyEnArgentina,
  normalizarTelefonoAR,
  parseFechaIso,
} from "@/lib/format";

describe("format · precios ARS", () => {
  it("formatea enteros con separador de miles y sin decimales", () => {
    expect(formatearPrecioARS(0)).toBe("$ 0");
    expect(formatearPrecioARS(12000)).toBe("$ 12.000");
    expect(formatearPrecioARS(1234567)).toBe("$ 1.234.567");
  });

  it("formatea con decimales solo cuando el precio los tiene", () => {
    expect(formatearPrecioARS(12000.5)).toBe("$ 12.000,50");
    expect(formatearPrecioARS(1234567.89)).toBe("$ 1.234.567,89");
  });

  it("muestra 'Precio a consultar' cuando no hay precio o es inválido", () => {
    expect(formatearPrecioARS(null)).toBe(PRECIO_A_CONSULTAR);
    expect(formatearPrecioARS(null)).toBe("Precio a consultar");
    expect(formatearPrecioARS(Number.NaN)).toBe(PRECIO_A_CONSULTAR);
    expect(formatearPrecioARS(-10)).toBe(PRECIO_A_CONSULTAR);
  });
});

describe("format · fechas es-AR", () => {
  it("formatea fecha larga sin desfase de zona horaria", () => {
    expect(formatearFechaEsAR("2026-01-05")).toBe("lunes 5 de enero de 2026");
    expect(formatearFechaEsAR("2026-01-01")).toBe("jueves 1 de enero de 2026");
    expect(formatearFechaEsAR("2026-01-01")).not.toContain("2025");
  });

  it("formatea fecha corta dd/mm/aaaa sin desfase", () => {
    expect(formatearFechaCortaEsAR("2026-01-01")).toBe("01/01/2026");
    expect(formatearFechaCortaEsAR("2026-12-31")).toBe("31/12/2026");
  });

  it("rechaza fechas con formato o calendario inválido", () => {
    expect(parseFechaIso("2026-02-30")).toBeNull();
    expect(parseFechaIso("2026-13-01")).toBeNull();
    expect(parseFechaIso("05/01/2026")).toBeNull();
    expect(formatearFechaEsAR("2026-02-30")).toBe("");
    expect(formatearFechaCortaEsAR("invalida")).toBe("");
  });

  it("calcula el día actual en America/Argentina/Buenos_Aires", () => {
    // 01:00 UTC del 6 de enero = 22:00 del 5 de enero en Argentina.
    expect(hoyEnArgentina(new Date("2026-01-06T01:00:00Z"))).toBe("2026-01-05");
    expect(hoyEnArgentina(new Date("2026-01-06T15:00:00Z"))).toBe("2026-01-06");
  });

  it("calcula la fecha mínima de pedido como mañana en Argentina", () => {
    const referencia = new Date("2026-01-05T15:00:00Z"); // 12:00 ART
    expect(fechaMinimaPedidoEnArgentina(referencia)).toBe("2026-01-06");

    // 01:00 UTC del 6/1 todavía es 5/1 en Argentina: mañana es el 6/1.
    expect(
      fechaMinimaPedidoEnArgentina(new Date("2026-01-06T01:00:00Z")),
    ).toBe("2026-01-06");

    // Fin de mes y de año.
    expect(
      fechaMinimaPedidoEnArgentina(new Date("2026-01-31T15:00:00Z")),
    ).toBe("2026-02-01");
    expect(
      fechaMinimaPedidoEnArgentina(new Date("2026-12-31T15:00:00Z")),
    ).toBe("2027-01-01");
  });

  it("considera futura solo una fecha posterior a hoy en Argentina", () => {
    const referencia = new Date("2026-01-05T15:00:00Z"); // 12:00 ART
    expect(esFechaFuturaEnArgentina("2026-01-04", referencia)).toBe(false);
    expect(esFechaFuturaEnArgentina("2026-01-05", referencia)).toBe(false);
    expect(esFechaFuturaEnArgentina("2026-01-06", referencia)).toBe(true);
    expect(esFechaFuturaEnArgentina("2026-02-30", referencia)).toBe(false);
    expect(esFechaFuturaEnArgentina("no-es-fecha", referencia)).toBe(false);

    // 01:00 UTC del 6/1 todavía es 5/1 en Argentina: el 6/1 sigue siendo futuro.
    const referenciaTardeUtc = new Date("2026-01-06T01:00:00Z");
    expect(esFechaFuturaEnArgentina("2026-01-06", referenciaTardeUtc)).toBe(true);
  });
});

describe("format · teléfonos argentinos", () => {
  it.each([
    ["+54 9 11 3695-1534", "+54 9 11 3695-1534"],
    ["5491136951534", "+54 9 11 3695-1534"],
    ["54 9 11 3695-1534", "+54 9 11 3695-1534"],
    ["54 11 3695-1534", "+54 9 11 3695-1534"],
    ["11 3695-1534", "+54 9 11 3695-1534"],
    ["1136951534", "+54 9 11 3695-1534"],
    ["011 3695-1534", "+54 9 11 3695-1534"],
    ["0054 9 11 3695-1534", "+54 9 11 3695-1534"],
    ["9 11 3695-1534", "+54 9 11 3695-1534"],
    ["11 15 3695-1534", "+54 9 11 3695-1534"],
    ["+54 9 351 123-4567", "+54 9 351 123-4567"],
    ["351 123-4567", "+54 9 351 123-4567"],
    ["221 555-1234", "+54 9 221 555-1234"],
  ])("normaliza %s → %s", (entrada, esperado) => {
    expect(normalizarTelefonoAR(entrada)).toBe(esperado);
    expect(esTelefonoArgentinoValido(entrada)).toBe(true);
  });

  it.each([
    "",
    "   ",
    "abc",
    "12345",
    "3695-1534",
    "11 3695-153",
    "0000000000",
    "1".repeat(31),
  ])("rechaza teléfono inválido: %j", (entrada) => {
    expect(normalizarTelefonoAR(entrada)).toBeNull();
    expect(esTelefonoArgentinoValido(entrada)).toBe(false);
  });

  it("devuelve solo dígitos para wa.me", () => {
    expect(formatearTelefonoWhatsApp("+54 9 11 3695-1534")).toBe(
      "5491136951534",
    );
    expect(formatearTelefonoWhatsApp("11 3695-1534")).toBe("5491136951534");
    expect(formatearTelefonoWhatsApp("351 123-4567")).toBe("5493511234567");
    expect(formatearTelefonoWhatsApp("abc")).toBe("");
  });
});
