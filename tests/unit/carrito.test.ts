import { describe, expect, it } from "vitest";

import {
  CARRITO_STORAGE_KEY,
  agregarItem,
  calcularSubtotalItem,
  calcularTotal,
  cambiarCantidad,
  contarUnidades,
  crearCarritoVacio,
  esIdempotencyKeyValida,
  generarIdempotencyKey,
  guardarCarrito,
  leerCarrito,
  quitarItem,
  restaurarItem,
  serializarCarrito,
  vaciarCarrito,
  type AlmacenamientoCarrito,
  type CarritoItem,
  type EstadoCarrito,
} from "@/lib/carrito";

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function crearStorage(inicial: Record<string, string> = {}) {
  const datos = new Map<string, string>(Object.entries(inicial));
  const storage: AlmacenamientoCarrito = {
    getItem: (key) => datos.get(key) ?? null,
    setItem: (key, value) => {
      datos.set(key, value);
    },
  };
  return { storage, datos };
}

function item(overrides: Partial<CarritoItem> = {}): CarritoItem {
  return {
    productoId: "prod-1",
    nombre: "Torta de chocolate",
    precio: 10000,
    imagenUrl: "/products/torta.jpeg",
    cantidad: 1,
    ...overrides,
  };
}

function estadoCon(items: CarritoItem[], key = generarIdempotencyKey()) {
  return { items, idempotencyKey: key } satisfies EstadoCarrito;
}

describe("carrito · idempotencyKey", () => {
  it("genera UUID v4 válidos", () => {
    const key = generarIdempotencyKey();
    expect(key).toMatch(UUID_V4);
    expect(esIdempotencyKeyValida(key)).toBe(true);
    expect(esIdempotencyKeyValida("no-es-uuid")).toBe(false);
    expect(esIdempotencyKeyValida("")).toBe(false);
    expect(esIdempotencyKeyValida(null)).toBe(false);
  });

  it("el carrito vacío arranca con una key válida", () => {
    const estado = crearCarritoVacio();
    expect(estado.items).toEqual([]);
    expect(estado.idempotencyKey).toMatch(UUID_V4);
  });
});

