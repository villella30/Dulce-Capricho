# Modelo de datos — Dulce Capricho

> Diseño del modelo relacional propuesto. Deriva de `docs/brand-and-design-direction.md`, `docs/datos-comerciales.md`, `docs/ARQUITECTURA.md` y `docs/CONTRATO_ACCIONES.md`. Todavía no hay implementación: no existe `package.json` ni migraciones en el repo.
>
> **Fuente de verdad:** migraciones SQL en `supabase/migrations/`. Los tipos TypeScript se generan con `supabase gen types typescript` (no se usa Prisma).

## 1. Decisiones de base

| Decisión | Elección |
|---|---|
| Entidades | `orders` (carrito → catálogo) en v1; `quotes`/presupuestos **fuera de v1** (solo anexo §9) |
| Clientes | **Sin tabla `customers`**: compra anónima; datos denormalizados en cada pedido |
| Borrado | Lógico (`is_active`) + snapshot de nombre/precio en `order_items` |
| Tipos | SQL como única fuente de verdad + `supabase gen types typescript`; **sin Prisma** |
| Precios | `price numeric(12,2) NULL` = "consultar"; `total_amount NULL` = "a confirmar" (Decisión 9 de `ARQUITECTURA.md`) |
| Estados | 4 enums nativos de PostgreSQL: `role`, `product_availability`, `order_status`, `fulfillment_method` |
| Anti-spam | Honeypot en la action + tabla `rate_limits` con contador atómico (RPC `register_order_attempt`) |
| Idempotencia | `orders.idempotency_key` UNIQUE, generado en el carrito |
| Contacto | `site_content` con registro de claves (`contact.whatsapp`, `contact.instagram`, `contact.zona_envio`, etc.) |
| Datos personales | Retención/borrado: `PENDIENTE` en `datos-comerciales.md`; nunca se loguean PII |

## 2. Tablas, campos, tipos y restricciones

### `profiles` (admin)

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | uuid | PK, `→ auth.users(id) ON DELETE CASCADE` |
| `role` | enum `role` | `NOT NULL DEFAULT 'admin'`, `CHECK (role = 'admin')` — extensible sin migración traumática |
| `created_at` / `updated_at` | timestamptz | `NOT NULL DEFAULT now()` |

### `categories`

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | uuid | PK `DEFAULT gen_random_uuid()` |
| `name` | varchar(80) | `NOT NULL`, `CHECK (char_length(name) BETWEEN 2 AND 80)`, **UNIQUE parcial `WHERE is_active`** (sin duplicados entre categorías activas; permite reutilizar el nombre tras borrado lógico) |
| `slug` | varchar(80) | `NOT NULL UNIQUE`, `CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')` |
| `description` | varchar(300) | nullable |
| `sort_order` | int | `NOT NULL DEFAULT 0` |
| `is_active` | boolean | `NOT NULL DEFAULT true` — borrado lógico |
| `created_at`/`updated_at` | timestamptz | defaults |

### `products`

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | uuid | PK `DEFAULT gen_random_uuid()` |
| `category_id` | uuid | `NOT NULL FK → categories.id` (**RESTRICT**) |
| `name` | varchar(120) | `NOT NULL`, longitud 2–120 |
| `slug` | varchar(140) | `NOT NULL UNIQUE`, mismo regex de slug |
| `description` | text | nullable |
| `price` | numeric(12,2) | **nullable** (= "consultar"), `CHECK (price IS NULL OR price >= 0)` |
| `sizes` / `ingredients` / `allergens` | text | nullable; solo se muestran si existen y son editables en el panel |
| `availability` | enum `product_availability` | `NOT NULL DEFAULT 'no_disponible'` (`disponible`/`a_pedido`/`no_disponible`) |
| `image_url` | text | nullable (Storage, bucket público) |
| `sort_order` | int | `NOT NULL DEFAULT 0` |
| `is_active` | boolean | `NOT NULL DEFAULT true` — borrado lógico |
| `created_at`/`updated_at` | timestamptz | defaults |

