import type { Metadata } from "next";

import { Hero } from "@/components/home/Hero";
import { getDefaultContent } from "@/lib/content";
import { createPublicClient } from "@/lib/supabase/public";
import { CatalogGrid } from "@/components/catalogo/CatalogGrid";
import type { CatalogProduct } from "@/components/catalogo/ProductCard";
import { Personalizadas } from "@/components/home/Personalizadas";
import { Contacto } from "@/components/home/Contacto";
import { Nosotros } from "@/components/home/Nosotros";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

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
    <main id="contenido-principal">
      <Reveal>
        <Hero title={content["hero.title"]} slides={content["hero.slides"]} />
      </Reveal>
      <section aria-labelledby="catalogo-inicio" className="border-t border-borde-sutil bg-fondo-base py-16 md:py-24">
        <div className="contenedor">
          <Reveal>
            <header className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
              <p className="font-heading text-lg italic text-chocolate/75">Nuestra carta artesanal</p>
              <h2 id="catalogo-inicio" className="mt-1 text-h2 text-texto-titulos">Catálogo de tortas</h2>
              <p className="mt-3 text-body text-texto-cuerpo">Elegí tus favoritas y coordiná tu pedido por WhatsApp.</p>
            </header>
          </Reveal>
          <Reveal delay={80}>
            <CatalogGrid
              categories={categories}
              products={products}
              whatsapp={content["contact.whatsapp"]}
              initialCategory={null}
              invalidCategory={false}
              syncUrl={false}
            />
          </Reveal>
        </div>
      </section>
      <Reveal><Personalizadas whatsapp={content["contact.whatsapp"]} /></Reveal>
      <Reveal><Nosotros
        title={content["nosotros.title"]}
        body={content["nosotros.body"]}
      /></Reveal>
      <Reveal><Contacto
        whatsapp={content["contact.whatsapp"]}
        instagram={content["contact.instagram"]}
        zonaEnvio={content["contact.zona_envio"]}
        texto={content["contacto.texto"]}
      /></Reveal>
    </main>
  );
}
