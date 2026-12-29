export type CodigoErrorAccion =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "PAYLOAD_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "INTERNAL_ERROR";

export interface DetalleValidacion {
  campo: string;
  motivo: string;
}

export interface ErrorAccion {
  code: CodigoErrorAccion;
  message: string;
  details?: DetalleValidacion[];
}

export type ResultadoAccion<T> =
  | { ok: true; data: T }
  | { ok: false; error: ErrorAccion };