### `orders` (pedido)

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | uuid | PK `DEFAULT gen_random_uuid()` |
| `reference` | varchar(12) | `NOT NULL UNIQUE` — código corto generado en la RPC `create_order` |
| `status` | enum `order_status` | `NOT NULL DEFAULT 'pendiente'` |
| `customer_name` | varchar(120) | `NOT NULL`, 2–120 |
| `customer_phone` | varchar(30) | `NOT NULL`, 7–30 (normalizado AR) |
| `customer_email` | varchar(254) | nullable |
| `desired_date` | date | `NOT NULL` |
| `fulfillment` | enum `fulfillment_method` | nullable (`envio`/`retiro`; opcional en v1) |
| `customer_notes` | varchar(1000) | nullable (observaciones del cliente) |
| `admin_notes` | varchar(1000) | nullable (observaciones privadas del panel) |
| `total_amount` | numeric(12,2) | **nullable** = "a confirmar" (producto "consultar" en el carrito) |
| `idempotency_key` | varchar(64) | nullable `UNIQUE` — evita duplicados por doble click/reintento |
| `ip_hash` | varchar(64) | nullable — hash con `IP_HASH_SALT`, sin PII; calculado en la action y persistido por la RPC `create_order` |
| `created_at`/`updated_at` | timestamptz | defaults |

### `order_items` (ítems con snapshot)

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | uuid | PK `DEFAULT gen_random_uuid()` |
| `order_id` | uuid | `NOT NULL FK → orders.id` (**CASCADE**) |
| `product_id` | uuid | **nullable** `FK → products.id` (**SET NULL**) — si el producto se borrara de forma dura, el ítem sobrevive |
| `product_name` | varchar(120) | `NOT NULL` — **snapshot** al momento del pedido |
| `unit_price` | numeric(12,2) | **nullable** — snapshot; `NULL` = "consultar" |
| `quantity` | smallint | `NOT NULL CHECK (quantity BETWEEN 1 AND 999)` |
| `created_at` | timestamptz | default |

> No hay `line_total` almacenado: se calcula (o se deriva el total del pedido de los ítems).

### `rate_limits` (anti-spam)

| Campo | Tipo | Restricción |
|---|---|---|
| `ip_hash` | varchar(64) | `NOT NULL` |
| `window_start` | timestamptz | `NOT NULL` (inicio de la ventana de 1 hora, truncada) |
| `count` | int | `NOT NULL DEFAULT 0`, `CHECK (count >= 0)` |
| PK | `(ip_hash, window_start)` | garantiza una fila por IP/ventana |

- Solo se accede por la RPC `register_order_attempt` (`SECURITY DEFINER`); `EXECUTE` revocado a `PUBLIC`/`anon`/`authenticated`, la action la invoca con service role.
- Límite inicial: **5 pedidos/hora por IP** (constante documentada; ajustable sin migración).
- El contador se incrementa **antes** de crear el pedido (necesario contra ráfagas paralelas en serverless); un reintento legítimo consume cupo, aceptable con el techo de 5/hora.
- Limpieza opcional: borrar ventanas con `window_start < now() - interval '7 days'` desde la RPC o tarea manual.

### `site_content`

| Campo | Tipo | Restricción |
|---|---|---|
| `key` | varchar(64) | **PK** |
| `value` | text | `NOT NULL`, `CHECK (char_length(value) <= 20000)` |
| `updated_by` | uuid | nullable `FK → profiles.id` (**SET NULL**) |
| `updated_at` | timestamptz | `NOT NULL DEFAULT now()` |

#### Registro de claves (`site_content`)

La lista definitiva vive en `src/lib/content.ts` (defaults + validación); la tabla siguiente es el contrato mínimo. Toda clave desconocida en el editor se rechaza.

| `key` | Tipo | Default / valor inicial | Límite / validación |
|---|---|---|---|
| `contact.whatsapp` | texto | `+54 9 11 3695-1534` (confirmado) | 30 chars, formato normalizado |
| `contact.instagram` | texto | `@tortas.dulcecapricho` (confirmado) | 60 chars |
| `contact.zona_envio` | texto | `Lomas de Zamora` (confirmado) | 120 chars |
| `hero.title` | texto | `Un poquito de dulzura para cada momento` | 160 chars |
| `hero.slides` | JSON | `[{ "url": "...", "alt": "..." }]`; fallback a `public/hero/` placeholder `PENDIENTE` | array 1–10; `url` y `alt` ≤ 200 chars; JSON ≤ 8000 chars |
| `nosotros.title` / `nosotros.body` | texto | placeholder marcado `PENDIENTE` | 160 / 4000 chars |
| `contacto.texto` | texto | placeholder marcado `PENDIENTE` | 4000 chars |
| `footer.texto` | texto | placeholder marcado `PENDIENTE` | 4000 chars |

## 3. Relaciones y política de borrado

