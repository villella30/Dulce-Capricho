/**
 * Registro único de claves de `site_content` con defaults, límites y
 * validación por clave. Lo reutilizan la lectura pública (con fallback a
 * defaults) y la action `actualizarSiteContent` (7.7a).
 *
 * Contrato: `docs/MODELO_DATOS.md` §2 (tabla `site_content`) y
 * `docs/CONTRATO_ACCIONES.md` §3. Sin acceso a `process.env`: los datos
 * comerciales salen de `site_content`.
 */

import {
  MAX_HERO_SLIDE_ALT_LENGTH,
  MAX_HERO_SLIDE_URL_LENGTH,
  MAX_HERO_SLIDES,
  MAX_HERO_SLIDES_JSON_LENGTH,
  MIN_HERO_SLIDES,
  SITE_CONTENT_VALUE_MAX_LENGTH,
} from "@/lib/constants";
import { normalizarTelefonoAR } from "@/lib/format";

/* -------------------------------------------------------------------------- */
/* Claves                                                                      */
/* -------------------------------------------------------------------------- */

export const SITE_CONTENT_KEYS = [
  "contact.whatsapp",
  "contact.instagram",
  "contact.zona_envio",
  "hero.title",
  "hero.slides",
  "nosotros.title",
  "nosotros.body",
  "contacto.texto",
  "footer.texto",
] as const;

export type SiteContentKey = (typeof SITE_CONTENT_KEYS)[number];

export function esSiteContentKey(valor: unknown): valor is SiteContentKey {
  return (
    typeof valor === "string" &&
    (SITE_CONTENT_KEYS as readonly string[]).includes(valor)
  );
}

/* -------------------------------------------------------------------------- */
/* Hero slides                                                                 */
/* -------------------------------------------------------------------------- */

export interface HeroSlide {
  url: string;
  alt: string;
}

export const PLACEHOLDER_MARKER = "[PENDIENTE]";

/**
 * Slide placeholder inicial mientras `public/hero/` no tenga fotos reales.
 * Apunta a una imagen placeholder existente del catálogo y el `alt` queda
 * marcado como `[PENDIENTE]` para no presentarla como foto real del Hero.
 */
export const HERO_PLACEHOLDER_IMAGE_URL = "/products/tortaEspecial-01.jpeg";
export const HERO_PLACEHOLDER_SLIDE: HeroSlide = {
  url: HERO_PLACEHOLDER_IMAGE_URL,
  alt: `${PLACEHOLDER_MARKER} Foto de ejemplo del carrusel (reemplazar por una foto real del Hero)`,
};
export const DEFAULT_HERO_SLIDES: readonly HeroSlide[] = [
  HERO_PLACEHOLDER_SLIDE,
];

const DEFAULT_HERO_SLIDES_JSON = JSON.stringify(DEFAULT_HERO_SLIDES);

/* -------------------------------------------------------------------------- */
/* Límites por clave                                                           */
/* -------------------------------------------------------------------------- */

export const SITE_CONTENT_LIMITS = {
  whatsapp: 30,
  instagram: 60,
  zonaEnvio: 120,
  heroTitle: 160,
  heroSlidesMin: MIN_HERO_SLIDES,
  heroSlidesMax: MAX_HERO_SLIDES,
  heroSlidesJson: MAX_HERO_SLIDES_JSON_LENGTH,
  heroSlideUrl: MAX_HERO_SLIDE_URL_LENGTH,
  heroSlideAlt: MAX_HERO_SLIDE_ALT_LENGTH,
  nosotrosTitle: 160,
  nosotrosBody: 4_000,
  contactoTexto: 4_000,
  footerTexto: 4_000,
  valueMax: SITE_CONTENT_VALUE_MAX_LENGTH,
} as const;

