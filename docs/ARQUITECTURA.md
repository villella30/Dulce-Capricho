# Arquitectura — Dulce Capricho

> Documento acuerdo de arquitectura. Deriva de `docs/brand-and-design-direction.md`, `docs/development-workflow.md` y `docs/datos-comerciales.md`. No contiene código de implementación. El contrato de mutaciones vive en `docs/CONTRATO_ACCIONES.md`.

## 1. Stack definitivo

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Supabase (PostgreSQL + Auth + Storage) · Vercel · Vitest + Playwright.

- **Versiones fijadas en la Etapa 3.1** (el scaffold debe confirmar si `middleware.ts` corresponde a `proxy.ts` y si Tailwind es v4 CSS-first antes de escribir la estructura).
- **Tipos de base de datos:** `supabase gen types typescript` desde las migraciones SQL. **No se usa Prisma**; la única fuente de verdad del esquema es `supabase/migrations/` + `supabase/seed.sql` (local).

## 2. Decisiones tomadas

| # | Decisión | Elección | Motivo |
|---|---|---|---|
| 1 | Alcance de pedidos en v1 | Flujo completo: carrito, registro en BD y envío del resumen a WhatsApp | Es el objetivo comercial central del sitio; postergarlo obligaría a rehacer catálogo/carrito/panel. |
| 2 | Roles del panel | Un solo rol `admin` (una o dos personas como máximo) | Minimiza superficie de error y complejidad; el emprendimiento lo administra una sola persona. |
| 3 | Gestión de fotografías | Supabase Storage con bucket público; subida directa con URL firmada | Cumple "administrar fotos sin tocar código"; evita el límite de body de Vercel. `public/` queda solo para assets iniciales. |
| 4 | Testing | Vitest (unit/integration) + Playwright (E2E local) | Cubre helpers, Zod, RPC y políticas RLS con Vitest, y los flujos críticos (catálogo, pedido, login admin) con Playwright. |
| 5 | Estrategia de datos del catálogo | SSG + ISR con revalidación desde el admin | El catálogo es casi estático; rápido, cacheable y fresco tras cada edición. Las páginas públicas usan un cliente anónimo **sin cookies**. |
| 6 | Mutaciones | Server Actions (Zod) — contrato único en `docs/CONTRATO_ACCIONES.md` | Menos boilerplate que API Routes y typesafe de punta a punta. No existe API REST. |
| 7 | Imágenes | Lectura pública desde bucket público; escritura solo admin vía URL firmada | Simplifica CDN y evita URLs expiradas; la subida no pasa por el servidor de Next. |
| 8 | Carrito | Solo en memoria + localStorage | Un carrito por cliente sin login; persistirlo en BD agrega complejidad sin beneficio. |
| 9 | Producto "consultar" en pedidos | Se agrega al carrito sin precio; el total dice "a confirmar" | Respeta el dato real "consultar" sin bloquear la intención de compra; el resumen de WhatsApp lo aclara. |
| 10 | Anti-spam en pedidos | Honeypot + rate limit atómico por IP/hora (tabla `rate_limits` + RPC) | El INSERT del pedido es anónimo por diseño; la consulta "contar y luego insertar" tiene TOCTOU en serverless. Las RPC tienen `EXECUTE` revocado a `anon` para que esta defensa no se saltee vía PostgREST. |
| 11 | Observabilidad | Logs nativos de Vercel; Sentry recién si el volumen lo justifica | Arrancar liviano; no sumar costo ni ruido de configuración al inicio. |
| 12 | Revalidación del ISR | `revalidatePath`/`revalidateTag` dentro de cada action | Toda escritura pasa por actions propias; el webhook de Supabase es innecesario. Los cambios por SQL directo no revalidan: todo dato se edita desde el panel. |
| 13 | Contenido del sitio | Tabla `site_content` + registro de claves + editor estructurado en el panel | Pedido explícito del usuario: textos del Hero, Nosotros, Contacto y Footer editables sin deploy. El hero se edita como lista de slides, nunca como JSON crudo. |
| 14 | Alta del primer admin | Script `scripts/create-admin.ts` (service role) con email confirmado; signup deshabilitado | Un signup abierto, aunque sea breve, es un riesgo real en un panel privado. El email está `PENDIENTE`. |
| 15 | E2E en CI | Playwright solo local; sin CI por ahora | Todavía no hay CI configurado; el Quality Engineer los corre en la Etapa 5. |
| 16 | Secretos | Service role solo en servidor, usos acotados (`crearPedido` → RPC de pedidos y `scripts/create-admin.ts`); jamás en `NEXT_PUBLIC_*` | Las claves de escritura no deben llegar al navegador. |
| 17 | Persistencia de tipos | SQL como única fuente de verdad + `supabase gen types typescript` (sin Prisma) | Elimina el drift entre un esquema paralelo de ORM y las migraciones SQL. |
| 18 | Transaccionalidad de pedidos | RPC `create_order` (`SECURITY DEFINER`, atómica) + `register_order_attempt` | El cliente JS de Supabase no soporta transacciones multi-sentencia; la RPC valida, hace snapshot, calcula total e inserta. Se invocan desde la action con service role (`EXECUTE` revocado a `anon`/`authenticated`). |
| 19 | Fuente única de datos de contacto | `site_content` (`contact.whatsapp`, `contact.instagram`, `contact.zona_envio`) vía `lib/content.ts` | Evita tres fuentes de verdad; se elimina `WHATSAPP_NUMERO` de las variables de entorno. |
| 20 | Alcance de presupuestos (`quotes`) | Fuera de v1; el diseño queda como anexo en `MODELO_DATOS.md` | Decisión del usuario; no se crea tabla, migración ni panel en v1. |
| 21 | Notificación de pedidos nuevos | Ninguna en v1 | El cliente ya envía el resumen por WhatsApp al confirmar; el admin revisa el panel cuando quiere. Evita servicios extra. |