```mermaid
erDiagram
    auth_users ||--o| profiles : "1:1 · CASCADE"
    profiles ||--o{ site_content : "updated_by · SET NULL"
    categories ||--o{ products : "category_id · RESTRICT"
    orders ||--|{ order_items : "order_id · CASCADE"
    products ||--o{ order_items : "product_id · SET NULL"

    profiles {
        uuid id PK
        role role "unico: admin"
        timestamptz created_at
        timestamptz updated_at
    }

    categories {
        uuid id PK
        varchar name
        varchar slug UK
        varchar description
        int sort_order "def 0"
        boolean is_active "borrado logico"
        timestamptz created_at
        timestamptz updated_at
    }

    products {
        uuid id PK
        uuid category_id FK
        varchar name
        varchar slug UK
        text description
        numeric price "nullable = consultar"
        text sizes "opcional"
        text ingredients "opcional"
        text allergens "opcional"
        product_availability availability "def no_disponible"
        text image_url "Storage"
        int sort_order
        boolean is_active "borrado logico"
        timestamptz created_at
        timestamptz updated_at
    }

    orders {
        uuid id PK
        varchar reference UK
        order_status status "def pendiente"
        varchar customer_name
        varchar customer_phone
        varchar customer_email
        date desired_date
        fulfillment_method fulfillment "nullable"
        varchar customer_notes
        varchar admin_notes
        numeric total_amount "nullable = a confirmar"
        varchar idempotency_key UK
        varchar ip_hash "anti-spam"
        timestamptz created_at
        timestamptz updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK "nullable"
        varchar product_name "snapshot"
        numeric unit_price "snapshot nullable"
        smallint quantity "entre 1 y 999"
        timestamptz created_at
    }

    rate_limits {
        varchar ip_hash PK
        timestamptz window_start PK
        int count
    }

    site_content {
        varchar key PK
        text value
        uuid updated_by FK "nullable"
        timestamptz updated_at
    }
```

**Por qué cada política:**

| FK | Política | Motivo |
|---|---|---|
| `profiles.id → auth.users` | `CASCADE` | Requisito de Supabase Auth: borrar el usuario borra su perfil |
| `products.category_id → categories` | `RESTRICT` | Red de seguridad: en la práctica nunca se borra (borrado lógico); impide que el panel rompa referencias |
| `order_items.order_id → orders` | `CASCADE` | Un pedido no existe sin sus ítems |
| `order_items.product_id → products` | `SET NULL` | El **snapshot** (`product_name`, `unit_price`) mantiene el histórico aunque la FK se pierda |
| `site_content.updated_by → profiles` | `SET NULL` | Audit débil: borrar el admin no borra el contenido |
| `orders` / `quotes` | sin FK a productos/clientes | Son documentos inmutables de negocio, no relaciones vivas |
| `rate_limits` | sin FK | Datos efímeros de anti-spam |

## 4. Índices y por qué

| Índice | Tipo | Por qué |
|---|---|---|
| `products (category_id, sort_order) WHERE is_active` | **parcial** | El catálogo filtra por categoría y ordena solo visibles; parcial mantiene el índice chico |
| `categories (is_active, sort_order)` | simple | Listado/filtros de categorías activas |
| `categories name` | único parcial | `UNIQUE (name) WHERE is_active` — respalda el `CONFLICT` por nombre duplicado del contrato; parcial para poder reutilizar el nombre tras borrado lógico |
| `products slug` / `categories slug` | UNIQUE | URLs limpias y lookup por la ruta |
| `orders reference` | UNIQUE | Identificador corto en WhatsApp |
| `orders idempotency_key` | UNIQUE | Deduplicación de doble click/reintento; PG permite múltiples `NULL` |
| `orders (status, created_at DESC)` | compuesto | El dashboard muestra "pendientes primero": cubre filtro + orden en un solo índice |
| `orders (created_at DESC)` | simple | Listado general del panel |
| `orders (desired_date)` | simple | Agenda: "¿qué entregas vienen en los próximos días?" |
| `order_items (order_id)` | simple | **PostgreSQL no indexa FKs automáticamente**; sin esto, cargar los ítems de un pedido y el `CASCADE` son seq scans |
| `order_items (product_id)` | simple | Búsqueda inversa ("¿en qué pedidos aparece este producto?") y coste del `SET NULL` |
| `rate_limits (ip_hash, window_start)` | PK | Lookup/actualización atómica por IP y ventana |
| `site_content` | PK | Tabla diminuta |
| `profiles`, `rate_limits` | PK | Suficiente |

