"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { MessageCircle, CakeSlice } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CategoryFilters } from "@/components/catalogo/CategoryFilters";
import { ProductCard, type CatalogProduct } from "@/components/catalogo/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { MAX_ORDER_LINES } from "@/lib/constants";
import { buildWhatsAppUrl, construirMensajeConsultaGeneral } from "@/lib/whatsapp";

interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

interface CatalogGridProps {
  categories: readonly Category[];
  products: readonly CatalogProduct[];
  whatsapp: string;
  initialCategory: string | null;
  invalidCategory: boolean;
  syncUrl?: boolean;
}

export function CatalogGrid({
  categories,
  products,
  whatsapp,
  initialCategory,
  invalidCategory,
  syncUrl = true,
}: CatalogGridProps) {
  const router = useRouter();
  const [activeSlug, setActiveSlug] = useState(initialCategory);
  const [announcement, setAnnouncement] = useState("");
  const [limiteAlcanzado, setLimiteAlcanzado] = useState(false);

  const visibleProducts = useMemo(
    () =>
      activeSlug
        ? products.filter((product) =>
            categories.some(
              (category) =>
                category.slug === activeSlug &&
                category.id === product.category_id,
            ),
          )
        : products,
    [activeSlug, categories, products],
  );

  const changeCategory = (slug: string | null) => {
    setActiveSlug(slug);
    if (syncUrl) {
      const params = new URLSearchParams(window.location.search);
      if (slug) params.set("categoria", slug);
      else params.delete("categoria");
      const query = params.toString();
      router.replace(query ? `/catalogo?${query}` : "/catalogo", {
        scroll: false,
      });
    }

    const count = slug
      ? products.filter((product) =>
          categories.some(
            (category) =>
              category.slug === slug &&
              category.id === product.category_id,
          ),
        ).length
      : products.length;
    const name = slug
      ? categories.find((category) => category.slug === slug)?.name
      : "Todas";
    setAnnouncement(
      `Mostrando ${count} productos${name ? ` de ${name}` : ""}.`,
    );
  };

  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    construirMensajeConsultaGeneral(),
  );

  if (products.length === 0) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center border-y border-borde-sutil py-12 text-center">
        <div className="mb-5 flex size-16 items-center justify-center rounded-lg bg-rosa-pastel">
          <CakeSlice aria-hidden="true" className="size-8 text-chocolate" />
        </div>
        <h2 className="text-h3">Todavía no hay productos publicados</h2>
        <p className="mt-3 max-w-md text-body text-texto-cuerpo">
          Escribinos por WhatsApp y te contamos qué tenemos.
        </p>
        <Button asChild className="mt-6">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" />
            Escribinos por WhatsApp
          </a>
        </Button>
      </div>
    );
  }

  return (
    <>
      {invalidCategory && (
        <p className="mb-4 rounded-sm border border-borde-control bg-superficie-suave px-4 py-3 text-body-sm text-tinta" role="status">
          Esa categoría no existe. Mostramos todas las tortas disponibles.
        </p>
      )}
      <CategoryFilters
        categories={categories}
        activeSlug={activeSlug}
        onChange={changeCategory}
      />
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      {limiteAlcanzado && (
        <p
          role="status"
          className="mt-4 rounded-sm border border-borde-control bg-superficie-suave px-4 py-3 text-body-sm text-tinta"
        >
          Llegaste al máximo de {MAX_ORDER_LINES} productos distintos en un
          pedido. Escribinos por WhatsApp si necesitás algo más grande.
        </p>
      )}

      {visibleProducts.length === 0 ? (
        <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center border-y border-borde-sutil py-10 text-center">
          <h2 className="text-h3">Todavía no hay productos en esta categoría</h2>
          <p className="mt-3 max-w-md text-body-sm text-texto-cuerpo">
            Probá con otra categoría o escribinos por WhatsApp.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button type="button" variant="outline" onClick={() => changeCategory(null)}>
              Ver todo el catálogo
            </Button>
            <Button asChild variant="outline">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                Escribinos
              </a>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
          {visibleProducts.map((product, index) => (
            <Reveal
              key={product.id}
              delay={Math.min(index * 60, 240)}
              className="h-full"
            >
              <ProductCard
                product={product}
                whatsapp={whatsapp}
                categoryName={
                  categories.find((category) => category.id === product.category_id)
                    ?.name
                }
                onAdded={(name) => {
                  setLimiteAlcanzado(false);
                  setAnnouncement(`Agregaste 1 unidad de ${name} al carrito.`);
                }}
                onLimit={() => setLimiteAlcanzado(true)}
              />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
