# Plan de implementación — Dulce Capricho

> **Convenciones:** cada tarea = una sesión de trabajo; ramas `feature/...`, commits `feat:`/`fix:`; copy en español rioplatense; no inventar datos comerciales (placeholders marcados `PENDIENTE`); una sección pública por vez (orden fijo de `AGENTS.md`).
>
> **Supuestos:** `supabase` CLI local (Docker) para desarrollo; email del admin y fotos de hero son placeholders hasta confirmar (`datos-comerciales.md` §5–§6); mutaciones vía Server Actions siguiendo `docs/CONTRATO_ACCIONES.md`; tipos generados con `supabase gen types typescript` (sin Prisma); subida de imágenes directa a Storage con URL firmada; versiones de Next/Tailwind fijadas en 3.1; seed local fuera de `supabase/migrations/`.
>
> **Fuera de alcance v1:** presupuestos/`quotes` (solo anexo de diseño en `MODELO_DATOS.md` §9), pasarela de pago, multi-admin, CI, retención/borrado automático de datos personales (`PENDIENTE` en `datos-comerciales.md`), notificación automática de pedidos nuevos (el resumen llega por WhatsApp).

## Hitos

- **M1** (fin 3.3): proyecto en verde — lint, typecheck, tests y build pasan.
- **M2** (fin 5.3): catálogo real desde la BD → **primer E2E** (UI → BD → UI).
- **M3** (fin 6.4): pedido completo → WhatsApp → fila `pendiente` en BD → **E2E comercial**.
- **M4** (fin 8.4): auditado por Quality Engineer y corregido.
- **M5** (fin 9.3): producción con contenido real.

---

## Fase 1 — Análisis

### [x] 1.1 Análisis inicial del repo
- **Objetivo:** confirmar estado real del repo contra la documentación e identificar todo `PENDIENTE` bloqueante (email admin, proyecto Supabase, fotos de hero, categorías/productos, anticipación de pedidos de catálogo, retención de datos).
- **Archivos:** `docs/*.md`, `.gitignore`, `public/` (inventario de assets: hoy `LogoDC.jpeg` y 7 fotos en `products/`; `hero/` vacío; sin isotipo ni favicon).
- **Depende de:** —
- **Criterio:** checklist ejecutado con la estructura real; lista de pendientes confirmada y reflejada en el plan (sin modificar código).
- **Resultado (ejecutado):**
  - Repo git inicializado en rama `main` (sí hay `.git`, contra lo indicado en `AGENTS.md`), con 2 commits y cambios documentales sin commitear (`AGENTS.md`, `datos-comerciales.md`, `ARQUITECTURA.md`, `CONTRATO_ACCIONES.md`, `MODELO_DATOS.md`, `PLAN.md`).
  - Sin `package.json` de app, sin `src/`, `supabase/`, `scripts/`, `tests/`; solo `.opencode/package.json` (plugin) — se ignora.
  - `public/`: `brand/LogoDC.jpeg` (JPEG 1254×1254, 156 KB; sin SVG/isotipo/favicon), `products/` con 7 JPEG placeholder (84–300 KB; p. ej. `tartaFrutal.jpeg` 903×1600), `hero/` vacío.
  - Entorno: Node `v24.22.1`, npm `11.19.1`, `npx supabase` `3.8.0` disponible. **Bloqueante:** Docker Desktop no está integrado en WSL 2 (`docker` no se encuentra) → `supabase start`/`db reset` y tests de integración de Fase 4 no podrán correr hasta activar la integración WSL de Docker Desktop.
  - **Pendientes bloqueantes confirmados (`datos-comerciales.md`):** email/quien administra el panel (7.1, 9.1); proyecto Supabase cloud (9.1); fotos de hero (5.2 usa placeholder, 9.3); categorías y productos reales (seed local con placeholders, 9.3); anticipación mínima de pedidos de catálogo (validación definitiva 6.3a); política de retención/borrado de datos personales (aviso 6.4 y 9.3); isotipo/favicon (5.8, 9.3); límite 5 pedidos/hora/IP es sugerido (confirmar).

## Fase 2 — Diseño visual (obligatoria, sin código)

### [x] 2.1 Propuesta visual
- **Objetivo:** entregar con `ui-ux-designer`: concepto visual, paleta, tipografías, wireframes desktop/mobile, componentes, interacciones y justificación.
- **Archivos:** `docs/propuesta-diseno.md` (nuevo).
- **Depende de:** 1.1
- **Criterio:** documento con todos los puntos de `development-workflow.md` Etapa 2, sin código.

### [x] 2.2 Aprobación de la dirección visual
- **Objetivo:** iterar con el usuario hasta aprobación explícita.
- **Archivos:** `docs/propuesta-diseno.md`.
- **Depende de:** 2.1
- **Criterio:** aprobación registrada por el usuario (única puerta de entrada al código).

## Fase 3 — Andamiaje