## 3. Diagrama de componentes

```mermaid
flowchart TB
    subgraph Cliente["Navegador"]
        UI["Next.js App Router<br/>(Server + Client Components)"]
        Cart["Carrito<br/>(Context + localStorage)"]
    end

    subgraph Next["Next.js en Vercel"]
        Pages["Páginas públicas<br/>/ · /catalogo · /personalizadas · /nosotros · /contacto"]
        Admin["Panel privado<br/>/admin/*"]
        Actions["Server Actions<br/>(Zod · contrato único)"]
        Authz["requireAdmin()<br/>helper de autorización"]
        MW["Middleware / proxy<br/>(guardia de sesión /admin/**)"]
        SSG["SSG/ISR<br/>(catálogo, home, contenido)"]
    end

    subgraph Supabase["Supabase"]
        PG[("PostgreSQL<br/>+ RLS + RPC")]
        Auth["Supabase Auth<br/>(email/password)"]
        Storage["Storage<br/>product-images, hero-images"]
    end

    subgraph Ext["Externo"]
        WA["wa.me"]
        IG["Instagram"]
    end

    UI --> Pages
    UI --> Admin
    Cart -->|submit pedido| Actions
    Admin -->|CRUD| Actions
    Actions --> Authz
    MW -->|verifica cookie| Auth
    Pages --> SSG
    SSG -->|anon sin cookies + RLS SELECT| PG
    SSG -->|revalidate on write| PG
    Authz -->|cliente con sesión (RLS admin)| PG
    Actions -->|RPC vía service role| PG
    Actions -->|URL firmada| Storage
    UI -->|PUT directo con URL firmada| Storage
    UI -->|signIn/signOut| Auth
    UI -->|redirección con resumen| WA
    Pages --> IG
```

