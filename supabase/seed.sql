-- Seed LOCAL de placeholders. No ejecutar como migración de producción.

INSERT INTO public.categories (name, slug, description, sort_order, is_active) VALUES
  ('Clásicas', 'tortas-clasicas', '[PENDIENTE] Categoría placeholder.', 10, true),
  ('Tartas frutales', 'tortas-frutales', '[PENDIENTE] Categoría placeholder.', 20, true),
  ('Tortas rellenas', 'especiales', '[PENDIENTE] Categoría placeholder.', 30, true),
  ('Pan dulce', 'panes-dulces', '[PENDIENTE] Categoría placeholder.', 40, true)
ON CONFLICT (slug) DO NOTHING;

WITH cat AS (
  SELECT id, slug FROM public.categories
)
INSERT INTO public.products (
  category_id, name, slug, description, price, availability, image_url, sort_order, is_active
)
SELECT
  cat.id,
  seed.name,
  seed.slug,
  seed.description,
  seed.price,
  seed.availability::public.product_availability,
  seed.image_url,
  seed.sort_order,
  true
FROM (
  VALUES
    ('Clásica placeholder 01', 'clasica-placeholder-01', '[PENDIENTE] Producto de ejemplo.', NULL::numeric, 'a_pedido', '/products/tortaEspecial-01.jpeg', 10),
    ('Clásica placeholder 02', 'clasica-placeholder-02', '[PENDIENTE] Producto de ejemplo.', 25000::numeric, 'disponible', '/products/tortaEspecial-02.jpeg', 20),
    ('Frutal Ricota', 'frutal-ricota', '[PENDIENTE] Producto de ejemplo.', NULL::numeric, 'a_pedido', '/products/tartaRicota.jpeg', 10),
    ('Tarta frutal', 'tarta-frutal', '[PENDIENTE] Producto de ejemplo.', 18000::numeric, 'disponible', '/products/tartaFrutal.jpeg', 20),
    ('Tarta de frutillas', 'tarta-frutillas', '[PENDIENTE] Producto de ejemplo.', NULL::numeric, 'a_pedido', '/products/tartafrutillas.jpeg', 30),
    ('Pastafrola', 'pastafrola', '[PENDIENTE] Producto de ejemplo.', 12000::numeric, 'disponible', '/products/Pastafrola.jpeg', 10),
    ('Tortita dulce de leche', 'tortita-dulce-de-leche', '[PENDIENTE] Producto de ejemplo.', 16000::numeric, 'disponible', '/products/tortitaDulceDeLeche.jpeg', 10)
) AS seed(name, slug, description, price, availability, image_url, sort_order),
cat
WHERE cat.slug = CASE
  WHEN seed.slug IN ('frutal-ricota', 'tarta-frutal', 'tarta-frutillas') THEN 'tortas-frutales'
  WHEN seed.slug IN ('pastafrola', 'tortita-dulce-de-leche') THEN 'panes-dulces'
  ELSE 'especiales'
END
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.site_content (key, value) VALUES
  ('contact.whatsapp', '+54 9 11 3695-1534'),
  ('contact.instagram', '@tortas.dulcecapricho'),
  ('contact.zona_envio', 'Lomas de Zamora'),
  ('hero.title', 'Un poquito de dulzura para cada momento'),
  ('hero.slides', '[{"url":"/products/tortaEspecial-01.jpeg","alt":"[PENDIENTE] Foto de ejemplo del carrusel"}]'),
  ('nosotros.title', '[PENDIENTE] Nuestra historia'),
  ('nosotros.body', '[PENDIENTE] Estamos terminando de escribir nuestra historia. Mientras tanto, mirá lo que hacemos en Instagram.'),
  ('contacto.texto', '[PENDIENTE] Estamos terminando de escribir este texto de presentación y atención. Por ahora, podés escribirnos por WhatsApp o Instagram.'),
  ('footer.texto', '[PENDIENTE] Texto de descripción del pie de página pendiente de confirmar.')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

UPDATE public.categories
SET name = CASE slug
  WHEN 'especiales' THEN 'Tortas rellenas'
  WHEN 'tortas-frutales' THEN 'Tartas frutales'
  WHEN 'tortas-clasicas' THEN 'Clásicas'
  WHEN 'panes-dulces' THEN 'Pan dulce'
END
WHERE slug IN (
  'especiales',
  'tortas-frutales',
  'tortas-clasicas',
  'panes-dulces'
);