import { Hero } from "@/components/home/Hero";
import { getDefaultContent } from "@/lib/content";
import { createPublicClient } from "@/lib/supabase/public";
import { CatalogGrid } from "@/components/catalogo/CatalogGrid";
import type { CatalogProduct } from "@/components/catalogo/ProductCard";
import { Personalizadas } from "@/components/home/Personalizadas";
import { Contacto } from "@/components/home/Contacto";
import { Nosotros } from "@/components/home/Nosotros";

export default async function Home() {
  const content = getDefaultContent();
  const supabase = createPublicClient();
  const [categoriesResult, productsResult] = await Promise.all([
    supabase
      .from("categories")
      .select("id,name,slug,sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("id,name,description,price,availability,image_url,category_id,sizes,ingredients,allergens")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);
  const categories = categoriesResult.data ?? [];
  const products = (productsResult.data ?? []) as CatalogProduct[];

  return (
    <>
      <Hero title={content["hero.title"]} slides={content["hero.slides"]} />
      <section aria-labelledby="catalogo-inicio" className="border-t border-borde-sutil bg-fondo-base py-12 md:py-16">
        <div className="contenedor">
          <header className="mb-8 max-w-2xl">
            <h2 id="catalogo-inicio" className="text-h2 text-texto-titulos">Catálogo</h2>
            <p className="mt-3 text-lead text-texto-cuerpo">Elegí tus favoritos y armá tu pedido.</p>
          </header>
          <CatalogGrid
            categories={categories}
            products={products}
            whatsapp={content["contact.whatsapp"]}
            initialCategory={null}
            invalidCategory={false}
            syncUrl={false}
          />
        </div>
      </section>
      <Personalizadas whatsapp={content["contact.whatsapp"]} />
      <Nosotros
        title={content["nosotros.title"]}
        body={content["nosotros.body"]}
      />
      <Contacto
        whatsapp={content["contact.whatsapp"]}
        instagram={content["contact.instagram"]}
        zonaEnvio={content["contact.zona_envio"]}
        texto={content["contacto.texto"]}
      />
    </>
  );
}
