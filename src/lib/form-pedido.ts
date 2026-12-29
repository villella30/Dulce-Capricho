import {
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  MIN_NAME_LENGTH,
  type FulfillmentMethod,
} from "@/lib/constants";
import {
  esFechaFuturaEnArgentina,
  normalizarTelefonoAR,
  parseFechaIso,
} from "@/lib/format";
import type { DetalleValidacion } from "@/types/acciones";
import type { CrearPedidoInput } from "@/lib/validations/pedido";

export type CampoPedido =
  | "nombre"
  | "telefono"
  | "email"
  | "fechaDeseada"
  | "fulfillment"
  | "observaciones";

export type ErroresCampoPedido = Partial<Record<CampoPedido, string>>;

export interface ValoresFormPedido {
  nombre: string;
  telefono: string;
  email: string;
  fechaDeseada: string;
  fulfillment: "" | FulfillmentMethod;
  observaciones: string;
  honeypot: string;
}

export type PayloadCrearPedido = CrearPedidoInput & {
  honeypot?: string;
};

export const CAMPOS_PEDIDO: readonly CampoPedido[] = [
  "nombre",
  "telefono",
  "email",
  "fechaDeseada",
  "fulfillment",
  "observaciones",
];

export const VALORES_INICIALES_PEDIDO: ValoresFormPedido = {
  nombre: "",
  telefono: "",
  email: "",
  fechaDeseada: "",
  fulfillment: "",
  observaciones: "",
  honeypot: "",
};

const MENSAJE_NOMBRE = "Ingresá tu nombre y apellido.";
const MENSAJE_TELEFONO =
  "Ingresá un teléfono válido (con o sin código de área).";
const MENSAJE_EMAIL =
  "Revisá el email: tiene que tener formato nombre@dominio.com.";
const MENSAJE_FECHA_INVALIDA = "Elegí una fecha válida.";
const MENSAJE_FECHA_FUTURA = "Elegí una fecha futura.";
const MENSAJE_ENTREGA = "La forma de entrega no es válida.";
const MENSAJE_OBSERVACIONES = `Las observaciones no pueden superar los ${MAX_NOTES_LENGTH} caracteres.`;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ResultadoValidacionPedido {
  errores: ErroresCampoPedido;
  primerCampo: CampoPedido | null;
}

export function validarFormularioPedido(
  valores: ValoresFormPedido,
  referencia: Date = new Date(),
): ResultadoValidacionPedido {
  const errores: ErroresCampoPedido = {};

  const nombre = valores.nombre.trim();
  if (nombre.length < MIN_NAME_LENGTH) {
    errores.nombre = MENSAJE_NOMBRE;
  } else if (nombre.length > MAX_NAME_LENGTH) {
    errores.nombre = `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`;
  }

  const telefono = valores.telefono.trim();
  if (!normalizarTelefonoAR(telefono)) {
    errores.telefono = MENSAJE_TELEFONO;
  }

  const email = valores.email.trim();
  if (email.length > 0) {
    if (!EMAIL_REGEX.test(email)) {
      errores.email = MENSAJE_EMAIL;
    } else if (email.length > MAX_EMAIL_LENGTH) {
      errores.email = `El email no puede superar los ${MAX_EMAIL_LENGTH} caracteres.`;
    }
  }

  const fecha = valores.fechaDeseada.trim();
  if (!parseFechaIso(fecha)) {
    errores.fechaDeseada = MENSAJE_FECHA_INVALIDA;
  } else if (!esFechaFuturaEnArgentina(fecha, referencia)) {
    errores.fechaDeseada = MENSAJE_FECHA_FUTURA;
  }

  if (
    valores.fulfillment !== "" &&
    valores.fulfillment !== "envio" &&
    valores.fulfillment !== "retiro"
  ) {
    errores.fulfillment = MENSAJE_ENTREGA;
  }

  if (valores.observaciones.trim().length > MAX_NOTES_LENGTH) {
    errores.observaciones = MENSAJE_OBSERVACIONES;
  }

  const primerCampo =
    CAMPOS_PEDIDO.find((campo) => errores[campo] !== undefined) ?? null;

  return { errores, primerCampo };
}

const CAMPOS_SERVIDOR: Record<string, CampoPedido> = {
  "cliente.nombre": "nombre",
  "cliente.telefono": "telefono",
  "cliente.email": "email",
  fechaDeseada: "fechaDeseada",
  fulfillment: "fulfillment",
  observaciones: "observaciones",
};

export interface ErroresServidorMapeados {
  errores: ErroresCampoPedido;
  sinMapear: DetalleValidacion[];
}

export function mapearDetallesValidacion(
  detalles: readonly DetalleValidacion[] | undefined,
): ErroresServidorMapeados {
  const errores: ErroresCampoPedido = {};
  const sinMapear: DetalleValidacion[] = [];

  for (const detalle of detalles ?? []) {
    const campo = CAMPOS_SERVIDOR[detalle.campo];
    if (campo) {
      if (errores[campo] === undefined) errores[campo] = detalle.motivo;
    } else {
      sinMapear.push(detalle);
    }
  }

  return { errores, sinMapear };
}

export function construirPayloadPedido(
  valores: ValoresFormPedido,
  items: readonly { productoId: string; cantidad: number }[],
  idempotencyKey: string,
): PayloadCrearPedido {
  const email = valores.email.trim();
  const observaciones = valores.observaciones.trim();

  return {
    items: items.map((item) => ({
      productoId: item.productoId,
      cantidad: item.cantidad,
    })),
    cliente: {
      nombre: valores.nombre.trim(),
      telefono: valores.telefono.trim(),
      ...(email ? { email } : {}),
    },
    fechaDeseada: valores.fechaDeseada.trim(),
    ...(valores.fulfillment ? { fulfillment: valores.fulfillment } : {}),
    ...(observaciones ? { observaciones } : {}),
    idempotencyKey,
    honeypot: valores.honeypot,
  };
}
