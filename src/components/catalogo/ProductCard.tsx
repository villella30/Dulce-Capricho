"use client";

import Image from "next/image";
import { Check, ChevronDown, ChevronUp, CakeSlice } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCarrito } from "@/hooks/useCarrito";
import { formatearPrecioARS } from "@/lib/format";
import { PRODUCT_AVAILABILITY_LABELS, type ProductAvailability } from "@/lib/constants";
import { buildWhatsAppUrl, construirMensajeConsultaGeneral } from "@/lib/whatsapp";

export interface CatalogProduct {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  availability: ProductAvailability;
  image_url: string | null;
  category_id: string;
  sizes: string | null;
  ingredients: string | null;
  allergens: string | null;
}

interface ProductCardProps {
  product: CatalogProduct;
  categoryName?: string;
  onAdded: (name: string) => void;
  onLimit: () => void;
  whatsapp: string;
}

function AvailabilityBadge({ availability }: { availability: ProductAvailability }) {
  const styles =
    availability === "disponible"
      ? "border-borde-control bg-crema text-tinta"
      : availability === "a_pedido"
        ? "border-borde-control bg-crema text-tinta"
        : "border-dashed border-tinta/65 bg-crema text-tinta";

  return (
    <span className={`inline-flex h-7 items-center gap-1.5 rounded-sm border px-2 text-caption ${styles}`}>
      <span
        aria-hidden="true"
        className={availability === "no_disponible"
          ? "size-1.5 rounded-full border border-tinta bg-transparent"
          : "size-1.5 rounded-full bg-rosa-frutilla"}
      />
      {PRODUCT_AVAILABILITY_LABELS[availability]}
    </span>
  );
}

export function ProductCard({
  product,
  categoryName,
  onAdded,
  onLimit,
  whatsapp,
}: ProductCardProps) {
  const { agregar } = useCarrito();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const hasDetails = Boolean(product.sizes || product.ingredients || product.allergens);
  const unavailable = product.availability === "no_disponible";
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajeConsultaGeneral(),
  );

  const addToCart = () => {
    const resultado = agregar({
      id: product.id,
      nombre: product.name,
      precio: product.price,
      imagenUrl: product.image_url,
    });

    if (!resultado.ok) {
      onLimit();
      return;
    }

    setAdded(true);
    onAdded(product.name);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <article
      aria-labelledby={`producto-${product.id}`}
      className="group flex h-full min-w-0 flex-col rounded-[18px] border border-borde-sutil bg-blanco p-3 pb-5"
    >
      <div className="card-img-wrap relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[12px] bg-rosa-pastel">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.description?.startsWith("[PENDIENTE]")
              ? `Foto pendiente de confirmar: ${product.name}`
              : `Foto de ${product.name}`}
            width={800}
            height={1000}
            sizes="(max-width: 639px) 36vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-marca group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
            <CakeSlice aria-hidden="true" className="size-8 text-chocolate" />
            <span className="text-caption text-tinta">Foto pendiente de confirmar</span>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <AvailabilityBadge availability={product.availability} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col sm:pt-5">
        {categoryName && (
          <p className="mb-1 text-caption uppercase tracking-[0.08em] text-texto-secundario">
            {categoryName}
          </p>
        )}
        <h2
          id={`producto-${product.id}`}
          className="line-clamp-2 text-h4"
        >
          {product.name}
        </h2>
        {product.description && (
          <p
            className="mt-2 line-clamp-2 text-body-sm text-texto-cuerpo"
            title={product.description}
          >
            {product.description}
          </p>
        )}

        {hasDetails && (
          <div className="mt-2">
            <button
              type="button"
              aria-expanded={detailsOpen}
              onClick={() => setDetailsOpen((open) => !open)}
              className="focus-marca flex h-11 items-center gap-1 text-label text-chocolate underline underline-offset-4"
            >
              Ver tamaños e ingredientes
              {detailsOpen ? (
                <ChevronUp aria-hidden="true" className="size-4" />
              ) : (
                <ChevronDown aria-hidden="true" className="size-4" />
              )}
            </button>
            {detailsOpen && (
              <dl className="mt-2 space-y-2 text-body-sm text-texto-cuerpo">
                {product.sizes && (
                  <div><dt className="font-semibold text-chocolate">Tamaños</dt><dd>{product.sizes}</dd></div>
                )}
                {product.ingredients && (
                  <div><dt className="font-semibold text-chocolate">Ingredientes</dt><dd>{product.ingredients}</dd></div>
                )}
                {product.allergens && (
                  <div><dt className="font-semibold text-chocolate">Alérgenos</dt><dd>{product.allergens}</dd></div>
                )}
              </dl>
            )}
          </div>
        )}

        <p className="mt-auto pt-3 text-price tabular-nums text-chocolate">
          {formatearPrecioARS(product.price)}
        </p>
        <Button
          type="button"
          variant={unavailable ? "secondary" : "outline"}
          size="sm"
          disabled={unavailable}
          aria-label={unavailable ? `${product.name}: no disponible` : `Agregar ${product.name} al carrito`}
          onClick={addToCart}
          className="mt-3 w-full"
        >
          {unavailable
            ? "No disponible"
            : added
              ? (
                <>
                  <Check aria-hidden="true" />
                  Agregado
                </>
              )
              : "Agregar al carrito"}
        </Button>
        {!unavailable && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-marca mt-2 inline-flex h-11 items-center justify-center rounded-sm text-label text-chocolate underline underline-offset-4"
          >
            Consultar por WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}