> Se eliminó el índice `orders (ip_hash, created_at)`: el rate limit ya no consulta `orders`, usa `rate_limits` de forma atómica.

## 5. Estados del pedido (`order_status`)

```text
pendiente ──▶ confirmado ──▶ en_preparacion ──▶ entregado
    │             │
    └──▶ cancelado ◀┘              (entregado y cancelado = terminales)
```

| Estado | Significado |
|---|---|
| `pendiente` | **Default.** Creado desde el carrito; que se abra WhatsApp **no** lo confirma (Regla 6 de marca) |
| `confirmado` | El admin habló con el cliente y aceptó el pedido |
| `en_preparacion` | El pedido está en producción |
| `entregado` | Terminal |
| `cancelado` | Terminal |

Transiciones permitidas (mapa único en la Server Action `transicionarPedido`):
`pendiente → confirmado | cancelado` · `confirmado → en_preparacion | entregado | cancelado` · `en_preparacion → entregado`.

> `quote_status` / `quotes` quedaron fuera de v1: ver anexo §9.

## 6. Esquema SQL (fuente de verdad)

Las migraciones se escriben en SQL manual y se versionan en `supabase/migrations/`:

- `0001_init.sql` — enums, tablas, CHECK/UNIQUE/FK, índices y trigger `moddatetime`.
- `0002_rls.sql` — políticas RLS por tabla.
- `0003_storage.sql` — buckets `product-images` y `hero-images` + políticas (lectura pública, escritura solo admin autenticado) + límites de bucket: `file_size_limit = 2621440` (2,5 MB) y `allowed_mime_types` (JPEG/PNG/WebP).
- `0004_functions.sql` — RPC `create_order`, RPC `register_order_attempt`, helper de referencia única; `REVOKE EXECUTE` de `PUBLIC`/`anon`/`authenticated` y `GRANT` solo a `service_role` (no se invocan vía PostgREST con la anon key).

Boceto de referencia (no ejecutable sin revisión):

```sql
-- 4 enums
CREATE TYPE role AS ENUM ('admin');
CREATE TYPE product_availability AS ENUM ('disponible', 'a_pedido', 'no_disponible');
CREATE TYPE order_status AS ENUM ('pendiente', 'confirmado', 'en_preparacion', 'entregado', 'cancelado');
CREATE TYPE fulfillment_method AS ENUM ('envio', 'retiro');

-- profiles (FK a auth.users declarada en SQL)
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role role NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- categories / products / orders / order_items / rate_limits / site_content
-- incluyen los CHECK, UNIQUE y FKs de §2; ver migración 0001_init.sql
```

Índices destacados:

```sql
CREATE INDEX products_category_sort_partial_idx
  ON products (category_id, sort_order) WHERE is_active;
CREATE INDEX categories_active_sort_idx ON categories (is_active, sort_order);
CREATE UNIQUE INDEX categories_active_name_uniq_idx ON categories (name) WHERE is_active;
CREATE INDEX orders_status_created_idx ON orders (status, created_at DESC);
CREATE INDEX orders_created_idx ON orders (created_at DESC);
CREATE INDEX orders_desired_date_idx ON orders (desired_date);
CREATE INDEX order_items_order_idx ON order_items (order_id);
CREATE INDEX order_items_product_idx ON order_items (product_id);
```

Trigger `updated_at`: función `moddatetime` en `profiles`, `categories`, `products`, `orders`, `site_content` (la app no siempre escribe por un ORM que lo resuelva).

### RPC `register_order_attempt` (anti-spam atómico)

```sql
-- Firma
-- register_order_attempt(p_ip_hash text) returns int
-- SECURITY DEFINER, SET search_path = public
-- 1. window_start := date_trunc('hour', now())
-- 2. INSERT INTO rate_limits(ip_hash, window_start, count)
--    VALUES (p_ip_hash, window_start, 1)
--    ON CONFLICT (ip_hash, window_start)
--    DO UPDATE SET count = rate_limits.count + 1
--    RETURNING count;
-- 3. Devuelve el count resultante. La action compara contra el máximo (5) y aborta con RATE_LIMITED.
```

### RPC `create_order` (transacción del pedido)

