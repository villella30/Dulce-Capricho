import type { Metadata } from "next";

import { CatalogGrid } from "@/components/catalogo/CatalogGrid";
import { createPublicClient } from "@/lib/supabase/public";
import { getDefaultContent } from "@/lib/content";
import type { CatalogProduct } from "@/components/catalogo/ProductCard";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Explorá tortas clásicas, tortas frutales y otros productos de Dulce Capricho.",
  alternates: {
    canonical: "/catalogo",
  },
};

export const revalidate = 60;

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string | string[] }>;
}) {
  const content = getDefaultContent();
  const params = await searchParams;
  const requestedCategory =
    typeof params.categoria === "string" ? params.categoria : null;

  const supabase = createPublicClient();
  const [categoriesResult, productsResult] = await Promise.all([
    supabase
      .from("categories")
      .select("id,name,slug,sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select(
        "id,name,description,price,availability,image_url,category_id,sizes,ingredients,allergens",
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  const categories = categoriesResult.data ?? [];
  const products = (productsResult.data ?? []) as CatalogProduct[];
  const invalidCategory =
    requestedCategory !== null &&
    !categories.some((category) => category.slug === requestedCategory);
  const initialCategory =
    requestedCategory && !invalidCategory ? requestedCategory : null;

  return (
    <main id="contenido-principal" className="contenedor py-12 md:py-16 lg:py-20">
      <Reveal>
        <header className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
          <p className="font-heading text-lg italic text-chocolate/75">Nuestra carta artesanal</p>
          <h1 className="mt-1 text-h1 text-texto-titulos">Catálogo</h1>
          <p className="mt-4 text-lead text-texto-cuerpo">
            Elegí tus favoritos y armá tu pedido. Los precios marcados como «a consultar» te los confirmamos por WhatsApp.
          </p>
        </header>
      </Reveal>

      <Reveal delay={80}>
        <CatalogGrid
          categories={categories}
          products={products}
          whatsapp={content["contact.whatsapp"]}
          initialCategory={initialCategory}
          invalidCategory={invalidCategory}
        />
      </Reveal>
    </main>
  );
}