### [x] 3.1 Scaffold Next.js
- **Objetivo:** inicializar Next.js App Router + TypeScript + Tailwind + ESLint con **versiones exactas fijadas** en `package.json`; verificar `middleware.ts` vs `proxy.ts` y la configuración de Tailwind (v4 CSS-first o `tailwind.config.ts`) antes de crear la estructura de carpetas; configurar `images.remotePatterns` en `next.config.ts` para el dominio del bucket de Supabase (leyendo `NEXT_PUBLIC_SUPABASE_URL`).
- **Archivos:** `package.json`, `next.config.ts`, `tsconfig.json`, config de Tailwind según versión, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`.
- **Depende de:** 2.2
- **Criterio:** `npm run dev` sirve home placeholder; `npm run lint` y `npm run build` pasan; versiones fijadas, decisión `middleware`/`proxy` registrada y `remotePatterns` acepta el dominio de Storage.
- **Resultado (ejecutado):**
  - **Versiones exactas fijadas (sin `^`/`~`):** `next 16.5.3`, `react 19.3.1`, `react-dom 19.3.1`, `tailwindcss 4.3.5`, `@tailwindcss/postcss 4.3.5`, `typescript 5.9.3`, `eslint 9.39.5`, `eslint-config-next 16.5.3`, `@types/node 24.19.5`, `@types/react 19.3.4`, `@types/react-dom 19.3.0`.
    - TypeScript 7.1.2 **no** se usó: `eslint-config-next@16.5.3` y `typescript-eslint` declaran peer `typescript >=4.8.4 <6.1.0`. Se fijó la última 5.x estable (`5.9.3`).
    - ESLint 10.17.0 **no** se usó: aunque `eslint-config-next` acepta `>=9.0.0`, `eslint-plugin-react@7.37.5`, `eslint-plugin-jsx-a11y@6.10.2` y `eslint-plugin-import@2.32.0` declaran peer hasta ESLint 9. Se fijó la última 9.x (`9.39.5`); npm la marca como versión sin soporte activo, pero es la última compatible con el árbol de `eslint-config-next`.
  - **Tailwind v4 CSS-first:** `@import "tailwindcss"` + `@theme` en `src/app/globals.css` con tokens de paleta y familias (la carga de `next/font` y la escala tipográfica completa quedan para 3.2). Sin `tailwind.config.ts`; plugin `@tailwindcss/postcss` en `postcss.config.mjs`.
  - **`middleware.ts` vs `proxy.ts`:** en Next 16.5.3 la convención vigente es **`proxy.ts`** (export `proxy`; `middleware` queda como alias legado; el propio runtime de Next lo describe como “proxy (previously called middleware)”). Decisión: la guardia de sesión de 4.6/7.1 se implementará en `src/proxy.ts` con matcher `/admin/:path*`, no en `middleware.ts`. Verificado en `node_modules/next/dist/lib/constants.js` (`PROXY_FILENAME`/`PROXY_LOCATION_REGEXP`) y mensajes de `next/dist/build/analysis/get-page-static-info.js`.
  - **`images.remotePatterns`:** se deriva de `NEXT_PUBLIC_SUPABASE_URL` con `new URL()` → `{ protocol, hostname, port (si existe), pathname: "/storage/v1/object/public/**" }`. Si la variable falta, es inválida o no es `http(s)`, devuelve `[]` y emite un warning sin romper el build.
  - **Cabeceras de seguridad:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN` en `next.config.ts`; verificadas en respuesta HTTP real.
  - **Estructura creada:** `src/app`, `src/components`, `src/lib`, `src/actions`, `src/hooks`, `src/types`, `tests/{unit,integration,e2e}`, `scripts`, `supabase/migrations` (con `.gitkeep` en las vacías), `.env.example` (sin `WHATSAPP_NUMERO`).
  - **Validaciones reales:** `npm run lint` OK (exit 0); `npm run typecheck` OK (exit 0); `npm run build` OK (exit 0, Next 16.5.3/Turbopack, `/` estática); smoke `npm run dev` → `GET /` 200 con título y cabeceras de seguridad, proceso detenido. `remotePatterns` probado con URL https, URL local con puerto, URL inválida y variable ausente.
  - **Nota:** `next dev` agregó automáticamente los bloques `nextjs-agent-rules`/`nextjs-agent-upgrade` en `AGENTS.md` y el build ajustó `tsconfig.json` (`jsx: react-jsx`). Sin commit ni push.

### [x] 3.2 Sistema de diseño de marca
- **Objetivo:** tokens de paleta (Crema, Rosa pastel, Chocolate, Rosa frutilla, Blanco, Marrón tinta), `Fraunces` + `DM Sans` vía `next/font`, shadcn/ui inicial, sin looks genéricos.
- **Archivos:** `src/app/globals.css`, config de tema Tailwind, `src/components/ui/*`.
- **Depende de:** 2.2, 3.1
- **Criterio:** componentes shadcn renderizan con los tokens; contraste verificado manualmente contra la paleta.