export const SITE_CONTENT_MAX_LENGTH_BY_KEY = {
  "contact.whatsapp": SITE_CONTENT_LIMITS.whatsapp,
  "contact.instagram": SITE_CONTENT_LIMITS.instagram,
  "contact.zona_envio": SITE_CONTENT_LIMITS.zonaEnvio,
  "hero.title": SITE_CONTENT_LIMITS.heroTitle,
  "hero.slides": SITE_CONTENT_LIMITS.heroSlidesJson,
  "nosotros.title": SITE_CONTENT_LIMITS.nosotrosTitle,
  "nosotros.body": SITE_CONTENT_LIMITS.nosotrosBody,
  "contacto.texto": SITE_CONTENT_LIMITS.contactoTexto,
  "footer.texto": SITE_CONTENT_LIMITS.footerTexto,
} as const satisfies Record<SiteContentKey, number>;

/* -------------------------------------------------------------------------- */
/* Defaults                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Defaults por clave, tal como se guardan en `site_content.value` (texto).
 * Datos confirmados: WhatsApp, Instagram y zona de envío. El resto queda
 * marcado `[PENDIENTE]` con copy de ejemplo en español rioplatense.
 */
export const SITE_CONTENT_DEFAULTS = {
  "contact.whatsapp": "+54 9 11 3695-1534",
  "contact.instagram": "@tortas.dulcecapricho",
  "contact.zona_envio": "Lomas de Zamora",
  "hero.title": "Un poquito de dulzura para cada momento",
  "hero.slides": DEFAULT_HERO_SLIDES_JSON,
  "nosotros.title": `${PLACEHOLDER_MARKER} Nuestra historia`,
  "nosotros.body": `${PLACEHOLDER_MARKER} Estamos terminando de escribir nuestra historia. Mientras tanto, mirá lo que hacemos en Instagram.`,
  "contacto.texto": `${PLACEHOLDER_MARKER} Estamos terminando de escribir este texto de presentación y atención. Por ahora, podés escribirnos por WhatsApp o Instagram.`,
  "footer.texto": `${PLACEHOLDER_MARKER} Texto de descripción del pie de página pendiente de confirmar.`,
} as const satisfies Record<SiteContentKey, string>;

/* -------------------------------------------------------------------------- */
/* Definiciones del registro                                                   */
/* -------------------------------------------------------------------------- */

export type SiteContentValueType = "text" | "phone" | "json";

export interface SiteContentKeyDefinition {
  readonly key: SiteContentKey;
  readonly tipo: SiteContentValueType;
  readonly etiqueta: string;
  readonly maxLength: number;
  readonly defaultValue: string;
  readonly multilinea: boolean;
  readonly placeholder: boolean;
}

export const SITE_CONTENT_DEFINITIONS: Record<
  SiteContentKey,
  SiteContentKeyDefinition
> = {
  "contact.whatsapp": {
    key: "contact.whatsapp",
    tipo: "phone",
    etiqueta: "WhatsApp",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["contact.whatsapp"],
    defaultValue: SITE_CONTENT_DEFAULTS["contact.whatsapp"],
    multilinea: false,
    placeholder: false,
  },
  "contact.instagram": {
    key: "contact.instagram",
    tipo: "text",
    etiqueta: "Instagram",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["contact.instagram"],
    defaultValue: SITE_CONTENT_DEFAULTS["contact.instagram"],
    multilinea: false,
    placeholder: false,
  },
  "contact.zona_envio": {
    key: "contact.zona_envio",
    tipo: "text",
    etiqueta: "Zona de envío",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["contact.zona_envio"],
    defaultValue: SITE_CONTENT_DEFAULTS["contact.zona_envio"],
    multilinea: false,
    placeholder: false,
  },
  "hero.title": {
    key: "hero.title",
    tipo: "text",
    etiqueta: "Título del Hero",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["hero.title"],
    defaultValue: SITE_CONTENT_DEFAULTS["hero.title"],
    multilinea: false,
    placeholder: false,
  },
  "hero.slides": {
    key: "hero.slides",
    tipo: "json",
    etiqueta: "Fotos del carrusel del Hero",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["hero.slides"],
    defaultValue: SITE_CONTENT_DEFAULTS["hero.slides"],
    multilinea: false,
    placeholder: true,
  },
  "nosotros.title": {
    key: "nosotros.title",
    tipo: "text",
    etiqueta: "Título de Nosotros",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["nosotros.title"],
    defaultValue: SITE_CONTENT_DEFAULTS["nosotros.title"],
    multilinea: false,
    placeholder: true,
  },
  "nosotros.body": {
    key: "nosotros.body",
    tipo: "text",
    etiqueta: "Texto de Nosotros",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["nosotros.body"],
    defaultValue: SITE_CONTENT_DEFAULTS["nosotros.body"],
    multilinea: true,
    placeholder: true,
  },
  "contacto.texto": {
    key: "contacto.texto",
    tipo: "text",
    etiqueta: "Texto de Contacto",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["contacto.texto"],
    defaultValue: SITE_CONTENT_DEFAULTS["contacto.texto"],
    multilinea: true,
    placeholder: true,
  },
  "footer.texto": {
    key: "footer.texto",
    tipo: "text",
    etiqueta: "Texto del Footer",
    maxLength: SITE_CONTENT_MAX_LENGTH_BY_KEY["footer.texto"],
    defaultValue: SITE_CONTENT_DEFAULTS["footer.texto"],
    multilinea: true,
    placeholder: true,
  },
};