**Reglas de dependencia**
- La UI nunca habla directo con PostgreSQL; solo con Server Actions, Auth (login admin) y Storage (subida directa firmada).
- La `SUPABASE_SERVICE_ROLE_KEY` solo existe en el servidor y solo la usan, como única excepción, la action `crearPedido` (invocar las RPC de pedidos) y `scripts/create-admin.ts`; las RPC tienen `EXECUTE` revocado a `anon`/`authenticated`. Las actions admin escriben con el cliente de sesión después de `requireAdmin()` (RLS `admin ALL` como segunda capa).
- Las páginas públicas leen con un cliente anónimo **sin cookies** para preservar SSG/ISR; el cliente con cookies se reserva para sesión/admin.

## 4. Estructura de carpetas

```
dulce-capricho/
├── docs/
│   ├── brand-and-design-direction.md
│   ├── development-workflow.md
│   ├── datos-comerciales.md
│   ├── ARQUITECTURA.md
│   ├── MODELO_DATOS.md
│   ├── CONTRATO_ACCIONES.md
│   └── PLAN.md
├── public/
│   ├── brand/                     # logo, isotipo, favicon
│   ├── hero/                      # imágenes iniciales del carrusel
│   └── products/                  # placeholders iniciales (luego migran a Storage)
├── scripts/
│   └── create-admin.ts            # alta del admin con service role
├── supabase/
│   ├── migrations/                # 0001_init.sql, 0002_rls.sql, 0003_storage.sql, 0004_functions.sql
│   ├── seed.sql                   # SOLO local (supabase db reset); nunca a producción
│   └── config.toml
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── catalogo/page.tsx
│   │   ├── personalizadas/page.tsx
│   │   ├── nosotros/page.tsx
│   │   ├── contacto/page.tsx
│   │   ├── carrito/page.tsx
│   │   ├── admin/
│   │   │   ├── layout.tsx         # shell + re-chequeo de sesión
│   │   │   ├── page.tsx           # dashboard (pedidos pendientes)
│   │   │   ├── productos/
│   │   │   ├── categorias/
│   │   │   ├── pedidos/
│   │   │   ├── site-content/      # editor de textos + slides del hero
│   │   │   └── login/page.tsx
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── sitemap.ts / robots.ts
│   ├── components/
│   │   ├── ui/                    # shadcn/ui
│   │   ├── layout/                # Header, Footer, Nav
│   │   ├── home/                  # Hero, carrusel, secciones
│   │   ├── catalogo/              # ProductCard, FiltrosCategorias, Grilla
│   │   ├── pedido/                # CarritoProvider, ItemCarrito, FormPedido
│   │   └── admin/                 # tablas y forms de producto, categoría, pedido, contenido, UploaderImagen
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── public.ts          # anon SIN cookies (SSG/ISR)
│   │   │   ├── client.ts          # navegador (anon, solo si hace falta)
│   │   │   ├── server.ts          # server components/actions con cookies (sesión)
│   │   │   ├── admin.ts           # service role (solo server; create-admin + RPC de pedidos)
│   │   │   └── middleware.ts      # refresh de sesión
│   │   ├── auth.ts                # requireAdmin()
│   │   ├── validations/           # schemas Zod: producto, categoria, pedido, login, site-content, imagen
│   │   ├── whatsapp.ts            # mensaje + URL wa.me (con truncado)
│   │   ├── format.ts              # precios ARS, fechas es-AR, teléfono AR
│   │   ├── content.ts             # registro de claves, lectura con fallback a defaults
│   │   └── constants.ts           # estados de pedido y límites
│   ├── actions/                   # server actions: pedidos, productos, categorias, imagenes, site-content, auth
│   ├── hooks/                     # useCarrito, useFiltrosCatalogo
│   └── types/                     # database.ts (generado) + tipos de dominio
├── tests/
│   ├── unit/                      # Vitest: helpers, Zod, whatsapp, content
│   ├── integration/               # Vitest: RPC, idempotencia, rate limit, RLS
│   └── e2e/                       # Playwright: catálogo → pedido → login admin (local)
├── .env.example
├── middleware.ts                  # o proxy.ts según versión fijada en 3.1
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

### Modelo de datos (resumen; detalle en `MODELO_DATOS.md`)

- `profiles` — id (→ `auth.users`), rol (`admin`), único rol permitido.
- `categories` — nombre, slug, descripción, orden, borrado lógico.
- `products` — nombre, descripción, categoría, precio nullable ("consultar"), tamaños/ingredientes/alérgenos, disponibilidad (`disponible`/`a_pedido`/`no_disponible`), imagen, orden, borrado lógico.
- `orders` — datos del cliente, fecha deseada, método de entrega, observaciones, `admin_notes`, estado inicial `pendiente`, total snapshot, `idempotency_key`.
- `order_items` — snapshot de nombre y precio, cantidad (1–999).
- `rate_limits` — contador atómico por `ip_hash` y ventana horaria.
- `site_content` — `key` / `value` / `updated_by` / `updated_at`, con registro de claves documentado.
- `quotes` — **fuera de v1**; solo anexo de diseño en `MODELO_DATOS.md`.

## 5. Flujo de una request típica

### A) Ver el catálogo (público)

1. Navegador → `GET /catalogo`.
2. Vercel sirve el HTML de Next; si toca revalidar, el Server Component consulta Supabase con `public.ts` (anon, **sin cookies**, RLS permite `SELECT` de productos/categorías activos).
3. Next arma el HTML con Tailwind/shadcn y lo devuelve.
4. El cliente hidrata solo lo interactivo; los filtros por categoría operan sobre los datos ya cargados (sin fetch por filtro).

### B) Crear un pedido (mutación)

1. El cliente suma ítems al carrito (Context + localStorage) con una `idempotencyKey` UUID.
2. En `/carrito` el submit dispara la Server Action `crearPedido` con payload validado por Zod (máx. 20 líneas, cantidades 1–999, honeypot, teléfono normalizado e `ip_hash` (IP hasheada con `IP_HASH_SALT`)).
3. La action registra el intento con la RPC `register_order_attempt` (service role; contador atómico 5/hora por IP); si se excede devuelve `RATE_LIMITED` y no se crea el pedido.
4. La action llama a la RPC `create_order` (`SECURITY DEFINER`, atómica; service role): valida productos activos/disponibles, hace snapshot de nombre/precio desde la BD, calcula `total_amount`, genera `reference` y hace `INSERT orders` (con `ip_hash`) + `INSERT order_items` en una única transacción; la idempotencia evita duplicados por reintento.
5. La action devuelve `{ pedido, resumenWhatsApp }` (resumen truncado para `wa.me`).
6. El cliente redirige a `https://wa.me/<numero>?text=<resumen URL-encoded>`.
7. El pedido queda en BD como `pendiente`: abrir WhatsApp no confirma el pedido.