```sql
-- Firma
-- create_order(p_payload jsonb) returns jsonb
-- SECURITY DEFINER, SET search_path = public
-- 1. Valida límites: 1..20 líneas, cantidad 1..999, sin productoId duplicado.
-- 2. Si p_payload->>'idempotencyKey' ya existe en orders, devuelve ese pedido (no inserta).
-- 3. Lee productos por id: deben existir, is_active = true y availability <> 'no_disponible'.
-- 4. Snapshot: product_name y unit_price desde products (ignora cualquier precio del cliente).
-- 5. total_amount := NULL si algún unit_price es NULL; si no, SUM(unit_price * quantity).
-- 6. Genera reference único (varchar(12)); ante colisión reintenta.
-- 7. INSERT orders (status = 'pendiente', ip_hash = p_payload->>'ipHash') + INSERT order_items en la misma transacción.
-- 8. Devuelve { id, reference, status, totalAmount, items... } como jsonb.
```

> Ambas RPC (`create_order` y `register_order_attempt`) se crean con `SECURITY DEFINER`, `SET search_path = public` y `REVOKE EXECUTE` de `PUBLIC`/`anon`/`authenticated` (solo `service_role` las invoca, desde la action `crearPedido`).

### RLS (resumen; detalle en `0002_rls.sql`)

| Tabla | anon | authenticated (admin) |
|---|---|---|
| `categories` | `SELECT` solo `is_active = true` | `ALL` |
| `products` | `SELECT` solo `is_active = true` | `ALL` |
| `site_content` | `SELECT` | `ALL` |
| `orders` / `order_items` | sin acceso directo (`INSERT` solo por RPC `create_order`) | `SELECT`/`UPDATE`/`DELETE` |
| `rate_limits` | sin acceso directo (solo RPC) | sin acceso directo (solo RPC) |
| `profiles` | sin acceso | propio perfil o admin |

Las escrituras de la app admin usan el cliente con sesión **después** de `requireAdmin()` (RLS `admin ALL` actúa como segunda capa); el service role queda reservado para `scripts/create-admin.ts` y para invocar las RPC de pedidos desde `crearPedido`. Las políticas RLS se prueban con Vitest usando clientes anon y authenticated.

## 7. Reglas de negocio que el modelo **no** puede garantizar

| # | Regla | Por qué escapa al modelo | Mitigación |
|---|---|---|---|
| 1 | Transiciones de estado válidas (`pendiente` no puede ir directo a `entregado`) | Un `CHECK` no expresa una máquina de estados; RLS solo dice "admin puede hacer `UPDATE`" | Mapa de transiciones en `transicionarPedido` (Zod + switch). Opcional: trigger `BEFORE UPDATE` que valide `(old.status, new.status)` |
| 2 | Fecha futura en pedidos / anticipación mínima de personalizadas | Un `CHECK` **no puede** usar `CURRENT_DATE`/`now()`: PG exige expresiones inmutables | Validación Zod en la action usando zona `America/Argentina/Buenos_Aires`. La anticipación de pedidos de catálogo está `PENDIENTE`; la de personalizadas ("1 semana") es copy de la página, no validación de pedidos |
| 3 | `total_amount` = suma de `order_items` | Es un snapshot escrito por la app; nada en el DB lo verifica | Se calcula en la RPC `create_order` (nunca se recibe el total del cliente) |
| 4 | Precio vigente al momento del pedido | Lo deseado es lo contrario: el snapshot **congela** el precio; si mañana cambia el del producto, el pedido no se entera | Ninguna (es el comportamiento correcto); documentarlo |
| 5 | Que un producto/categoría inactivo no entre en pedidos nuevos | La FK valida que `product_id` **exista**, no que `is_active = true` | La RPC `create_order` valida `is_active` y `availability` dentro de la transacción; el catálogo filtra por RLS |
| 6 | Disponibilidad real y exclusividad de fechas | No hay tabla de calendario ni stock; dos pedidos pueden llevar la misma `desired_date`, y `availability` es un flag mutable | Revisión humana en el panel. Si se necesita seriedad, agregar `capacity_dates (date, capacity, booked)` con `UNIQUE(date)` — fuera de v1 |
| 7 | Anti-spam (honeypot + límite por IP/hora) | Honeypot es lógica de runtime; el modelo solo guarda `ip_hash` | Honeypot en la action + RPC `register_order_attempt` atómica (tabla `rate_limits`, ventana 1 h). IP confiable de Vercel + `IP_HASH_SALT` |
| 8 | Pedidos no duplicados (doble click / reintento) | Sin control, el modelo permite N filas | `idempotency_key` UUID generado en el carrito + `UNIQUE` + devolución del pedido existente en `create_order` |
| 9 | Que el resumen llegó a WhatsApp o que el cliente lo leyó | `wa.me` es externo; no hay registro confiable del envío | Ninguna (por eso el pedido queda `pendiente` y la confirmación es humana). El resumen se trunca para no exceder límites de URL |
| 10 | Que existan todas las claves de `site_content` con su formato (JSON del hero, etc.) | PK única garantiza unicidad, no completitud ni validez del JSON | Registro de claves + fallback a defaults en `src/lib/content.ts` + Zod en `actualizarSiteContent` (incluye JSON del hero) |
| 11 | Auditoría "quién cambió qué" | `updated_at` no guarda actor ni historial de estados | Si algún día hace falta: `audit_log` o Supabase PITR; hoy con un solo admin no justifica |
| 12 | Multi-moneda / historial de clientes recurrentes | ARS está implícito (sin columna `currency`); no hay entidad `customer` | Asumido en v1; si se necesita, migración futura |
| 13 | Reglas que dependan de RLS | Cualquier escritura con `service_role` **bypasea** RLS por diseño | `requireAdmin()` obligatorio en actions admin; pedidos anónimos solo por RPC `create_order`; políticas probadas con Vitest (integración) |
| 14 | Privacidad y retención de datos personales | El modelo guarda nombre/teléfono/email/notas/`ip_hash` pero no define plazos | Aviso de privacidad en el formulario, regla de no loguear PII en `ARQUITECTURA.md` §7; política de retención `PENDIENTE` en `datos-comerciales.md` |
| 15 | Límite de tamaño/abuso del payload de pedido | `notas`/descripción tienen tope, pero líneas y URL de WhatsApp no | Tope de 20 líneas en Zod + truncado del resumen en `whatsapp.ts` |