### [x] 3.3 Tooling de calidad
- **Objetivo:** Vitest + Playwright configurados, scripts `lint`/`typecheck`/`test`/`test:e2e`/`build`, `.env.example` documentado.
- **Archivos:** `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `package.json`, `tests/unit/smoke.test.ts`, `tests/e2e/smoke.spec.ts`.
- **Depende de:** 3.1
- **Criterio:** `npm test` y `npx playwright test` pasan en local (smoke) → **M1**.
- **Resultado (ejecutado):** `npm test` 8/8 en verde; lint, typecheck y build OK. `npx playwright test` queda bloqueado en este WSL por librerías del sistema faltantes (`libnspr4.so`, `libnss3.so`, `libasound.so.2`); con esas librerías extraídas en `/tmp/opencode/pw-libs` + `LD_LIBRARY_PATH`, el smoke E2E pasa 1/1 (4.3 s). Pendiente de entorno: instalar deps de Chromium con permisos de administrador.

### [x] 3.4 Libs base
- **Objetivo:** registrar claves de `site_content` con defaults (según `MODELO_DATOS.md` §2), `buildWhatsAppUrl` con truncado de resumen, `format` de precios ARS / fechas es-AR / normalización de teléfono AR, constantes de estados y límites.
- **Archivos:** `src/lib/content.ts`, `src/lib/whatsapp.ts`, `src/lib/format.ts`, `src/lib/constants.ts`.
- **Depende de:** 3.1
- **Criterio:** tests unitarios de `buildWhatsAppUrl`, defaults/validación de claves y normalización de teléfono en verde; desbloquea Header (5.1), Hero (5.2), Personalizadas (5.4) y Contacto (5.6).

## Fase 4 — Datos

### [x] 4.1a Esquema SQL base (`0001_init.sql`)
- **Objetivo:** `supabase/config.toml` + migración con los 4 enums (`role`, `product_availability`, `order_status`, `fulfillment_method`), 7 tablas (`profiles`, `categories`, `products`, `orders`, `order_items`, `rate_limits`, `site_content`) con todos los `CHECK`/`UNIQUE`/FK de `MODELO_DATOS.md` §2, índices (incluido el parcial `WHERE is_active`), trigger `moddatetime`. `quotes` **no** se incluye.
- **Archivos:** `supabase/config.toml`, `supabase/migrations/0001_init.sql`.
- **Depende de:** 3.1
- **Criterio:** `supabase db reset` local aplica limpio; verificación por SQL de tablas, índices y trigger.

### [x] 4.1b Tipos TypeScript generados
- **Objetivo:** generar `src/types/database.ts` con `supabase gen types typescript` desde la migración aplicada; documentar cómo regenerarlos.
- **Archivos:** `src/types/database.ts`, script npm `db:types` en `package.json`.
- **Depende de:** 4.1a
- **Criterio:** `tsc --noEmit` pasa y los tipos incluyen `orders.idempotency_key`, `orders.admin_notes`, `rate_limits` y los enums.

### [x] 4.2 Políticas RLS (`0002_rls.sql`)
- **Objetivo:** RLS por tabla según `MODELO_DATOS.md` §6: público `SELECT` de categorías/productos activos y `site_content`; admin `ALL`; `orders`/`order_items` sin `INSERT` directo (solo RPC) y `SELECT`/`UPDATE` solo admin; `profiles` propio/admin; `rate_limits` solo RPC.
- **Archivos:** `supabase/migrations/0002_rls.sql`.
- **Depende de:** 4.1a
- **Criterio:** `supabase db reset` aplica limpio; `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` verificado en todas las tablas.

### [x] 4.3 Storage: buckets y políticas (`0003_storage.sql`)
- **Objetivo:** buckets `product-images` y `hero-images` (lectura pública, escritura/borrado solo admin autenticado) + límites **a nivel bucket** coherentes con `CONTRATO_ACCIONES.md`: `file_size_limit = 2621440` (2,5 MB) y `allowed_mime_types = ['image/jpeg','image/png','image/webp']` en ambos buckets (backstop real ante la validación declarativa de la URL firmada).
- **Archivos:** `supabase/migrations/0003_storage.sql`.
- **Depende de:** 4.1a
- **Criterio:** `supabase db reset` aplica; lectura pública de un objeto de prueba OK; escritura anónima denegada; subida de >2,5 MB o de tipo no permitido rechazada por el bucket.

### [x] 4.4 RPCs de pedidos (`0004_functions.sql`)
- **Objetivo:** `register_order_attempt(p_ip_hash)` (contador atómico por ventana de 1 hora, límite 5) y `create_order(p_payload)` (`SECURITY DEFINER`: valida productos activos/disponibles, snapshot de nombre/precio, total, `reference` único, idempotencia por `idempotency_key`, persiste `ip_hash`, INSERT atómico de `orders` + `order_items`) con `REVOKE EXECUTE` de `PUBLIC`/`anon`/`authenticated` y `GRANT` solo a `service_role` (no invocables vía PostgREST con la anon key).
- **Archivos:** `supabase/migrations/0004_functions.sql`.
- **Depende de:** 4.1a
- **Criterio:** `supabase db reset` aplica; invocación manual por SQL de prueba crea pedido + ítems y devuelve el pedido existente ante misma `idempotency_key`; `search_path` fijado; invocación con la anon key rechazada (`permission denied`) e invocada con service role OK.

### [x] 4.5 Seed local de datos placeholder
- **Objetivo:** categorías + productos de prueba usando las 7 fotos de `public/products/` (marcados como placeholder), `site_content` con defaults (WhatsApp e Instagram confirmados; resto `PENDIENTE`), producto con precio `NULL` ("consultar"). **Solo local**, nunca en `migrations/`.
- **Archivos:** `supabase/seed.sql`.
- **Depende de:** 4.1a
- **Criterio:** tras `supabase db reset`, `SELECT` devuelve filas y el producto "consultar" está presente; `supabase/seed.sql` no se aplica en producción (documentado en 9.1).

### [x] 4.6 Clientes Supabase, env y helper de autorización
- **Objetivo:** `public.ts` (anon sin cookies, SSG/ISR), `server.ts` (cookies/sesión; escrituras admin), `admin.ts` (service role; solo `scripts/create-admin.ts` e invocación de RPC de pedidos), `client.ts` (navegador anon si hace falta), `middleware.ts` (refresh de sesión) + `src/lib/auth.ts` con `requireAdmin()`; matcher de middleware limitado a `/admin/:path*`; `.env.example` con `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `IP_HASH_SALT`, `SENTRY_DSN` (opcional). Sin `WHATSAPP_NUMERO`.
- **Archivos:** `src/lib/supabase/{public,server,admin,client,middleware}.ts`, `middleware.ts`, `src/lib/auth.ts`, `.env.example`.
- **Depende de:** 3.1, 4.1a
- **Criterio:** script de verificación lee productos con `public.ts` y con service role; service role jamás en `NEXT_PUBLIC_*` y con uso acotado (create-admin + RPC de pedidos); `requireAdmin()` devuelve `UNAUTHORIZED`/`FORBIDDEN` según corresponda; `next/image` acepta el dominio del bucket (remotePatterns de 3.1).

### [x] 4.7a Reset de Supabase local para tests
- **Objetivo:** script npm `db:test:reset` que levanta el stack si hace falta (`supabase start`) y aplica `db reset` + `seed.sql`; la suite de integración corre contra un stack ya levantado (el ciclo de vida Docker queda fuera de Vitest).
- **Archivos:** scripts en `package.json`.
- **Depende de:** 4.2, 4.5
- **Criterio:** `npm run db:test:reset` deja la BD local limpia y sembrada de forma reproducible.

### [x] 4.7b Helpers y fixtures de integración
- **Objetivo:** helpers para clientes anon/authenticated/service y fixtures de pedidos/productos; base para los tests de 4.8 y para Playwright local.
- **Archivos:** `tests/integration/helpers/*`.
- **Depende de:** 3.3, 4.6, 4.7a
- **Criterio:** un test smoke de integración pasa de forma reproducible tras `db:test:reset`.