### C) Login y edición en el panel

1. Server Action `iniciarSesion` → `signInWithPassword` en Supabase Auth (límites nativos de Supabase Auth documentados).
2. Cookie httpOnly de sesión gestionada por `@supabase/ssr`; middleware (matcher `/admin/:path*`) refresca la sesión y redirige a `/admin/login` si no hay sesión.
3. Toda action admin empieza con `requireAdmin()` (sesión + `profiles.role = 'admin'`); re-cierre en `admin/layout.tsx` como defensa en profundidad.
4. Guardar producto → Zod → `UPDATE` con cliente de sesión → `revalidatePath('/catalogo')`.
5. Cambiar foto → `crearUrlSubidaImagen` → `PUT` directo del navegador a Storage → `confirmarImagenProducto` (borra el objeto anterior y revalida).
6. Guardar `site_content` → Zod contra registro de claves → `UPDATE` → `revalidatePath('/')` y páginas afectadas.
7. Editar slides del hero → UI estructurada (lista `url`/`alt` + uploader) → serialización JSON → `actualizarSiteContent` (borra del bucket los objetos que dejan de referenciarse).

## 6. Autenticación y autorización

| Aspecto | Decisión |
|---|---|
| Proveedor | Supabase Auth (email + password); sin OAuth social. |
| Roles | Único rol `admin` en `profiles.role`; extensible más adelante. |
| Sesión | Cookies httpOnly vía `@supabase/ssr` (`SameSite=Lax`, `Secure` en prod); refresh en middleware. |
| Guardia | Middleware con matcher `/admin/:path*` (excepto `/admin/login`) + re-chequeo en el layout del panel + `requireAdmin()` al inicio de **cada** action admin. |
| RLS | Público: `SELECT` en `categories` activas, `products` activos/visibles y `site_content`. `admin`: `ALL` en todo (probado con cliente autenticado). `orders`/`order_items`: sin `INSERT` directo para anon/authenticated; el alta se hace solo vía RPC `create_order`; `SELECT`/`UPDATE` solo admin. `rate_limits`: sin acceso directo; solo por RPC. `profiles`: solo el propio usuario/admin. Las RPC de pedidos tienen `EXECUTE` revocado a `anon`/`authenticated` (se invocan con service role). |
| Storage | Lectura pública de imágenes; escritura/borrado solo admin mediante URL firmada emitida por action con `requireAdmin()`. Buckets: `product-images`, `hero-images`. |
| Secretos | Service role solo en entorno servidor; nunca en `NEXT_PUBLIC_*`. |

