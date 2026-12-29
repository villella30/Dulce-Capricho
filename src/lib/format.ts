/**
 * Helpers de formato y normalización para Argentina.
 *
 * - Precios en pesos (es-AR): `$ 12.000` / `$ 12.000,50`; sin precio → "Precio a consultar".
 * - Fechas `YYYY-MM-DD` sin desfase de zona horaria (se interpretan en UTC).
 * - Teléfonos argentinos normalizados a `+54 9 <área> <número>`.
 * - Fechas futuras evaluadas con la zona `America/Argentina/Buenos_Aires`.
 */

import {
  BUSINESS_TIMEZONE,
  MAX_PHONE_LENGTH,
  MIN_PHONE_LENGTH,
} from "@/lib/constants";

export const PRECIO_A_CONSULTAR = "Precio a consultar";

/* -------------------------------------------------------------------------- */
/* Precios                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Formatea un precio en pesos argentinos.
 *
 * - `null` (o valores inválidos/negativos, defensivo) → "Precio a consultar".
 * - Entero → sin decimales (`$ 12.000`).
 * - Con decimales → dos decimales (`$ 12.000,50`), separador de miles con punto.
 */
export function formatearPrecioARS(precio: number | null): string {
  if (precio === null || !Number.isFinite(precio) || precio < 0) {
    return PRECIO_A_CONSULTAR;
  }

  const tieneDecimales = !Number.isInteger(precio);
  const formateador = new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: tieneDecimales ? 2 : 0,
    maximumFractionDigits: 2,
  });

  return `$ ${formateador.format(precio)}`;
}

/* -------------------------------------------------------------------------- */
/* Fechas                                                                      */
/* -------------------------------------------------------------------------- */

export interface FechaISOComponentes {
  year: number;
  month: number;
  day: number;
}

const FORMATO_FECHA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parsea una fecha `YYYY-MM-DD` validando que sea una fecha real del calendario
 * (rechaza, por ejemplo, `2026-02-30`). Devuelve `null` si es inválida.
 */
export function parseFechaIso(fechaIso: string): FechaISOComponentes | null {
  const match = FORMATO_FECHA_ISO.exec(fechaIso);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const fecha = new Date(0);
  fecha.setUTCFullYear(year, month - 1, day);
  fecha.setUTCHours(0, 0, 0, 0);

  if (
    fecha.getUTCFullYear() !== year ||
    fecha.getUTCMonth() !== month - 1 ||
    fecha.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function fechaUtcDesdeComponentes(componentes: FechaISOComponentes): Date {
  const fecha = new Date(0);
  fecha.setUTCFullYear(componentes.year, componentes.month - 1, componentes.day);
  fecha.setUTCHours(0, 0, 0, 0);
  return fecha;
}

const FORMATO_DIA_SEMANA = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  timeZone: "UTC",
});

const FORMATO_DIA = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  timeZone: "UTC",
});

const FORMATO_MES = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  timeZone: "UTC",
});