### [x] 4.8 Tests de RLS y RPC
- **Objetivo:** cubrir con Vitest: anon `SELECT` OK / `INSERT` denegado en `orders`, anon sin `EXECUTE` sobre las RPC de pedidos, admin `ALL` con cliente authenticated, `create_order` (snapshot, total, producto no disponible/inactivo, idempotencia) y `register_order_attempt` (límite y concurrencia → 6.º intento rechazado).
- **Archivos:** `tests/integration/rls.test.ts`, `tests/integration/orders-rpc.test.ts`.
- **Depende de:** 4.4, 4.7a, 4.7b
- **Criterio:** `npm test` verde.

## Fase 5 — Sitio público (orden fijo de secciones)

### [x] 5.1 Header
- **Objetivo:** logo (`public/brand/LogoDC.jpeg` sin deformar), nav (Inicio, Catálogo, Personalizadas, Nosotros, Contacto), acceso a WhatsApp, mobile responsive con menú accesible.
- **Archivos:** `src/components/layout/Header.tsx`, `src/app/layout.tsx`.
- **Depende de:** 3.2, 3.4
- **Criterio:** nav navega a todas las rutas; teclado y foco visibles; responsive verificado en 3 tamaños; WhatsApp armado con `lib/whatsapp.ts`.

### [x] 5.2 Hero
- **Objetivo:** texto fijo ("Un poquito de dulzura para cada momento") + carrusel fade con controles manuales accesibles, indicadores, pausa ante interacción, autoplay moderado, `prefers-reduced-motion`; CTAs "Descubrí nuestras tortas" / "Hacé tu pedido".
- **Archivos:** `src/components/home/Hero.tsx`, `src/components/home/Carousel.tsx`.
- **Depende de:** 3.4, 4.5, 4.6, 5.1
- **Criterio:** carrusel funciona con mouse y teclado y pausa con reduced-motion; LCP del primer slide con prioridad; slides y título leídos de `site_content` con fallback a `lib/content.ts` (placeholder `PENDIENTE`); los CTAs apuntan a `/catalogo` y `/carrito` (rutas creadas en 5.3 y 6.2, documentado como conocido).

### [x] 5.3 Catálogo → **Hito M2**
- **Objetivo:** `/catalogo` con grilla responsive, filtros por categoría (client-side sobre datos ya cargados), tarjeta con foto/nombre/descripción/precio ("consultar" si `NULL`)/disponibilidad (`availability`); lectura SSG+ISR con `public.ts` (sin cookies) y revalidación desde el panel.
- **Archivos:** `src/app/catalogo/page.tsx`, `src/components/catalogo/*`.
- **Depende de:** 3.4, 4.5, 4.6, 4.7a, 5.2
- **Criterio:** los productos mostrados vienen de la BD (seed local); filtros funcionan sin fetch; tests + build en verde → **E2E #1**. La verificación panel → catálogo (edición sin deploy y revalidación) queda en la tarea 7.4.

### [x] 5.4 Personalizadas
- **Objetivo:** página con copy real de `datos-comerciales.md` §4 (sabores/tamaños, 1 semana de anticipación) y CTA a WhatsApp con mensaje prearmado. Sin formulario de presupuestos (fuera de v1).
- **Archivos:** `src/app/personalizadas/page.tsx`.
- **Depende de:** 3.4, 5.3
- **Criterio:** CTA abre wa.me con el texto correcto; número tomado de `site_content`/`lib/content.ts`.

### [x] 5.5 Nosotros
- **Objetivo:** presentación del emprendimiento leyendo `site_content` con fallback en `lib/content.ts` (textos del usuario pendientes → placeholder marcado).
- **Archivos:** `src/app/nosotros/page.tsx`.
- **Depende de:** 4.6, 5.4
- **Criterio:** sin datos duros en componentes; cambiar un valor en `site_content` cambia la página tras revalidar.
- **Resultado (ejecutado):** sección y página eliminadas por decisión del usuario (2026-12-29): sin ruta `/nosotros`, sin enlaces en Header/Footer/sitemap, sin claves `nosotros.title`/`nosotros.body` en `site_content` ni seed/tests.

### [x] 5.6 Contacto
- **Objetivo:** WhatsApp + Instagram + zona de envío (`contact.zona_envio`, hoy `Lomas de Zamora` confirmada), todo leído de `site_content`. Sin dirección ni horarios inventados.
- **Archivos:** `src/app/contacto/page.tsx`.
- **Depende de:** 5.5
- **Criterio:** solo datos confirmados visibles; links externos accesibles (`rel`, foco); ningún dato de contacto hardcodeado.

### [x] 5.7 Footer
- **Objetivo:** información general y redes, cierre de la sección de navegación.
- **Archivos:** `src/components/layout/Footer.tsx`.
- **Depende de:** 5.6
- **Criterio:** todas las secciones del orden fijo implementadas; smoke E2E de navegación completa.

### [x] 5.8 Errores y SEO básico
- **Objetivo:** `error.tsx`, `not-found.tsx` en español; metadata por página (incluye `icons`/favicon, integrado cuando los assets de `datos-comerciales.md` §5 estén confirmados — hoy `PENDIENTE`), `sitemap.ts`, `robots.ts`.
- **Archivos:** `src/app/{error,not-found,sitemap,robots}.*`, metadata en cada `page.tsx`.
- **Depende de:** 5.7
- **Criterio:** ruta inexistente muestra `not-found`; `npm run build` genera sitemap.

## Fase 6 — Pedidos (E2E comercial)

