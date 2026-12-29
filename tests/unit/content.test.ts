import { describe, expect, it } from "vitest";

import {
  DEFAULT_HERO_SLIDES,
  HERO_PLACEHOLDER_IMAGE_URL,
  PLACEHOLDER_MARKER,
  SITE_CONTENT_DEFAULTS,
  SITE_CONTENT_DEFINITIONS,
  SITE_CONTENT_KEYS,
  SITE_CONTENT_LIMITS,
  SITE_CONTENT_MAX_LENGTH_BY_KEY,
  esPlaceholderPendiente,
  esSiteContentKey,
  getDefaultContent,
  parseContent,
  parseHeroSlides,
  parseSiteContentRows,
  serializarHeroSlides,
  validarValorSiteContent,
  type HeroSlide,
  type SiteContentKey,
} from "@/lib/content";

describe("content · registro de claves y defaults", () => {
  it("registra las nueve claves del contrato", () => {
    expect(SITE_CONTENT_KEYS).toEqual([
      "contact.whatsapp",
      "contact.instagram",
      "contact.zona_envio",
      "hero.title",
      "hero.slides",
      "nosotros.title",
      "nosotros.body",
      "contacto.texto",
      "footer.texto",
    ]);
    expect(Object.keys(SITE_CONTENT_DEFINITIONS)).toHaveLength(9);
  });

  it("reconoce claves conocidas y rechaza desconocidas", () => {
    expect(esSiteContentKey("contact.whatsapp")).toBe(true);
    expect(esSiteContentKey("hero.slides")).toBe(true);
    expect(esSiteContentKey("contact.whatsapp_extra")).toBe(false);
    expect(esSiteContentKey("")).toBe(false);
    expect(esSiteContentKey(null)).toBe(false);
  });

  it("usa los datos comerciales confirmados como defaults", () => {
    const contenido = getDefaultContent();
    expect(contenido["contact.whatsapp"]).toBe("+54 9 11 3695-1534");
    expect(contenido["contact.instagram"]).toBe("@tortas.dulcecapricho");
    expect(contenido["contact.zona_envio"]).toBe("Lomas de Zamora");
    expect(contenido["hero.title"]).toBe(
      "Un poquito de dulzura para cada momento",
    );
  });

  it("marca los textos sin confirmar con [PENDIENTE]", () => {
    for (const clave of [
      "nosotros.title",
      "nosotros.body",
      "contacto.texto",
      "footer.texto",
    ] as const) {
      expect(SITE_CONTENT_DEFAULTS[clave].startsWith(PLACEHOLDER_MARKER)).toBe(
        true,
      );
      expect(esPlaceholderPendiente(SITE_CONTENT_DEFAULTS[clave])).toBe(true);
    }
    expect(esPlaceholderPendiente(SITE_CONTENT_DEFAULTS["hero.title"])).toBe(
      false,
    );
    expect(esPlaceholderPendiente("")).toBe(false);
    expect(esPlaceholderPendiente(null)).toBe(false);
  });

  it("el slide default del Hero es un placeholder válido", () => {
    const slides = getDefaultContent()["hero.slides"];
    expect(slides).toHaveLength(1);
    expect(slides[0].url).toBe(HERO_PLACEHOLDER_IMAGE_URL);
    expect(slides[0].url.length).toBeLessThanOrEqual(
      SITE_CONTENT_LIMITS.heroSlideUrl,
    );
    expect(slides[0].alt.length).toBeLessThanOrEqual(
      SITE_CONTENT_LIMITS.heroSlideAlt,
    );
    expect(esPlaceholderPendiente(slides[0].alt)).toBe(true);
    expect(DEFAULT_HERO_SLIDES).toHaveLength(1);
    expect(SITE_CONTENT_DEFAULTS["hero.slides"].length).toBeLessThanOrEqual(
      SITE_CONTENT_LIMITS.heroSlidesJson,
    );
  });

  it("devuelve copias nuevas en getDefaultContent", () => {
    const primero = getDefaultContent();
    primero["hero.slides"][0].url = "/modificada.jpg";
    primero["contact.instagram"] = "@mutado";

    const segundo = getDefaultContent();
    expect(segundo["hero.slides"][0].url).toBe(HERO_PLACEHOLDER_IMAGE_URL);
    expect(segundo["contact.instagram"]).toBe("@tortas.dulcecapricho");
  });
});