/* -------------------------------------------------------------------------- */
/* Contenido tipado                                                            */
/* -------------------------------------------------------------------------- */

export interface SiteContent {
  "contact.whatsapp": string;
  "contact.instagram": string;
  "contact.zona_envio": string;
  "hero.title": string;
  "hero.slides": HeroSlide[];
  "nosotros.title": string;
  "nosotros.body": string;
  "contacto.texto": string;
  "footer.texto": string;
}

export interface SiteContentRow {
  key: string;
  value: string | null;
}

/* -------------------------------------------------------------------------- */
/* Parsing y validación                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Parsea y valida el JSON de `hero.slides`: array de 1 a 10 objetos con `url`
 * y `alt` (≤ 200 chars cada uno) y JSON ≤ 8000 chars. Devuelve `null` si es
 * inválido.
 */
export function parseHeroSlides(value: string): HeroSlide[] | null {
  if (typeof value !== "string") return null;
  if (value.length > SITE_CONTENT_LIMITS.heroSlidesJson) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }

  if (!Array.isArray(parsed)) return null;
  if (
    parsed.length < SITE_CONTENT_LIMITS.heroSlidesMin ||
    parsed.length > SITE_CONTENT_LIMITS.heroSlidesMax
  ) {
    return null;
  }

  const slides: HeroSlide[] = [];

  for (const item of parsed) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return null;
    }

    const registro = item as Record<string, unknown>;
    if (typeof registro.url !== "string" || typeof registro.alt !== "string") {
      return null;
    }

    const url = registro.url.trim();
    const alt = registro.alt.trim();

    if (url.length === 0 || url.length > SITE_CONTENT_LIMITS.heroSlideUrl) {
      return null;
    }
    if (alt.length > SITE_CONTENT_LIMITS.heroSlideAlt) return null;

    const esRutaLocal = url.startsWith("/") && !url.startsWith("//");
    const esHttp = /^https?:\/\//.test(url);
    if (!esRutaLocal && !esHttp) return null;

    slides.push({ url, alt });
  }

  return slides;
}

/** Serializa slides del Hero al JSON canónico guardado en `site_content`. */
export function serializarHeroSlides(slides: readonly HeroSlide[]): string {
  return JSON.stringify(
    slides.map((slide) => ({ url: slide.url, alt: slide.alt })),
  );
}

export type SiteContentValidationResult =
  | { ok: true; valor: string }
  | { ok: false; error: string };

/**
 * Valida y normaliza el valor de una clave de `site_content`.
 *
 * - Rechaza claves desconocidas.
 * - Aplica el límite de longitud de cada clave.
 * - `contact.whatsapp`: exige teléfono argentino válido y devuelve el formato
 *   canónico `+54 9 ...`.
 * - `hero.slides`: exige JSON con 1–10 slides válidos y devuelve el JSON
 *   canónico (sin espacios extra).
 * - Texto: devuelve el valor tal cual si respeta el límite.
 */
