"use client";

import {
  type FormEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  CircleAlert,
  Info,
  LoaderCircle,
  MessageCircle,
} from "lucide-react";

import { useMontado } from "@/hooks/useMontado";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { crearPedido } from "@/actions/pedidos";
import { fechaMinimaPedidoEnArgentina } from "@/lib/format";
import {
  CAMPOS_PEDIDO,
  VALORES_INICIALES_PEDIDO,
  construirPayloadPedido,
  mapearDetallesValidacion,
  validarFormularioPedido,
  type CampoPedido,
  type ErroresCampoPedido,
  type ValoresFormPedido,
} from "@/lib/form-pedido";
import {
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_PHONE_LENGTH,
  MIN_NAME_LENGTH,
  MIN_PHONE_LENGTH,
  type FulfillmentMethod,
} from "@/lib/constants";
import type { CodigoErrorAccion } from "@/types/acciones";
import type { CrearPedidoData } from "@/types/pedidos";
import { cn } from "cn";

interface FormPedidoProps {
  items: readonly { productoId: string; cantidad: number }[];
  idempotencyKey: string;
  zonaEnvio: string;
  onExito: (data: CrearPedidoData) => void;
}

interface ErrorGeneral {
  message: string;
  code?: CodigoErrorAccion | "NETWORK";
}

function MensajeError({ id, children }: { id: string; children: string }) {
  return (
    <p
      id={id}
      className="mt-1.5 flex items-start gap-1.5 text-body-sm text-texto-error"
    >
      <CircleAlert
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0"
      />
      <span>{children}</span>
    </p>
  );
}

