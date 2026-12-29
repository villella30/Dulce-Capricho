-- Dulce Capricho — buckets y políticas de Storage

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) VALUES
  ('product-images', 'product-images', true, 2621440, ARRAY['image/jpeg','image/png','image/webp']),
  ('hero-images', 'hero-images', true, 2621440, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "public_read_product_images"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'product-images');

CREATE POLICY "public_read_hero_images"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'hero-images');

CREATE POLICY "admin_write_product_images"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "admin_write_hero_images"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'hero-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'hero-images' AND public.is_admin());