describe("carrito · persistencia en storage", () => {
  it("guarda y vuelve a leer items y key sin cambios", () => {
    const { storage } = crearStorage();
    const estado = estadoCon([
      item(),
      item({
        productoId: "prod-2",
        nombre: "Tarta frutal",
        precio: null,
        imagenUrl: null,
        cantidad: 3,
      }),
    ]);

    expect(guardarCarrito(storage, estado)).toBe(true);
    expect(leerCarrito(storage)).toEqual(estado);
  });

  it("sin storage o sin datos devuelve carrito vacío con key nueva válida", () => {
    const sinStorage = leerCarrito(null);
    expect(sinStorage.items).toEqual([]);
    expect(sinStorage.idempotencyKey).toMatch(UUID_V4);

    const { storage } = crearStorage();
    const vacio = leerCarrito(storage);
    expect(vacio.items).toEqual([]);
    expect(vacio.idempotencyKey).toMatch(UUID_V4);
  });

  it("tolera JSON roto o formas inválidas", () => {
    for (const valor of ["{roto", "null", "[]", '"texto"', "42"]) {
      const { storage } = crearStorage({ [CARRITO_STORAGE_KEY]: valor });
      const leido = leerCarrito(storage);
      expect(leido.items).toEqual([]);
      expect(leido.idempotencyKey).toMatch(UUID_V4);
    }
  });

  it("sanea items corruptos, duplicados, cantidades y el tope de 20 líneas", () => {
    const itemsRaw = [
      item({ productoId: "a", cantidad: 2 }),
      item({ productoId: "a", cantidad: 5000 }),
      { productoId: "sin-nombre", nombre: "", precio: 10, cantidad: 1 },
      { productoId: "precio-negativo", nombre: "X", precio: -1, cantidad: 1 },
      { productoId: "cantidad-invalida", nombre: "Y", precio: 1, cantidad: "dos" },
      ...Array.from({ length: 25 }, (_, i) =>
        item({ productoId: `prod-${i + 1}`, nombre: `Producto ${i + 1}` }),
      ),
    ];
    const { storage } = crearStorage({
      [CARRITO_STORAGE_KEY]: JSON.stringify({
        items: itemsRaw,
        idempotencyKey: "key-invalida",
      }),
    });

    const leido = leerCarrito(storage);
    expect(leido.idempotencyKey).toMatch(UUID_V4);
    expect(leido.items).toHaveLength(20);
    expect(leido.items[0].productoId).toBe("a");
    expect(leido.items[0].cantidad).toBe(999);
    expect(leido.items.some((i) => i.productoId === "sin-nombre")).toBe(false);
    expect(leido.items.some((i) => i.productoId === "precio-negativo")).toBe(
      false,
    );
    expect(leido.items.some((i) => i.productoId === "cantidad-invalida")).toBe(
      false,
    );
  });

  it("conserva la key guardada si es válida", () => {
    const key = generarIdempotencyKey();
    const { storage } = crearStorage({
      [CARRITO_STORAGE_KEY]: JSON.stringify({ items: [], idempotencyKey: key }),
    });
    expect(leerCarrito(storage).idempotencyKey).toBe(key);
  });

  it("devuelve false / carrito vacío si el storage lanza error", () => {
    const roto: AlmacenamientoCarrito = {
      getItem: () => {
        throw new Error("bloqueado");
      },
      setItem: () => {
        throw new Error("bloqueado");
      },
    };

    expect(leerCarrito(roto).items).toEqual([]);
    expect(guardarCarrito(roto, crearCarritoVacio())).toBe(false);
    expect(guardarCarrito(null, crearCarritoVacio())).toBe(false);
  });

  it("serializa solo los campos del contrato", () => {
    const estado = estadoCon([item()]);
    const parsed = JSON.parse(serializarCarrito(estado));
    expect(Object.keys(parsed).sort()).toEqual(["idempotencyKey", "items"]);
    expect(Object.keys(parsed.items[0]).sort()).toEqual([
      "cantidad",
      "imagenUrl",
      "nombre",
      "precio",
      "productoId",
    ]);
  });
});