const FORMATO_ANIO = new Intl.DateTimeFormat("es-AR", {
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Formatea una fecha `YYYY-MM-DD` como fecha larga en español rioplatense:
 * `"lunes 5 de enero de 2026"`. No hay desfase de zona horaria porque la fecha
 * se interpreta en UTC. Devuelve `""` si la fecha es inválida.
 */
export function formatearFechaEsAR(fechaIso: string): string {
  const componentes = parseFechaIso(fechaIso);
  if (!componentes) return "";

  const fecha = fechaUtcDesdeComponentes(componentes);
  const diaSemana = FORMATO_DIA_SEMANA.format(fecha);
  const dia = FORMATO_DIA.format(fecha);
  const mes = FORMATO_MES.format(fecha);
  const anio = FORMATO_ANIO.format(fecha);

  return `${diaSemana} ${dia} de ${mes} de ${anio}`;
}

/**
 * Formatea una fecha `YYYY-MM-DD` como `dd/mm/aaaa` (formato de la propuesta
 * de diseño). Devuelve `""` si la fecha es inválida.
 */
export function formatearFechaCortaEsAR(fechaIso: string): string {
  const componentes = parseFechaIso(fechaIso);
  if (!componentes) return "";

  const dia = String(componentes.day).padStart(2, "0");
  const mes = String(componentes.month).padStart(2, "0");

  return `${dia}/${mes}/${componentes.year}`;
}

const FORMATO_FECHA_ISO_BUENOS_AIRES = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Fecha actual (`YYYY-MM-DD`) en la zona `America/Argentina/Buenos_Aires`. */
export function hoyEnArgentina(referencia: Date = new Date()): string {
  return FORMATO_FECHA_ISO_BUENOS_AIRES.format(referencia);
}

/**
 * Fecha mínima (`YYYY-MM-DD`) para un pedido: el día siguiente al actual en
 * `America/Argentina/Buenos_Aires`. Se usa como `min` del input de fecha.
 */
export function fechaMinimaPedidoEnArgentina(
  referencia: Date = new Date(),
): string {
  const [year, month, day] = hoyEnArgentina(referencia)
    .split("-")
    .map(Number);
  const siguiente = new Date(Date.UTC(year, month - 1, day + 1));
  return siguiente.toISOString().slice(0, 10);
}

/**
 * Indica si `fechaIso` (`YYYY-MM-DD`) es una fecha real estrictamente posterior
 * al día de hoy en `America/Argentina/Buenos_Aires`.
 */
export function esFechaFuturaEnArgentina(
  fechaIso: string,
  referencia: Date = new Date(),
): boolean {
  if (!parseFechaIso(fechaIso)) return false;
  return fechaIso > hoyEnArgentina(referencia);
}

/* -------------------------------------------------------------------------- */
/* Teléfonos argentinos                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Códigos de área argentinos de 3 dígitos (los de 2 dígitos son solo 11 y los
 * restantes son de 4). Se usan únicamente para agrupar el número al mostrarlo.
 */
const CODIGOS_AREA_TRES_DIGITOS = new Set([
  "220", "221", "223", "230", "231", "233", "234", "235", "236", "237", "239",
  "261", "264", "266", "280", "290", "291", "292", "293", "294", "297", "298",
  "299",
  "341", "342", "343", "345", "346", "348", "349", "351", "352", "353", "354",
  "356", "357", "358", "360", "364", "370", "371", "372", "374", "375", "376",
  "377", "378", "379", "380", "381", "382", "383", "384", "385", "386", "387",
  "388", "389",
]);

function formatearNumeroNacionalAR(nacional: string): string {
  let codigoArea: string;
  let abonado: string;

  if (nacional.startsWith("11")) {
    codigoArea = "11";
    abonado = nacional.slice(2);
    return `${codigoArea} ${abonado.slice(0, 4)}-${abonado.slice(4)}`;
  }

  if (CODIGOS_AREA_TRES_DIGITOS.has(nacional.slice(0, 3))) {
    codigoArea = nacional.slice(0, 3);
    abonado = nacional.slice(3);
    return `${codigoArea} ${abonado.slice(0, 3)}-${abonado.slice(3)}`;
  }

  codigoArea = nacional.slice(0, 4);
  abonado = nacional.slice(4);
  return `${codigoArea} ${abonado.slice(0, 3)}-${abonado.slice(3)}`;
}

/**
 * Normaliza un teléfono argentino al formato canónico `+54 9 <área> <número>`
 * (por ejemplo `+54 9 11 3695-1534`).
 *
 * Acepta formatos comunes: `+54 9 11 3695-1534`, `5491136951534`,
 * `54 11 3695-1534`, `11 3695-1534`, `011 3695-1534`, `9 11 3695-1534`,
 * `0054 9 11 3695-1534` y el histórico `11 15 3695-1534`. Exige un número
 * nacional de 10 dígitos. Devuelve `null` si no es un teléfono argentino válido.
 */
export function normalizarTelefonoAR(telefono: string): string | null {
  if (typeof telefono !== "string") return null;

  const recortado = telefono.trim();
  if (recortado.length < MIN_PHONE_LENGTH || recortado.length > MAX_PHONE_LENGTH) {
    return null;
  }

  let digitos = recortado.replace(/\D/g, "");
  if (digitos.length === 0) return null;

  if (digitos.startsWith("00")) digitos = digitos.slice(2);
  if (digitos.startsWith("0")) digitos = digitos.slice(1);

  let nacional: string;

  if (digitos.startsWith("54") && digitos.length >= 12) {
    let resto = digitos.slice(2);
    if (resto.startsWith("9")) resto = resto.slice(1);
    nacional = resto;
  } else if (digitos.length === 11 && digitos.startsWith("9")) {
    nacional = digitos.slice(1);
  } else if (
    digitos.length === 12 &&
    digitos.startsWith("11") &&
    digitos.slice(2, 4) === "15"
  ) {
    nacional = `11${digitos.slice(4)}`;
  } else if (
    digitos.length === 12 &&
    CODIGOS_AREA_TRES_DIGITOS.has(digitos.slice(0, 3)) &&
    digitos.slice(3, 5) === "15"
  ) {
    nacional = `${digitos.slice(0, 3)}${digitos.slice(5)}`;
  } else {
    nacional = digitos;
  }

  if (!/^[1-9]\d{9}$/.test(nacional)) return null;

  return `+54 9 ${formatearNumeroNacionalAR(nacional)}`;
}

/** Indica si el texto puede normalizarse a un teléfono argentino válido. */
export function esTelefonoArgentinoValido(telefono: string): boolean {
  return normalizarTelefonoAR(telefono) !== null;
}

/**
 * Devuelve el número listo para `wa.me`: solo dígitos, con formato
 * internacional argentino (`5491136951534`). Devuelve `""` si es inválido.
 */
export function formatearTelefonoWhatsApp(telefono: string): string {
  const normalizado = normalizarTelefonoAR(telefono);
  if (!normalizado) return "";
  return normalizado.replace(/\D/g, "");
}
