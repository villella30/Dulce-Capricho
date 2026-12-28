-- 0001_init.sql — esquema base de Dulce Capricho
-- Enums, tablas, restricciones, índices y trigger updated_at (moddatetime).

-- moddatetime vive en el schema extensions provisto por Supabase local/cloud
CREATE EXTENSION IF NOT EXISTS moddatetime SCHEMA extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
CREATE TYPE public.role AS ENUM ('admin');

CREATE TYPE public.product_availability AS ENUM (
  'disponible',
  'a_pedido',
  'no_disponible'
);

CREATE TYPE public.order_status AS ENUM (
  'pendiente',
  'confirmado',
  'en_preparacion',
  'entregado',
  'cancelado'
);

CREATE TYPE public.fulfillment_method AS ENUM ('envio', 'retiro');

-- ---------------------------------------------------------------------------
-- profiles (admin)
-- ---------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  role public.role NOT NULL DEFAULT 'admin',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_role_admin_check CHECK (role = 'admin')
);

-- ---------------------------------------------------------------------------
-- categories (borrado lógico con is_active)
-- ---------------------------------------------------------------------------
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(80) NOT NULL,
  slug varchar(80) NOT NULL,
  description varchar(300) NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT categories_name_length_check CHECK (char_length(name) BETWEEN 2 AND 80),
  CONSTRAINT categories_slug_format_check CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  CONSTRAINT categories_slug_key UNIQUE (slug)
);

-- Nombre único solo entre categorías activas (permite reutilizar tras borrado lógico)
CREATE UNIQUE INDEX categories_active_name_uniq_idx
  ON public.categories (name) WHERE is_active;

CREATE INDEX categories_active_sort_idx
  ON public.categories (is_active, sort_order);

-- ---------------------------------------------------------------------------
-- products (borrado lógico con is_active)
-- ---------------------------------------------------------------------------
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories (id) ON DELETE RESTRICT,
  name varchar(120) NOT NULL,
  slug varchar(140) NOT NULL,
  description text NULL,
  price numeric(12, 2) NULL,
  sizes text NULL,
  ingredients text NULL,
  allergens text NULL,
  availability public.product_availability NOT NULL DEFAULT 'no_disponible',
  image_url text NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT products_name_length_check CHECK (char_length(name) BETWEEN 2 AND 120),
  CONSTRAINT products_slug_format_check CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  CONSTRAINT products_price_non_negative_check CHECK (price IS NULL OR price >= 0),
  CONSTRAINT products_slug_key UNIQUE (slug)
);

-- Catálogo: filtra por categoría y ordena solo productos visibles
CREATE INDEX products_category_sort_partial_idx
  ON public.products (category_id, sort_order) WHERE is_active;

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference varchar(12) NOT NULL,
  status public.order_status NOT NULL DEFAULT 'pendiente',
  customer_name varchar(120) NOT NULL,
  customer_phone varchar(30) NOT NULL,
  customer_email varchar(254) NULL,
  desired_date date NOT NULL,
  fulfillment public.fulfillment_method NULL,
  customer_notes varchar(1000) NULL,
  admin_notes varchar(1000) NULL,
  total_amount numeric(12, 2) NULL,
  idempotency_key varchar(64) NULL,
  ip_hash varchar(64) NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orders_reference_key UNIQUE (reference),
  CONSTRAINT orders_idempotency_key_key UNIQUE (idempotency_key),
  CONSTRAINT orders_customer_name_length_check CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  CONSTRAINT orders_customer_phone_length_check CHECK (char_length(customer_phone) BETWEEN 7 AND 30)
);

CREATE INDEX orders_status_created_idx
  ON public.orders (status, created_at DESC);

CREATE INDEX orders_created_idx
  ON public.orders (created_at DESC);

CREATE INDEX orders_desired_date_idx
  ON public.orders (desired_date);

-- ---------------------------------------------------------------------------
-- order_items (snapshot de nombre y precio)
-- ---------------------------------------------------------------------------
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders (id) ON DELETE CASCADE,
  product_id uuid NULL REFERENCES public.products (id) ON DELETE SET NULL,
  product_name varchar(120) NOT NULL,
  unit_price numeric(12, 2) NULL,
  quantity smallint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT order_items_quantity_range_check CHECK (quantity BETWEEN 1 AND 999)
);

CREATE INDEX order_items_order_idx
  ON public.order_items (order_id);

CREATE INDEX order_items_product_idx
  ON public.order_items (product_id);

-- ---------------------------------------------------------------------------
-- rate_limits (anti-spam atómico por IP y ventana horaria)
-- ---------------------------------------------------------------------------
CREATE TABLE public.rate_limits (
  ip_hash varchar(64) NOT NULL,
  window_start timestamptz NOT NULL,
  count integer NOT NULL DEFAULT 0,
  CONSTRAINT rate_limits_pkey PRIMARY KEY (ip_hash, window_start),
  CONSTRAINT rate_limits_count_non_negative_check CHECK (count >= 0)
);

-- ---------------------------------------------------------------------------
-- site_content (claves de contenido editable)
-- ---------------------------------------------------------------------------
CREATE TABLE public.site_content (
  key varchar(64) PRIMARY KEY,
  value text NOT NULL,
  updated_by uuid NULL REFERENCES public.profiles (id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_content_value_length_check CHECK (char_length(value) <= 20000)
);

-- ---------------------------------------------------------------------------
-- Triggers updated_at con moddatetime
-- ---------------------------------------------------------------------------
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE TRIGGER categories_set_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE TRIGGER products_set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE TRIGGER orders_set_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);

CREATE TRIGGER site_content_set_updated_at
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW EXECUTE FUNCTION extensions.moddatetime(updated_at);