### [x] 6.1 Carrito
- **Objetivo:** `CarritoProvider` (Context + localStorage), `useCarrito`, botón "Agregar al carrito" en el catálogo, contador en el header, `idempotencyKey` UUID persistida con el carrito y tope de 20 líneas.
- **Archivos:** `src/components/pedido/CarritoProvider.tsx`, `src/hooks/useCarrito.ts`.
- **Depende de:** 5.3
- **Criterio:** el carrito persiste tras recargar (test unitario del storage + verificación manual); la key se mantiene ante recarga y se renueva al vaciar el carrito.
- **Resultado (ejecutado):**
  - Dominio puro en `src/lib/carrito.ts`: estado `{ items, idempotencyKey }`, storage versionado `dulce-capricho.carrito.v1`, lectura con saneamiento (JSON roto, ítems inválidos, duplicados, cantidades 1–999, tope 20 líneas), UUID v4 con fallback, total `null` si algún precio es `null` y renovación de key al vaciar o quitar el último ítem. Fallback en memoria si `localStorage` no está disponible.
  - `CarritoProvider` sobre `useSyncExternalStore` (sin parpadeo de hidratación), sincronización entre pestañas con evento `storage`; `useCarrito` con guarda fuera del provider.
  - `ProductCard` conectado al carrito real; `CatalogGrid` anuncia éxito por `aria-live` y muestra el mensaje de límite de 20 líneas; header con badge de unidades (oculto antes de hidratar y en 0, tope visual “99+”, `aria-label` dinámico y pulso desactivado con `prefers-reduced-motion`).
  - Validación: `npm run lint` OK, `npm run typecheck` OK, `npm test` 8 archivos / 105 tests en verde (incluye `tests/unit/carrito.test.ts`), `npm run build` OK. Playwright E2E bloqueado en este WSL por librerías faltantes (`libnspr4.so`, limitación conocida de 3.3), por lo que la verificación manual en navegador queda pendiente en un entorno con Chromium funcional.

### [x] 6.2 Página /carrito
- **Objetivo:** lista de ítems, cantidades (1–999), total (o "a confirmar" si algún precio es `NULL`), vaciar carrito.
- **Archivos:** `src/app/carrito/page.tsx`, `src/components/pedido/ItemCarrito.tsx`.
- **Depende de:** 6.1
- **Criterio:** producto "consultar" muestra total "a confirmar" (regla 9); cantidades 1–999; máximo 20 líneas.
- **Resultado (ejecutado):**
  - Dominio ampliado en `src/lib/carrito.ts` con `calcularSubtotalItem` (null si el precio es a consultar) y `restaurarItem` (inserción en la posición original, suma sobre ítem existente con tope 999 y respeto del límite de 20 líneas), expuesto en `useCarrito`/`CarritoProvider`.
  - Ruta `/carrito` (Server Component con metadata, canonical y H1) y componentes client `CarritoContenido`, `ItemCarrito` y `ResumenCarrito`: estado vacío con CTA a `/catalogo`, skeleton estático durante la hidratación, lista con foto/nombre/precio unitario/subtotal, control de cantidad accesible (1–999), quitar con toast “Deshacer” (5 s) que restaura el ítem en su posición, diálogo de confirmación para vaciar con foco inicial en Cancelar, total en vivo y resumen con aviso de que abrir WhatsApp no confirma el pedido y envío a coordinar.
  - Se omitieron a propósito formulario, envío y Server Action (corresponden a 6.3/6.4). Tests nuevos de subtotal y restauración.
  - Validación: `npm run lint` OK, `npm run typecheck` OK, `npm test` 8 archivos / 107 tests en verde, `npm run build` OK (ruta `/carrito` estática). Verificación manual/E2E en navegador pendiente por `libnspr4.so` faltante en este WSL.

### [x] 6.3a Server Action `crearPedido` + RPC `create_order`
- **Objetivo:** Zod según `CONTRATO_ACCIONES.md` §3 y §4, honeypot (rechazo con `VALIDATION_ERROR` genérica, sin `details` ni nombre del campo), normalización de teléfono, cálculo de `ip_hash`, llamada a `create_order` (con service role), mapeo de errores (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`) y `revalidatePath`.
- **Archivos:** `src/actions/pedidos.ts`, `src/lib/validations/pedido.ts`.
- **Depende de:** 3.4, 4.4, 4.6, 6.2
- **Criterio:** tests de integración confirman snapshot de precios desde la BD (no del cliente), devolución del pedido existente ante reenvío con misma `idempotencyKey` y que el honeypot no crea pedido.
- **Resultado (ejecutado):**
  - `zod@4.6.7` agregado como dependencia directa exacta; tipos de envelope en `src/types/acciones.ts` y salida en `src/types/pedidos.ts`.
  - `src/lib/validations/pedido.ts`: schema completo (1–20 líneas sin duplicados, cantidades 1–999, nombre 2–120, teléfono normalizado con `normalizarTelefonoAR`, email opcional, fecha real y estrictamente futura en `America/Argentina/Buenos_Aires`, fulfillment opcional, observaciones ≤1000, `idempotencyKey` UUID v4) con mensajes en español rioplatense. Honeypot se evalúa antes de Zod: cualquier valor no vacío devuelve `VALIDATION_ERROR` genérica sin `details` ni nombre del campo.
  - `src/lib/pedidos.ts`: extracción de IP (`x-forwarded-for` → `x-real-ip` → `sin-ip`), hash HMAC-SHA256 con `IP_HASH_SALT` (64 hex), mapeo de errores RPC y parseo defensivo de la respuesta de `create_order`.
  - `src/actions/pedidos.ts`: `crearPedido(input: unknown)` valida, hashea la IP, invoca `create_order` con service role, mapea errores (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR`), loguea solo contexto/código sin PII y ejecuta `revalidatePath('/admin')` tras éxito. Salida: `{ pedido: { id, referencia, estado, totalAmount, fechaDeseada } }` (el resumen WhatsApp y el rate limit se agregan en 6.3b).
  - `0004_functions.sql`: `create_order` distingue `producto inexistente` (inexistente o `is_active = false`) de `producto no disponible` (`no_disponible`) y devuelve también `customerName`, `fulfillment` y `customerNotes` guardados en ambas ramas (nuevo pedido e idempotente), para armar el resumen con datos persistidos. Se ejecutó `npx supabase db reset`.
  - Tests `tests/integration/crear-pedido.test.ts`: snapshot de precio unitario/nombre desde BD ignorando valores del cliente (incluido total), teléfono normalizado, `ip_hash` de 64 hex sin IP en claro, producto a consultar con total `null`, idempotencia con una sola fila en `orders` y honeypot sin crear pedido ni revalidar. Mocks de `next/headers` y `next/cache`; fixtures con cleanup.
  - Validación: `npm run lint` OK, `npm run typecheck` OK, `npm test` 9 archivos / 111 tests en verde, `npm run build` OK.