describe("carrito · operaciones", () => {
  it("agrega una línea nueva y suma cantidad si ya existe", () => {
    const base = crearCarritoVacio();

    const primero = agregarItem(base, {
      id: "prod-1",
      nombre: "Torta",
      precio: 10000,
      imagenUrl: "/a.jpg",
    });
    expect(primero.ok).toBe(true);
    if (!primero.ok) return;
    expect(primero.estado.items).toHaveLength(1);
    expect(primero.estado.items[0].cantidad).toBe(1);
    expect(primero.estado.idempotencyKey).toBe(base.idempotencyKey);

    const segundo = agregarItem(primero.estado, {
      id: "prod-1",
      nombre: "Torta actualizada",
      precio: 12000,
      imagenUrl: "/b.jpg",
    });
    expect(segundo.ok).toBe(true);
    if (!segundo.ok) return;
    expect(segundo.estado.items).toHaveLength(1);
    expect(segundo.estado.items[0]).toMatchObject({
      productoId: "prod-1",
      nombre: "Torta actualizada",
      precio: 12000,
      imagenUrl: "/b.jpg",
      cantidad: 2,
    });
    expect(primero.estado.items[0].cantidad).toBe(1);
  });

  it("respeta el tope de 20 líneas distintas", () => {
    const items = Array.from({ length: 20 }, (_, i) =>
      item({ productoId: `prod-${i + 1}`, nombre: `Producto ${i + 1}` }),
    );
    const base = estadoCon(items);

    const resultado = agregarItem(base, {
      id: "prod-21",
      nombre: "Producto 21",
      precio: 100,
    });

    expect(resultado.ok).toBe(false);
    if (resultado.ok) return;
    expect(resultado.motivo).toBe("LIMITE");
    expect(resultado.estado).toBe(base);
    expect(resultado.estado.items).toHaveLength(20);
  });

  it("clampea cantidades entre 1 y 999", () => {
    const base = estadoCon([item({ cantidad: 999 })]);
    const sumado = agregarItem(base, {
      id: "prod-1",
      nombre: "Torta",
      precio: 10000,
    });
    expect(sumado.ok).toBe(true);
    if (sumado.ok) expect(sumado.estado.items[0].cantidad).toBe(999);

    expect(cambiarCantidad(base, "prod-1", 0).items[0].cantidad).toBe(1);
    expect(cambiarCantidad(base, "prod-1", 5000).items[0].cantidad).toBe(999);
    expect(cambiarCantidad(base, "prod-1", Number.NaN).items[0].cantidad).toBe(
      999,
    );
    expect(cambiarCantidad(base, "inexistente", 2)).toBe(base);
  });

  it("quita un ítem sin tocar la key si quedan otros", () => {
    const key = generarIdempotencyKey();
    const base = estadoCon(
      [item({ productoId: "a" }), item({ productoId: "b" })],
      key,
    );
    const resultado = quitarItem(base, "a");
    expect(resultado.items).toHaveLength(1);
    expect(resultado.items[0].productoId).toBe("b");
    expect(resultado.idempotencyKey).toBe(key);
    expect(quitarItem(base, "inexistente")).toBe(base);
  });

  it("renueva la key al quitar el último ítem y al vaciar el carrito", () => {
    const key = generarIdempotencyKey();
    const base = estadoCon([item()], key);

    const ultimoQuitado = quitarItem(base, "prod-1");
    expect(ultimoQuitado.items).toEqual([]);
    expect(ultimoQuitado.idempotencyKey).not.toBe(key);
    expect(ultimoQuitado.idempotencyKey).toMatch(UUID_V4);

    const vaciado = vaciarCarrito();
    expect(vaciado.items).toEqual([]);
    expect(vaciado.idempotencyKey).not.toBe(key);
    expect(vaciado.idempotencyKey).toMatch(UUID_V4);
  });

  it("calcula el subtotal de una línea (null si el precio es a consultar)", () => {
    expect(calcularSubtotalItem(item({ precio: 10000, cantidad: 3 }))).toBe(
      30000,
    );
    expect(calcularSubtotalItem(item({ precio: 1500.5, cantidad: 2 }))).toBe(
      3001,
    );
    expect(calcularSubtotalItem(item({ precio: null, cantidad: 2 }))).toBeNull();
  });

  it("restaura un ítem quitado en su posición original sin duplicar", () => {
    const key = generarIdempotencyKey();
    const a = item({ productoId: "a", nombre: "A" });
    const b = item({ productoId: "b", nombre: "B" });
    const c = item({ productoId: "c", nombre: "C" });
    const base = estadoCon([a, c], key);

    const restaurado = restaurarItem(base, b, 1);
    expect(restaurado.items.map((i) => i.productoId)).toEqual(["a", "b", "c"]);
    expect(restaurado.idempotencyKey).toBe(key);

    const conExistente = restaurarItem(
      estadoCon([item({ productoId: "a", cantidad: 2 })]),
      item({ productoId: "a", cantidad: 3 }),
    );
    expect(conExistente.items).toHaveLength(1);
    expect(conExistente.items[0].cantidad).toBe(5);

    const tope = estadoCon(
      Array.from({ length: 20 }, (_, i) =>
        item({ productoId: `prod-${i}`, nombre: `P${i}` }),
      ),
    );
    expect(restaurarItem(tope, item({ productoId: "nuevo" }))).toBe(tope);
  });

  it("cuenta unidades y calcula el total (null si algún precio es a consultar)", () => {
    expect(contarUnidades([])).toBe(0);
    expect(calcularTotal([])).toBe(0);

    const items = [
      item({ cantidad: 2, precio: 1500.5 }),
      item({ productoId: "b", cantidad: 3, precio: 100 }),
    ];
    expect(contarUnidades(items)).toBe(5);
    expect(calcularTotal(items)).toBe(3301);

    const conConsultar = [...items, item({ productoId: "c", precio: null })];
    expect(calcularTotal(conConsultar)).toBeNull();
  });
});