## 8. Plan de implementación (derivado a `PLAN.md` Fase 4)

1. **`supabase/migrations/0001_init.sql`**: 4 enums, tablas con todos los `CHECK`/`UNIQUE`/FK anteriores, índices (incluido el parcial del catálogo) y trigger `moddatetime`.
2. **`supabase/migrations/0002_rls.sql`**: políticas RLS por tabla según §6; `profiles` sin alta pública.
3. **`supabase/migrations/0003_storage.sql`**: buckets `product-images` y `hero-images` (lectura pública, escritura solo admin; `file_size_limit` 2,5 MB y `allowed_mime_types` JPEG/PNG/WebP a nivel bucket).
4. **`supabase/migrations/0004_functions.sql`**: `create_order`, `register_order_attempt` y helper de referencia, con `EXECUTE` revocado a `PUBLIC`/`anon`/`authenticated` (solo `service_role`).
5. **`supabase/seed.sql`** (solo local): categorías/productos placeholder con las 7 fotos de `public/products/` y defaults de `site_content`; producto con precio `NULL` incluido.
6. **`supabase gen types typescript`** → `src/types/database.ts` (comprometido en git o regenerado en build; documentar).
7. **Verificación real:** `supabase db reset` local, `supabase gen types`, y tests de integración (RLS + RPC + idempotencia + rate limit) antes de pasar a la auditoría.
8. **`quotes` no se migra** (ver anexo §9).

## 9. Anexo — `quotes` (presupuestos) — FUERA DE v1

> Decisión del usuario: no se implementa en v1. No forma parte de `supabase/migrations/`, ni del panel, ni de las actions, ni del conteo de enums. Se conserva como referencia de diseño para una eventual v2.

- **Entidades:** `quotes` con máquina de estados propia (`nuevo → en_seguimiento → aprobado | rechazado`) y `origin` (`formulario` / `whatsapp_manual`).
- **Campos propuestos:** `id`, `reference` (varchar(12) UNIQUE), `status`, `origin`, `customer_name`, `customer_phone`, `customer_email` (nullable), `event_date` (date nullable), `occasion` (varchar(120) nullable), `description` (text, 10–2000), `admin_notes` (nullable), `ip_hash`, `created_at`/`updated_at`.
- **Enums futuros:** `quote_status` (`nuevo`, `en_seguimiento`, `aprobado`, `rechazado`), `quote_origin` (`formulario`, `whatsapp_manual`).
- **Índices futuros:** `quotes (status, created_at DESC)`, `quotes (created_at DESC)`.
- **Integración futura:** formulario en `/personalizadas` + bandeja en `/admin/presupuestos` + posibilidad de derivar un `quote` aprobado a un `order` (explícitamente fuera de v1).
- **Al implementarlo:** nueva migración con `CREATE TYPE` de los dos enums, tabla, índices, RLS (anon sin acceso directo; alta por RPC o action validada) y tests propios.