### [x] 6.3b Rate limit + resumen WhatsApp
- **Objetivo:** integrar `register_order_attempt` (service role) antes de crear el pedido y truncado del resumen para `wa.me`.
- **Archivos:** `src/actions/pedidos.ts`, `src/lib/whatsapp.ts`.
- **Depende de:** 6.3a
- **Criterio:** 6.º pedido/hora desde misma IP devuelve `RATE_LIMITED` y **no** inserta fila; resumen respeta el largo máximo.
- **Resultado (ejecutado):**
  - `crearPedido` invoca `register_order_attempt` con el `ip_hash` antes de `create_order`; si el contador supera `MAX_ORDERS_PER_HOUR_PER_IP` (5) devuelve `RATE_LIMITED` con mensaje “Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.” sin crear el pedido. Errores o respuestas inválidas de la RPC se tratan como `INTERNAL_ERROR` sin loguear PII.
  - `construirResumenWhatsApp` en `src/lib/pedidos.ts` arma el mensaje con los datos persistidos devueltos por `create_order` (cliente, referencia, ítems, total, fecha, entrega y observaciones) y lo trunca con `truncarMensaje`/`MAX_LENGTH` (1800). La salida de la action pasa a `{ pedido, resumenWhatsApp }`.
  - Tests: sexto intento desde la misma IP devuelve `RATE_LIMITED` y no inserta fila; reintento idempotente devuelve el resumen del pedido original (datos persistidos, no los del reintento); resumen con 20 ítems y notas largas respeta `MAX_LENGTH` y termina en elipsis. Se limpian `orders`, `rate_limits` y fixtures de prueba.
  - Validación: `npm run lint` OK, `npm run typecheck` OK, `npm test` 10 archivos / 114 tests en verde, `npm run build` OK.

### [x] 6.3c Tests de la action de pedidos
- **Objetivo:** tests unitarios (Zod, límites, teléfono, honeypot) e integración (idempotencia, rate limit, errores controlados en español).
- **Archivos:** `tests/unit/pedido.test.ts`, `tests/integration/crear-pedido.test.ts`.
- **Depende de:** 6.3b, 4.8
- **Criterio:** `npm test` verde.
- **Resultado (ejecutado):**
  - Unitarios (`tests/unit/pedido.test.ts`): schema Zod válido/inválido (1–20 líneas, duplicados, cantidades 1–999 enteras, nombre, teléfono normalizado en variantes argentinas, email opcional/límite, fecha real y estrictamente futura en Argentina, fulfillment, observaciones ≤1000, `idempotencyKey` UUID v4), formato de `details` en español, honeypot, extracción de IP y fallbacks, HMAC-SHA256 con salt, mapeo de errores RPC (`NOT_FOUND`, `CONFLICT`, `VALIDATION_ERROR`, `INTERNAL_ERROR`), parseo defensivo de la respuesta RPC y resumen WhatsApp (datos, total a confirmar, truncado a `MAX_LENGTH`).
  - Integración (`tests/integration/crear-pedido.test.ts`): snapshot de precios/nombres desde BD, teléfono normalizado, `ip_hash` persistido de 64 hex sin IP en claro, idempotencia con resumen del pedido original, honeypot genérico sin fila ni revalidación, `CONFLICT` por producto no disponible, `NOT_FOUND` por inexistente/inactivo, `VALIDATION_ERROR` con detalles y sin consumir rate limit, `RATE_LIMITED` al 6.º intento sin insertar fila, `INTERNAL_ERROR` controlado si falta `IP_HASH_SALT`, y `revalidatePath('/admin')` en éxito. Fixtures y filas de `orders`/`rate_limits` con cleanup.
  - Validación final: `npm run lint` OK, `npm run typecheck` OK, `npm test` 10 archivos / 136 tests en verde, `npm run build` OK. E2E Playwright sigue pendiente por `libnspr4.so` en este WSL (no aplica al alcance de 6.3c).