describe("content · validación por clave", () => {
  it("rechaza claves desconocidas", () => {
    const resultado = validarValorSiteContent("otra.clave", "valor");
    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(resultado.error).toContain("no está registrada");
    }
  });

  it("acepta texto dentro del límite y rechaza si lo excede", () => {
    const clavesDeTexto = [
      ["hero.title", 160],
      ["nosotros.title", 160],
      ["nosotros.body", 4000],
      ["contacto.texto", 4000],
      ["footer.texto", 4000],
      ["contact.instagram", 60],
      ["contact.zona_envio", 120],
    ] as const;

    for (const [clave, max] of clavesDeTexto) {
      expect(SITE_CONTENT_MAX_LENGTH_BY_KEY[clave]).toBe(max);
      const ok = validarValorSiteContent(clave, "a".repeat(max));
      expect(ok.ok).toBe(true);

      const excedido = validarValorSiteContent(clave, "a".repeat(max + 1));
      expect(excedido.ok).toBe(false);
    }
  });

  it("valida y normaliza el teléfono de WhatsApp", () => {
    const canonico = validarValorSiteContent(
      "contact.whatsapp",
      "+54 9 11 3695-1534",
    );
    expect(canonico).toEqual({ ok: true, valor: "+54 9 11 3695-1534" });

    const normalizado = validarValorSiteContent(
      "contact.whatsapp",
      "11 3695-1534",
    );
    expect(normalizado).toEqual({ ok: true, valor: "+54 9 11 3695-1534" });

    expect(validarValorSiteContent("contact.whatsapp", "abc").ok).toBe(false);
    expect(
      validarValorSiteContent("contact.whatsapp", "1".repeat(31)).ok,
    ).toBe(false);
  });

  it("valida el JSON de hero.slides", () => {
    const valido = JSON.stringify([
      { url: "/hero/foto-1.jpg", alt: "Torta de chocolate" },
      { url: "https://cdn.example.com/foto-2.jpg", alt: "Torta frutal" },
    ]);
    expect(validarValorSiteContent("hero.slides", valido)).toEqual({
      ok: true,
      valor: valido,
    });

    const conEspacios = '[{ "url": " /a.jpg ", "alt": " Foto " }]';
    expect(validarValorSiteContent("hero.slides", conEspacios)).toEqual({
      ok: true,
      valor: '[{"url":"/a.jpg","alt":"Foto"}]',
    });
  });

  it("rechaza hero.slides inválido, vacío, fuera de rango o con campos inválidos", () => {
    const casosInvalidos = [
      "no es json",
      "{}",
      "[]",
      JSON.stringify([{ url: "", alt: "x" }]),
      JSON.stringify([{ url: "/a.jpg" }]),
      JSON.stringify([{ alt: "x" }]),
      JSON.stringify([{ url: "/a.jpg", alt: 123 }]),
      JSON.stringify([{ url: "javascript:alert(1)", alt: "x" }]),
      JSON.stringify([{ url: `/${"a".repeat(200)}`, alt: "x" }]),
      JSON.stringify([{ url: "/a.jpg", alt: "a".repeat(201) }]),
      JSON.stringify(
        Array.from({ length: 11 }, (_, i) => ({
          url: `/hero/${i}.jpg`,
          alt: "foto",
        })),
      ),
      `${" ".repeat(8001)}${JSON.stringify([{ url: "/a.jpg", alt: "x" }])}`,
    ];

    for (const valor of casosInvalidos) {
      const resultado = validarValorSiteContent("hero.slides", valor);
      expect(resultado.ok).toBe(false);
    }
  });

  it("parsea y serializa slides del Hero de forma canónica", () => {
    const slides: HeroSlide[] = [
      { url: "/hero/a.jpg", alt: "A" },
      { url: "/hero/b.jpg", alt: "B" },
    ];
    const json = serializarHeroSlides(slides);
    expect(parseHeroSlides(json)).toEqual(slides);
    expect(parseHeroSlides("no es json")).toBeNull();
    expect(parseHeroSlides("[]")).toBeNull();
  });
});

describe("content · lectura de filas con fallback", () => {
  it("sin filas devuelve los defaults completos", () => {
    const contenido = parseSiteContentRows([]);
    expect(contenido).toEqual(getDefaultContent());
  });

  it("aplica filas válidas sobre los defaults", () => {
    const slides = JSON.stringify([{ url: "/hero/real.jpg", alt: "Real" }]);
    const contenido = parseSiteContentRows([
      { key: "contact.instagram", value: "@otra.cuenta" },
      { key: "hero.title", value: "Título nuevo" },
      { key: "contact.whatsapp", value: "11 3695-1534" },
      { key: "hero.slides", value: slides },
      { key: "footer.texto", value: "Texto del footer" },
    ]);

    expect(contenido["contact.instagram"]).toBe("@otra.cuenta");
    expect(contenido["hero.title"]).toBe("Título nuevo");
    expect(contenido["contact.whatsapp"]).toBe("+54 9 11 3695-1534");
    expect(contenido["hero.slides"]).toEqual([
      { url: "/hero/real.jpg", alt: "Real" },
    ]);
    expect(contenido["footer.texto"]).toBe("Texto del footer");
    expect(contenido["contact.zona_envio"]).toBe("Lomas de Zamora");
  });

  it("ignora claves desconocidas, valores nulos e inválidos con fallback a default", () => {
    const contenido = parseSiteContentRows([
      { key: "clave.desconocida", value: "x" },
      { key: "contact.whatsapp", value: "no-es-telefono" },
      { key: "hero.title", value: "a".repeat(161) },
      { key: "hero.slides", value: "roto" },
      { key: "nosotros.body", value: null },
    ]);

    const defaults = getDefaultContent();
    expect(contenido).toEqual(defaults);
    expect(
      (contenido as unknown as Record<string, unknown>)["clave.desconocida"],
    ).toBeUndefined();
  });

  it("parseContent es equivalente a parseSiteContentRows", () => {
    const filas = [{ key: "hero.title", value: "Otro título" }];
    expect(parseContent(filas)).toEqual(parseSiteContentRows(filas));
  });

  it("los límites por clave cubren todas las claves", () => {
    for (const clave of SITE_CONTENT_KEYS) {
      expect(typeof SITE_CONTENT_MAX_LENGTH_BY_KEY[clave as SiteContentKey]).toBe(
        "number",
      );
      expect(SITE_CONTENT_MAX_LENGTH_BY_KEY[clave]).toBeGreaterThan(0);
    }
  });
});