## 7. Errores, logging, privacidad y configuración

**Errores**
- `error.tsx` global con fallback en español y botón reintentar; `not-found.tsx`.
- Zod en todo input; errores de formulario inline; envelope `{ ok, data | error }` de `CONTRATO_ACCIONES.md`.
- Errores inesperados: `console.error` estructurado y, en prod, logs de Vercel; Sentry solo si se decide más adelante.

**Logging y privacidad**
- Dev: `console` con contexto (`[pedidos]`, `[auth]`, `[admin]`).
- Prod: logs nativos de Vercel; solo eventos de negocio (pedido creado, login admin, fallos de action). **Nunca** loguear nombre, teléfono, email, observaciones ni IP en claro; jamás secretos.
- Aviso de privacidad breve en el formulario de pedido (qué datos se guardan y para qué). Política de retención/borrado: `PENDIENTE` en `datos-comerciales.md` (no se inventa).

**Cabeceras de seguridad**
- En `next.config.ts`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`.
- CSP estricta se evalúa en la auditoría (Etapa 8.2) antes de aplicarla, para no romper fuentes, Supabase ni `wa.me`.

**Configuración por entorno**
- `.env.local` dev (ignorado por git), variables en Vercel para preview/production, `.env.example` documentado.
- Públicas: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
- Privadas: `SUPABASE_SERVICE_ROLE_KEY`, `IP_HASH_SALT`, `SENTRY_DSN` (opcional).
- **No existe `WHATSAPP_NUMERO`:** WhatsApp, Instagram y zona de envío salen de `site_content`.
- Ningún dato comercial hardcodeado en componentes: sale de `site_content` o de la BD.

## 8. Riesgos vigentes

1. **Datos comerciales incompletos** (`datos-comerciales.md` con `PENDIENTE`: categorías, productos, precios, email del admin, anticipación de pedidos de catálogo, retención de datos) → bloquean la carga real; se usan placeholders marcados como tales.
2. **RLS/RPC mal escritos** → exposición o panel roto; mitigación: tests de integración de políticas y de las RPC antes de la auditoría.
3. **Pedidos anónimos** → spam; mitigación: honeypot + rate limit atómico (`register_order_attempt`) + idempotencia + RPCs con `EXECUTE` revocado a `anon`.
4. **Imágenes pesadas** → afectan LCP; mitigación: compresión cliente ≤2 MB, `next/image`, prioridad solo en el primer slide del hero, ≥1600 px solo en hero y thumbs optimizados en catálogo.
5. **Alcance del admin creciendo** → cada ítem administrable toca BD + panel + permisos; priorizar por etapas.
6. **Sin pasarela de pago/stock** → el pedido es una solicitud; la confirmación es humana y el copy debe dejarlo claro.
7. **Versiones del ecosistema** (Next/Tailwind) → fijarlas en la tarea 3.1 y validar `middleware.ts`/`proxy.ts` y la config de Tailwind antes de scaffoldear.