### [x] 6.4 Formulario + resumen WhatsApp → **Hito M3**
- **Objetivo:** datos del cliente, fecha deseada, fulfilment (envío/retiro, opcional), observaciones, aviso de privacidad breve (qué datos se guardan y para qué); al enviar: redirigir a `wa.me` con resumen URL-encoded; pedido queda `pendiente` y el copy aclara que abrir WhatsApp **no** confirma.
- **Archivos:** `src/components/pedido/FormPedido.tsx`, `tests/e2e/pedido.spec.ts`.
- **Depende de:** 5.4, 6.3c
- **Criterio:** E2E Playwright: catálogo → carrito → submit → URL wa.me correcta y fila `pendiente` en BD → **E2E #2**.
- **Resultado (ejecutado):**
  - `src/lib/form-pedido.ts` concentra validación cliente (nombre, teléfono, email opcional, fecha mínima mañana en `America/Argentina/Buenos_Aires`, entrega opcional, observaciones ≤1000) y mapeo de errores del servidor a mensajes por campo.
  - `FormPedido` con todos los campos, errores inline, foco accesible en el primer error, resumen de error general, honeypot invisible, contador de observaciones y estado de carga; el botón “Enviar pedido por WhatsApp” no confirma el pedido y el aviso es explícito.
  - Integración en `CarritoContenido`/`ResumenCarrito`: formulario debajo del resumen en mobile y columna izquierda en desktop, entrega sin preseleccionar con botón “Quitar selección”, resumen de WhatsApp URL-encoded, guardado de referencia/URL en `sessionStorage`, vaciado del carrito y navegación en la misma pestaña a `wa.me`; fallback visual `PedidoPendiente` si la navegación no ocurre.
  - `src/lib/pedido-pendiente.ts` con store sobre `sessionStorage`, fallback en memoria y parseo defensivo; `src/hooks/useMontado.ts` evita parpadeos de hidratación.
  - Playwright local desbloqueado: `scripts/setup-playwright-libs.sh` descarga/extrae `libnspr4`, `libnss3` y `libasound2t64` en `.playwright-libs/lib` (ignorado por git), `playwright.config.ts` inyecta `LD_LIBRARY_PATH` y `npm run test:e2e` ejecuta el setup.
  - E2E #2 (`tests/e2e/pedido.spec.ts` + helper Supabase local): catálogo → agregar “Tarta frutal” → carrito → completar formulario → interceptar `wa.me` → validar URL/número/resumen → consultar con service role la fila `orders` (`pendiente`, datos del cliente, fecha, retiro, observaciones, total, idempotency key) y `order_items` (snapshot nombre/precio/cantidad) → limpiar pedido y `rate_limits`.
  - Smoke existente corregido: `describe` anidado inválido extraído, label “Tartas frutales” y chequeo case-insensitive de `robots.txt`.
  - Validación final: `npm run lint` OK, `npm run typecheck` OK, `npm test` 11 archivos / 148 tests en verde, `npm run build` OK, `npm run test:e2e` 6/6 tests en verde (Chromium local).

## Fase 7 — Panel de administración

### [ ] 7.1 Login y guardia
- **Objetivo:** `/admin/login` con Supabase Auth, cookies httpOnly (`SameSite=Lax`, `Secure` en prod), actions `iniciarSesion`/`cerrarSesion`, middleware con matcher `/admin/:path*`, re-chequeo en el layout, `requireAdmin()` en cada action admin, logout; alta del admin con `scripts/create-admin.ts` (service role) y email placeholder `PENDIENTE`. Recuperación de contraseña: **reset documentado** (Supabase Dashboard o re-ejecutar `create-admin`); flujo self-service por email, fuera de v1.
- **Archivos:** `src/app/admin/login/page.tsx`, `src/actions/auth.ts`, `middleware.ts`, `src/app/admin/layout.tsx`, `scripts/create-admin.ts`.
- **Depende de:** 4.6
- **Criterio:** sin sesión `/admin` redirige a login (con `/admin/login` excluido de la redirección); con sesión entra; logout limpia cookie; action admin invocada sin sesión devuelve `UNAUTHORIZED`; documentar límites nativos de Supabase Auth para login y el procedimiento de recuperación de contraseña.

### [ ] 7.2 Dashboard
- **Objetivo:** pedidos pendientes primero (usa índice `(status, created_at DESC)`), accesos rápidos a secciones.
- **Archivos:** `src/app/admin/page.tsx`.
- **Depende de:** 7.1
- **Criterio:** con pedidos de prueba, los `pendiente` aparecen arriba.

### [ ] 7.3 CRUD categorías
- **Objetivo:** alta/edición/borrado lógico con validación Zod; editar `name`, `slug`, `description`, `sort_order`, `is_active` (nombre único entre activos, respaldado por el índice parcial de 4.1a); `revalidatePath('/catalogo')`. No hay borrado duro desde el panel.
- **Archivos:** `src/actions/categorias.ts`, `src/app/admin/categorias/*`, `src/components/admin/*`.
- **Depende de:** 5.3, 7.1
- **Criterio:** crear/editar/borrar desde el panel sin tocar código; errores inline en español; nombre o slug duplicado entre activos → `CONFLICT`; catálogo revalidado.

### [ ] 7.4 CRUD productos
- **Objetivo:** alta/edición/borrado lógico, precio "consultar" (`null`), disponibilidad (`availability`), categoría, tamaños/ingredientes/alérgenos, imagen, orden, activo; `revalidatePath('/catalogo')` tras cada escritura.
- **Archivos:** `src/actions/productos.ts`, `src/app/admin/productos/*`.
- **Depende de:** 7.1, 7.3
- **Criterio:** precio editado en el panel aparece en `/catalogo` sin deploy; slug duplicado → `CONFLICT` inline; producto "consultar" y los 3 estados de disponibilidad se editan y persisten.

### [ ] 7.5a Storage y backend de imágenes
- **Objetivo:** action `crearUrlSubidaImagen` (URL firmada, bucket `product-images`/`hero-images`, validación MIME/tamaño declarados, nombre aleatorio UUID + extensión), `confirmarImagenProducto`/`eliminarImagenProducto`, borrado del objeto anterior al reemplazar y limpieza del objeto recién subido si falla la confirmación. La limpieza de objetos `hero-images` quitados de los slides queda en 7.7b; los uploads abandonados son un límite conocido documentado.
- **Archivos:** `src/actions/imagenes.ts`, `src/lib/validations/imagen.ts`.
- **Depende de:** 4.3, 4.6, 7.1
- **Criterio:** subida directa del navegador funciona sin pasar por Vercel; tipo/tamaño inválido → `UNSUPPORTED_MEDIA_TYPE`/`PAYLOAD_TOO_LARGE`; reemplazar borra el objeto anterior; la emisión de URL firmada funciona con el cliente de sesión (o con service role tras `requireAdmin`, si Storage lo exige).

### [ ] 7.5b `UploaderImagen` (UI)
- **Objetivo:** componente reutilizable (productos y hero) con compresión cliente ≤2 MB, preview, estados de carga/error, integración con `crearUrlSubidaImagen`.
- **Archivos:** `src/components/admin/UploaderImagen.tsx`, `src/app/admin/productos/*`.
- **Depende de:** 7.4, 7.5a
- **Criterio:** subir foto la muestra en el catálogo; reemplazar borra la anterior; errores de tamaño/formato controlados y en español.

