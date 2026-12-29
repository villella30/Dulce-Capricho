import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

const globalsCss = readFileSync(
  new URL("../../src/app/globals.css", import.meta.url),
  "utf8",
);

describe("utilidades base", () => {
  it("cn combina clases y resuelve conflictos de Tailwind", () => {
    expect(cn("flex", false && "hidden", "items-center")).toBe("flex items-center");
    expect(cn("p-2", "p-4")).toBe("p-4");
  });
});

describe("tokens de diseño de marca", () => {
  it.each([
    ["crema", "#fff9ef"],
    ["rosa pastel", "#e9bfc0"],
    ["chocolate", "#542313"],
    ["rosa frutilla", "#d96f75"],
    ["blanco", "#ffffff"],
    ["marrón tinta", "#38251f"],
  ])("define el color %s en globals.css", (_nombre, hex) => {
    expect(globalsCss.toLowerCase()).toContain(hex);
  });

  it("declara Fraunces y DM Sans como familias tipográficas", () => {
    expect(globalsCss).toContain("--font-fraunces");
    expect(globalsCss).toContain("--font-dm-sans");
    expect(globalsCss).toContain("--font-display");
    expect(globalsCss).toContain("--font-sans");
  });
});