export function validarValorSiteContent(
  key: string,
  value: string,
): SiteContentValidationResult {
  if (!esSiteContentKey(key)) {
    return { ok: false, error: `La clave "${key}" no está registrada.` };
  }

  if (typeof value !== "string") {
    return { ok: false, error: "El valor tiene que ser texto." };
  }

  if (value.length > SITE_CONTENT_LIMITS.valueMax) {
    return {
      ok: false,
      error: `El valor supera el máximo de ${SITE_CONTENT_LIMITS.valueMax} caracteres.`,
    };
  }

  if (key === "contact.whatsapp") {
    if (value.length > SITE_CONTENT_LIMITS.whatsapp) {
      return {
        ok: false,
        error: `El WhatsApp no puede superar los ${SITE_CONTENT_LIMITS.whatsapp} caracteres.`,
      };
    }
    const normalizado = normalizarTelefonoAR(value);
    if (!normalizado) {
      return {
        ok: false,
        error: "Ingresá un teléfono argentino válido (por ejemplo, +54 9 11 3695-1534).",
      };
    }
    return { ok: true, valor: normalizado };
  }

  if (key === "hero.slides") {
    if (value.length > SITE_CONTENT_LIMITS.heroSlidesJson) {
      return {
        ok: false,
        error: `Las fotos del carrusel no pueden superar los ${SITE_CONTENT_LIMITS.heroSlidesJson} caracteres de JSON.`,
      };
    }
    const slides = parseHeroSlides(value);
    if (!slides) {
      return {
        ok: false,
        error:
          "Las fotos del carrusel tienen que ser una lista de 1 a 10 fotos con url y alt de hasta 200 caracteres.",
      };
    }
    const json = serializarHeroSlides(slides);
    if (json.length > SITE_CONTENT_LIMITS.heroSlidesJson) {
      return {
        ok: false,
        error: `Las fotos del carrusel no pueden superar los ${SITE_CONTENT_LIMITS.heroSlidesJson} caracteres de JSON.`,
      };
    }
    return { ok: true, valor: json };
  }

  const maxLength = SITE_CONTENT_MAX_LENGTH_BY_KEY[key];
  if (value.length > maxLength) {
    return {
      ok: false,
      error: `El texto no puede superar los ${maxLength} caracteres.`,
    };
  }

  return { ok: true, valor: value };
}

/* -------------------------------------------------------------------------- */
/* Lectura con fallback                                                        */
/* -------------------------------------------------------------------------- */

function construirContenido(
  raw: Record<SiteContentKey, string>,
): SiteContent {
  const slides =
    parseHeroSlides(raw["hero.slides"]) ??
    DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide }));

  return {
    "contact.whatsapp": raw["contact.whatsapp"],
    "contact.instagram": raw["contact.instagram"],
    "contact.zona_envio": raw["contact.zona_envio"],
    "hero.title": raw["hero.title"],
    "hero.slides": slides,
    "nosotros.title": raw["nosotros.title"],
    "nosotros.body": raw["nosotros.body"],
    "contacto.texto": raw["contacto.texto"],
    "footer.texto": raw["footer.texto"],
  };
}

/** Devuelve una copia nueva del contenido por defecto (sin mutar constantes). */
export function getDefaultContent(): SiteContent {
  return construirContenido({ ...SITE_CONTENT_DEFAULTS });
}

/**
 * Convierte filas `{ key, value }` de Supabase en `SiteContent`.
 * Claves desconocidas o valores inválidos se ignoran y caen al default.
 */
export function parseSiteContentRows(
  rows: readonly SiteContentRow[],
): SiteContent {
  const raw: Record<SiteContentKey, string> = { ...SITE_CONTENT_DEFAULTS };

  for (const row of rows) {
    if (!row || typeof row.key !== "string" || typeof row.value !== "string") {
      continue;
    }
    if (!esSiteContentKey(row.key)) continue;

    const resultado = validarValorSiteContent(row.key, row.value);
    if (resultado.ok) {
      raw[row.key] = resultado.valor;
    }
  }

  return construirContenido(raw);
}

/** Alias explícito de `parseSiteContentRows`. */
export function parseContent(rows: readonly SiteContentRow[]): SiteContent {
  return parseSiteContentRows(rows);
}

/** Indica si un texto es un placeholder marcado como `[PENDIENTE]`. */
export function esPlaceholderPendiente(
  valor: string | null | undefined,
): boolean {
  if (!valor) return false;
  return valor.trimStart().startsWith(PLACEHOLDER_MARKER);
}