export function FormPedido({
  items,
  idempotencyKey,
  zonaEnvio,
  onExito,
}: FormPedidoProps) {
  const idBase = useId();
  const [valores, setValores] = useState<ValoresFormPedido>({
    ...VALORES_INICIALES_PEDIDO,
  });
  const [errores, setErrores] = useState<ErroresCampoPedido>({});
  const [errorGeneral, setErrorGeneral] = useState<ErrorGeneral | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [intento, setIntento] = useState(0);
  const montado = useMontado();
  const fechaMinima = montado ? fechaMinimaPedidoEnArgentina() : undefined;

  const refNombre = useRef<HTMLInputElement>(null);
  const refTelefono = useRef<HTMLInputElement>(null);
  const refEmail = useRef<HTMLInputElement>(null);
  const refFecha = useRef<HTMLInputElement>(null);
  const refFulfillment = useRef<HTMLInputElement>(null);
  const refObservaciones = useRef<HTMLTextAreaElement>(null);
  const refResumen = useRef<HTMLDivElement>(null);
  const intentoEnfocado = useRef(0);

  const idCampo = (campo: string) => `${idBase}-${campo}`;

  useEffect(() => {
    if (intento === 0 || intentoEnfocado.current === intento) return;
    intentoEnfocado.current = intento;

    const primerCampo =
      CAMPOS_PEDIDO.find((campo) => errores[campo] !== undefined) ?? null;

    switch (primerCampo) {
      case "nombre":
        refNombre.current?.focus();
        break;
      case "telefono":
        refTelefono.current?.focus();
        break;
      case "email":
        refEmail.current?.focus();
        break;
      case "fechaDeseada":
        refFecha.current?.focus();
        break;
      case "fulfillment":
        refFulfillment.current?.focus();
        break;
      case "observaciones":
        refObservaciones.current?.focus();
        break;
      default:
        if (errorGeneral) refResumen.current?.focus();
    }
  }, [intento, errores, errorGeneral]);

  function limpiarEstadoError() {
    setErrorGeneral(null);
  }

  function limpiarErrorCampo(campo: CampoPedido) {
    setErrores((actuales) => {
      if (actuales[campo] === undefined) return actuales;
      const siguientes = { ...actuales };
      delete siguientes[campo];
      return siguientes;
    });
    limpiarEstadoError();
  }

  function cambiarValor<K extends keyof ValoresFormPedido>(
    campo: K,
    valor: ValoresFormPedido[K],
  ) {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;

    setErrores({});
    setErrorGeneral(null);

    const validacion = validarFormularioPedido(valores);
    if (validacion.primerCampo) {
      setErrores(validacion.errores);
      setErrorGeneral({
        message: "Revisá los campos marcados para seguir.",
      });
      setIntento((actual) => actual + 1);
      return;
    }

    setEnviando(true);

    try {
      const payload = construirPayloadPedido(
        valores,
        items.map((item) => ({
          productoId: item.productoId,
          cantidad: item.cantidad,
        })),
        idempotencyKey,
      );
      const resultado = await crearPedido(payload);

      if (!resultado.ok) {
        if (
          resultado.error.code === "VALIDATION_ERROR" &&
          resultado.error.details?.length
        ) {
          const { errores: erroresServidor, sinMapear } =
            mapearDetallesValidacion(resultado.error.details);

          if (CAMPOS_PEDIDO.some((campo) => erroresServidor[campo])) {
            setErrores(erroresServidor);
            setErrorGeneral({
              message: "Revisá los campos marcados para seguir.",
            });
          } else {
            setErrorGeneral({
              message:
                sinMapear[0]?.motivo ?? resultado.error.message,
              code: resultado.error.code,
            });
          }
        } else {
          setErrorGeneral({
            message: resultado.error.message,
            code: resultado.error.code,
          });
        }

        setEnviando(false);
        setIntento((actual) => actual + 1);
        return;
      }

      onExito(resultado.data);
    } catch {
      setErrorGeneral({
        message:
          "No pudimos conectarnos. Revisá tu conexión y probá de nuevo.",
        code: "NETWORK",
      });
      setEnviando(false);
      setIntento((actual) => actual + 1);
    }
  }

  const revisarCarrito =
    errorGeneral?.code === "CONFLICT" ||
    errorGeneral?.code === "NOT_FOUND";

  const descripcionTelefono = errores.telefono
    ? `${idCampo("telefono-ayuda")} ${idCampo("telefono-error")}`
    : idCampo("telefono-ayuda");

  const descripcionFecha = errores.fechaDeseada
    ? `${idCampo("fecha-ayuda")} ${idCampo("fecha-error")}`
    : idCampo("fecha-ayuda");

  const descripcionFulfillment = errores.fulfillment
    ? `${idCampo("fulfillment-ayuda")} ${idCampo("fulfillment-error")}`
    : idCampo("fulfillment-ayuda");

  const descripcionObservaciones = [
    idCampo("observaciones-contador"),
    idCampo("observaciones-ayuda"),
    ...(errores.observaciones ? [idCampo("observaciones-error")] : []),
  ].join(" ");

  return (
    <section
      aria-labelledby="datos-pedido-titulo"
      className="rounded-[16px] border border-borde-sutil bg-blanco p-5 sm:p-6 lg:p-8"
    >
      <h2
        id="datos-pedido-titulo"
        className="text-h3 text-texto-titulos"
      >
        Tus datos
      </h2>
      <p className="mt-2 text-body text-texto-cuerpo">
        Completá tus datos para registrar el pedido y coordinar la entrega.
      </p>

      <form noValidate onSubmit={manejarEnvio} className="mt-6">
        {errorGeneral && (
          <div
            ref={refResumen}
            role="alert"
            tabIndex={-1}
            className="focus-marca mb-6 flex gap-3 rounded-[12px] border border-texto-error bg-blanco p-4 text-body-sm text-texto-error"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0"
            />
            <div>
              <p className="font-semibold">{errorGeneral.message}</p>
              {revisarCarrito && (
                <a
                  href="#productos-carrito-titulo"
                  className="focus-marca mt-1 inline-flex rounded-sm font-semibold underline underline-offset-4"
                >
                  Revisar carrito
                </a>
              )}
            </div>
          </div>
        )}

        <div className="space-y-6">
          <div>
            <Label htmlFor={idCampo("nombre")} className="mb-1.5">
              Nombre y apellido
            </Label>
            <Input
              ref={refNombre}
              id={idCampo("nombre")}
              name="nombre"
              type="text"
              autoComplete="name"
              required
              minLength={MIN_NAME_LENGTH}
              maxLength={MAX_NAME_LENGTH}
              value={valores.nombre}
              onChange={(evento) => {
                cambiarValor("nombre", evento.target.value);
                limpiarErrorCampo("nombre");
              }}
              aria-invalid={errores.nombre ? "true" : undefined}
              aria-describedby={
                errores.nombre ? idCampo("nombre-error") : undefined
              }
            />
            {errores.nombre && (
              <MensajeError id={idCampo("nombre-error")}>
                {errores.nombre}
              </MensajeError>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <Label htmlFor={idCampo("telefono")} className="mb-1.5">
                Teléfono
              </Label>
              <Input
                ref={refTelefono}
                id={idCampo("telefono")}
                name="telefono"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                minLength={MIN_PHONE_LENGTH}
                maxLength={MAX_PHONE_LENGTH}
                placeholder="+54 9 11 0000-0000"
                value={valores.telefono}
                onChange={(evento) => {
                  cambiarValor("telefono", evento.target.value);
                  limpiarErrorCampo("telefono");
                }}
                aria-invalid={errores.telefono ? "true" : undefined}
                aria-describedby={descripcionTelefono}
              />
              <p
                id={idCampo("telefono-ayuda")}
                className="mt-1.5 text-body-sm text-texto-secundario"
              >
                Lo usamos para contactarte por WhatsApp.
              </p>
              {errores.telefono && (
                <MensajeError id={idCampo("telefono-error")}>
                  {errores.telefono}
                </MensajeError>
              )}
            </div>

            <div>
              <Label htmlFor={idCampo("email")} className="mb-1.5">
                Email{" "}
                <span className="font-normal text-texto-secundario">
                  (opcional)
                </span>
              </Label>
              <Input
                ref={refEmail}
                id={idCampo("email")}
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                maxLength={MAX_EMAIL_LENGTH}
                value={valores.email}
                onChange={(evento) => {
                  cambiarValor("email", evento.target.value);
                  limpiarErrorCampo("email");
                }}
                aria-invalid={errores.email ? "true" : undefined}
                aria-describedby={
                  errores.email ? idCampo("email-error") : undefined
                }
              />
              {errores.email && (
                <MensajeError id={idCampo("email-error")}>
                  {errores.email}
                </MensajeError>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor={idCampo("fechaDeseada")} className="mb-1.5">
              Fecha deseada
            </Label>
            <Input
              ref={refFecha}
              id={idCampo("fechaDeseada")}
              name="fechaDeseada"
              type="date"
              required
              min={fechaMinima}
              value={valores.fechaDeseada}
              onChange={(evento) => {
                cambiarValor("fechaDeseada", evento.target.value);
                limpiarErrorCampo("fechaDeseada");
              }}
              aria-invalid={errores.fechaDeseada ? "true" : undefined}
              aria-describedby={descripcionFecha}
              className="sm:max-w-xs"
            />
            <p
              id={idCampo("fecha-ayuda")}
              className="mt-1.5 text-body-sm text-texto-secundario"
            >
              Elegí una fecha futura. La disponibilidad y la anticipación las
              confirmamos al revisar tu pedido.
            </p>
            {errores.fechaDeseada && (
              <MensajeError id={idCampo("fecha-error")}>
                {errores.fechaDeseada}
              </MensajeError>
            )}
          </div>

          <fieldset
            aria-describedby={descripcionFulfillment}
            aria-invalid={errores.fulfillment ? "true" : undefined}
          >
            <legend className="mb-1.5 text-label font-medium text-texto-cuerpo">
              ¿Cómo lo querés recibir?{" "}
              <span className="font-normal text-texto-secundario">
                (opcional)
              </span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    value: "envio",
                    label: `Envío en ${zonaEnvio}`,
                  },
                  { value: "retiro", label: "Retiro" },
                ] satisfies { value: FulfillmentMethod; label: string }[]
              ).map((opcion) => {
                const seleccionado = valores.fulfillment === opcion.value;
                return (
                  <label
                    key={opcion.value}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border px-4 py-3 text-body-sm text-texto-cuerpo transition-colors duration-150 ease-marca hover:bg-rosa-pastel/40",
                      seleccionado
                        ? "border-2 border-chocolate bg-crema"
                        : "border-borde-control bg-superficie-base",
                    )}
                  >
                    <input
                      ref={
                        opcion.value === "envio" ? refFulfillment : undefined
                      }
                      type="radio"
                      name="fulfillment"
                      value={opcion.value}
                      checked={seleccionado}
                      onChange={() => {
                        cambiarValor("fulfillment", opcion.value);
                        limpiarErrorCampo("fulfillment");
                      }}
                      className="size-5 shrink-0 accent-chocolate"
                    />
                    <span>{opcion.label}</span>
                  </label>
                );
              })}
            </div>
            <p
              id={idCampo("fulfillment-ayuda")}
              className="mt-1.5 text-body-sm text-texto-secundario"
            >
              Si no elegís, lo coordinamos por WhatsApp.
            </p>
            {valores.fulfillment !== "" && (
              <button
                type="button"
                onClick={() => {
                  cambiarValor("fulfillment", "");
                  limpiarErrorCampo("fulfillment");
                }}
                className="focus-marca mt-1 inline-flex h-11 items-center rounded-sm text-label text-chocolate underline underline-offset-4"
              >
                Quitar selección
              </button>
            )}
            {errores.fulfillment && (
              <MensajeError id={idCampo("fulfillment-error")}>
                {errores.fulfillment}
              </MensajeError>
            )}
          </fieldset>

          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-4">
              <Label htmlFor={idCampo("observaciones")}>
                Observaciones{" "}
                <span className="font-normal text-texto-secundario">
                  (opcional)
                </span>
              </Label>
              <span
                id={idCampo("observaciones-contador")}
                className="shrink-0 text-caption tabular-nums text-texto-secundario"
              >
                {valores.observaciones.length}/{MAX_NOTES_LENGTH}
              </span>
            </div>
            <Textarea
              ref={refObservaciones}
              id={idCampo("observaciones")}
              name="observaciones"
              maxLength={MAX_NOTES_LENGTH}
              value={valores.observaciones}
              onChange={(evento) => {
                cambiarValor("observaciones", evento.target.value);
                limpiarErrorCampo("observaciones");
              }}
              aria-invalid={errores.observaciones ? "true" : undefined}
              aria-describedby={descripcionObservaciones}
            />
            <p
              id={idCampo("observaciones-ayuda")}
              className="mt-1.5 text-body-sm text-texto-secundario"
            >
              Contanos si es para una fecha especial, si hay alguna preferencia
              o aclaración.
            </p>
            {errores.observaciones && (
              <MensajeError id={idCampo("observaciones-error")}>
                {errores.observaciones}
              </MensajeError>
            )}
          </div>

          <div
            aria-hidden="true"
            className="absolute -left-[9999px] size-px overflow-hidden"
          >
            <label htmlFor={idCampo("honeypot")}>No completar</label>
            <input
              id={idCampo("honeypot")}
              name="honeypot"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={valores.honeypot}
              onChange={(evento) =>
                cambiarValor("honeypot", evento.target.value)
              }
            />
          </div>
        </div>

        <div className="mt-6 flex gap-3 rounded-[12px] border border-borde-control bg-crema p-4">
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-chocolate"
          />
          <p className="text-body-sm text-tinta">
            <strong className="font-semibold text-chocolate">
              Abrir WhatsApp no confirma tu pedido.
            </strong>{" "}
            Lo revisamos y te respondemos para confirmar disponibilidad, total
            y entrega.
          </p>
        </div>

        <p className="mt-4 text-body-sm text-texto-cuerpo">
          Guardamos tu nombre, teléfono, email (si lo cargás), fecha deseada,
          forma de entrega y observaciones para registrar tu pedido y
          contactarte por WhatsApp. No los usamos para otra cosa. Política de
          retención: PENDIENTE.
        </p>

        <Button
          type="submit"
          disabled={enviando}
          aria-busy={enviando}
          className="mt-5 w-full sm:w-auto sm:min-w-[270px]"
        >
          {enviando ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="animate-spin motion-reduce:animate-none"
              />
              Enviando tu pedido…
            </>
          ) : (
            <>
              <MessageCircle aria-hidden="true" />
              Enviar pedido por WhatsApp
            </>
          )}
        </Button>
      </form>
    </section>
  );
}