### [ ] 7.6a Listado, filtros y detalle de pedidos
- **Objetivo:** listado con filtros por estado y fechas, límite 50 + "cargar más" (orden `created_at DESC`), detalle con snapshot de ítems/precios, notas del cliente, `admin_notes` y botón "Escribir por WhatsApp" (`wa.me` con el teléfono normalizado del pedido y saludo prearmado, vía `lib/format` + `lib/whatsapp`).
- **Archivos:** `src/app/admin/pedidos/*`, `src/actions/pedidos-admin.ts`.
- **Depende de:** 6.3c, 7.2
- **Criterio:** pedidos de prueba visibles con filtros; detalle muestra snapshot aunque el producto haya cambiado; el botón abre WhatsApp con el número del cliente; tras 50 pedidos aparece "cargar más" (paginación completa fuera de v1).

### [ ] 7.6b Transiciones de estado
- **Objetivo:** action `transicionarPedido` con el mapa de `MODELO_DATOS.md` §5, edición de `admin_notes`/`fulfillment`; estados inválidos → error en español.
- **Archivos:** `src/actions/pedidos-admin.ts`, `src/app/admin/pedidos/*`.
- **Depende de:** 7.6a
- **Criterio:** `pendiente → entregado` directo rechazado por la action (`CONFLICT`); `pendiente → confirmado → en_preparacion → entregado` funciona.

### [ ] 7.7a Editor de textos del sitio
- **Objetivo:** editar `site_content` de Contacto y Footer con formularios tipados y Zod contra el registro de claves; `revalidatePath` de las páginas afectadas. Sin JSON crudo.
- **Archivos:** `src/actions/site-content.ts`, `src/app/admin/site-content/*`.
- **Depende de:** 5.7, 7.1
- **Criterio:** cambiar el texto de Contacto desde el panel lo refleja la página pública sin deploy; clave desconocida o exceso de longitud → `VALIDATION_ERROR` inline.

### [ ] 7.7b Editor de slides del hero
- **Objetivo:** UI estructurada (lista de slides con `url`/`alt` + `UploaderImagen` al bucket `hero-images`, reordenar, agregar/quitar, 1–10 slides) que serializa al JSON de `hero.slides`; al guardar, borra del bucket los objetos `hero-images` que dejan de referenciarse en la lista; revalida `/`.
- **Archivos:** `src/actions/site-content.ts`, `src/app/admin/site-content/*`.
- **Depende de:** 7.5b, 7.7a
- **Criterio:** agregar/reemplazar/quitar un slide desde el panel se refleja en el hero sin deploy y el slide quitado libera su objeto del bucket; JSON inválido o >10 slides → validación inline.

## Fase 8 — Verificación y auditoría

### [ ] 8.1 Verificación técnica completa
- **Objetivo:** correr y registrar resultados **reales**: ESLint, typecheck, Vitest, Playwright, build.
- **Archivos:** — (comandos; resultados en la sesión).
- **Depende de:** 7.7b
- **Criterio:** los 5 comandos en verde o con incidencias listadas.

### [ ] 8.2 Auditoría Quality Engineer
- **Objetivo:** auditoría **solo lectura**: diseño, responsive, accesibilidad, performance (LCP/CLS/INP, Lighthouse si disponible), SEO, calidad de código y cabeceras de seguridad.
- **Archivos:** `docs/auditoria.md` (informe).
- **Depende de:** 8.1
- **Criterio:** informe con hallazgos priorizados; sin ediciones.

### [ ] 8.3 Correcciones
- **Objetivo:** resolver hallazgos de la auditoría por prioridad.
- **Archivos:** según hallazgos.
- **Depende de:** 8.2
- **Criterio:** re-correr 8.1 en verde; hallazgos críticos cerrados.

### [ ] 8.4 Evaluación visual
- **Objetivo:** capturas reales desktop y mobile comparadas contra `docs/propuesta-diseno.md` aprobado.
- **Archivos:** capturas (fuera de git o en `docs/capturas/`).
- **Depende de:** 8.3
- **Criterio:** coincidencia con el diseño aprobado; experiencia móvil verificada → **M4**.

## Fase 9 — Lanzamiento

### [ ] 9.1 Proyecto Supabase en producción
- **Objetivo:** crear proyecto, aplicar **solo migraciones** (`supabase db push`; nunca `seed.sql`), verificar RLS y RPC, crear buckets `product-images`/`hero-images`, usuario admin real vía `scripts/create-admin.ts` (email real de `datos-comerciales.md` §6), regenerar tipos si corresponde.
- **Archivos:** `.env.local` / vars de Vercel.
- **Depende de:** 8.4 + PENDIENTES §6
- **Criterio:** sitio apunta a la BD cloud y responde; login admin real funciona; no hay categorías/productos placeholder en la BD de producción.

### [ ] 9.2 Deploy en Vercel
- **Objetivo:** proyecto en Vercel, env vars (`NEXT_PUBLIC_*`, `SUPABASE_SERVICE_ROLE_KEY`, `IP_HASH_SALT`), dominio, `NEXT_PUBLIC_SITE_URL`.
- **Archivos:** configuración Vercel (sin secrets en git).
- **Depende de:** 9.1
- **Criterio:** URL pública sirve home, catálogo y pedido real completado de punta a punta.

### [ ] 9.3 Contenido real → **Hito M5**
- **Objetivo:** reemplazar placeholders desde el panel: categorías, productos, precios, disponibilidad, fotos reales (productos y hero → Storage), textos del sitio (`site_content`), verificar PENDIENTEs de `datos-comerciales.md` (incluida la política de retención de datos y la anticipación de pedidos de catálogo), evidencia del aviso de privacidad.
- **Archivos:** datos en BD + `docs/datos-comerciales.md` actualizado.
- **Depende de:** 9.2, 7.4, 7.5b, 7.7b
- **Criterio:** sin placeholders visibles; Lighthouse corrido y registrado → **M5**.
