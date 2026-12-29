# Contrato de Server Actions — Dulce Capricho

> Estado: aprobado. Es la **fuente única de mutaciones** (reemplaza al antiguo contrato REST). Todo cambio de estado pasa por una Server Action con validación Zod y respuesta `{ ok, data | error }`. No hay endpoints REST ni códigos de estado HTTP en el contrato.

## 1. Principios

- **Server Actions + Zod.** Cada acción valida su entrada con Zod y devuelve el envelope de §2. Los errores se muestran inline en el formulario; nunca rompen la página.
- **Lecturas públicas por SSG/ISR.** El catálogo, el hero y el contenido se leen en Server Components con el cliente anónimo **sin cookies** (`src/lib/supabase/public.ts`). No hay actions de lectura pública.
- **Autorización obligatoria.** Toda acción `admin` empieza con `requireAdmin()` (`src/lib/auth.ts`), que valida sesión + `profiles.role = 'admin'`. El middleware no es suficiente.
- **Menor privilegio.** Las acciones `admin` escriben con el cliente con sesión después de `requireAdmin()` (RLS como segunda capa). La creación de pedidos se hace con la RPC `create_order`, invocada desde el servidor con service role; las RPC tienen `EXECUTE` revocado a `anon`/`authenticated` y no se pueden invocar vía PostgREST con la anon key.
- **Snapshot en servidor.** Precios, nombres y total se resuelven en la base al crear el pedido; nunca se confía en valores del cliente.
- **Sin datos comerciales hardcodeados.** WhatsApp, Instagram y zona de envío salen de `site_content` vía `src/lib/content.ts`.

## 2. Formato de respuesta

### Éxito

```json
{ "ok": true, "data": { ... } }
```

### Error

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Descripción en español rioplatense",
    "details": [{ "campo": "fechaDeseada", "motivo": "debe ser una fecha futura" }]
  }
}
```

`details` es opcional y solo acompaña a `VALIDATION_ERROR`.

| `error.code` | Cuándo se usa |
|---|---|
| `VALIDATION_ERROR` | Input inválido según Zod (límites, formato de fecha/teléfono). El honeypot responde `VALIDATION_ERROR` **genérica, sin `details` y sin nombrar el campo** |
| `UNAUTHORIZED` | No hay sesión válida |
| `FORBIDDEN` | Sesión válida pero el perfil no es `admin` |
| `NOT_FOUND` | Recurso inexistente o inactivo |
| `CONFLICT` | Duplicado (slug/referencia/categoría), producto no disponible, transición inválida |
| `RATE_LIMITED` | Límite de pedidos por IP/hora excedido |
| `PAYLOAD_TOO_LARGE` | Imagen o texto por encima del límite |
| `UNSUPPORTED_MEDIA_TYPE` | Imagen con tipo no permitido |
| `INTERNAL_ERROR` | Fallo inesperado; se loguea sin PII |

## 3. Límites de entrada (Zod)

| Campo | Regla |
|---|---|
| Ítems de pedido | Entre 1 y **20 líneas**; sin productos duplicados; `cantidad` entera 1–999 |
| `cliente.nombre` | 2–120 caracteres |
| `cliente.telefono` | Normalizado a formato argentino (`+54 9 …`); 7–30 caracteres |
| `cliente.email` | Opcional; formato email; máx. 254 |
| `fechaDeseada` | Fecha `YYYY-MM-DD`, futura según `America/Argentina/Buenos_Aires` (regla de anticipación de catálogo: `PENDIENTE`) |
| `observaciones` | Máx. 1000 caracteres |
| `idempotencyKey` | UUID v4 generado en el carrito; máx. 64 |
| `honeypot` | Campo oculto; si viene con valor, se responde `VALIDATION_ERROR` genérica sin `details` y sin nombrar el campo |
| `slug` | `^[a-z0-9]+(-[a-z0-9]+)*$`; máx. 140 (producto) / 80 (categoría) |
| `site_content` | Límites por clave según el registro de `MODELO_DATOS.md` §2 |
| Imagen | JPEG/PNG/WebP; máximo real del archivo **2,5 MB**; compresión cliente a ≤2 MB antes de subir. La validación al firmar la URL es declarativa; el backstop real es la config del bucket (`file_size_limit` / `allowed_mime_types`) |

## 4. Catálogo de acciones

### Pedidos

#### `crearPedido` — público

- **Input:**
  ```ts
  {
    items: { productoId: string; cantidad: number }[]
    cliente: { nombre: string; telefono: string; email?: string }
    fechaDeseada: string
    fulfillment?: 'envio' | 'retiro'
    observaciones?: string
    idempotencyKey: string
    honeypot?: string
  }
  ```
- **Proceso:** Zod → honeypot → RPC `register_order_attempt` (rate limit atómico, 5/hora por IP) → RPC `create_order` (valida productos activos/disponibles, snapshot de nombre/precio, total, referencia única, idempotencia). Ambas RPC se invocan desde el servidor con service role (no expuestas a `anon`); el `ip_hash` se calcula en la action con `IP_HASH_SALT` y lo persiste `create_order`; finalmente, `revalidatePath('/admin')`.
- **Output:** `{ pedido: { id, referencia, estado: 'pendiente', totalAmount: number | null, fechaDeseada }, resumenWhatsApp }`
  - El jsonb de la RPC llega en claves inglesas (`reference`, `status`, `totalAmount`); la action lo mapea a las claves en español de la salida.
- **Errores:** `VALIDATION_ERROR`, `NOT_FOUND` (producto inexistente/inactivo), `CONFLICT` (producto no disponible), `RATE_LIMITED`, `INTERNAL_ERROR`. Si la `idempotencyKey` ya existe, `create_order` devuelve el pedido existente como éxito (no duplica ni devuelve error).
- **Nota:** el pedido queda `pendiente`; abrir WhatsApp **no** confirma el pedido (`resumenWhatsApp` se arma en servidor y se trunca para no exceder límites prácticos de `wa.me`).

### Productos y categorías (admin)

| Acción | Rol | Input | Output | Errores |
|---|---|---|---|---|
| `crearProducto` | admin | `{ nombre, slug?, descripcion?, precio: number \| null, categoryId, availability, sizes?, ingredients?, allergens?, imageUrl?, sortOrder?, isActive? }` | producto | `VALIDATION_ERROR`, `NOT_FOUND` (categoría), `CONFLICT` (slug) |
| `actualizarProducto` | admin | parcial del anterior + `id` | producto | idem |
| `eliminarProducto` | admin | `{ id }` | `{ id }` (borrado lógico: `is_active = false`) | `NOT_FOUND` |
| `crearCategoria` | admin | `{ nombre, slug?, descripcion?, sortOrder?, isActive? }` | categoría | `VALIDATION_ERROR`, `CONFLICT` (slug/nombre) |
| `actualizarCategoria` | admin | parcial del anterior + `id` | categoría | idem |
| `eliminarCategoria` | admin | `{ id }` | `{ id }` (borrado lógico: `is_active = false`; no hay borrado duro desde el panel) | `NOT_FOUND` |
| `transicionarPedido` | admin | `{ id, estado, adminNotes? }` | pedido | `VALIDATION_ERROR`, `CONFLICT` (transición inválida), `NOT_FOUND` |

- `precio: null` significa "consultar"; `availability` es `disponible | a_pedido | no_disponible`.
- `slug` opcional: si se omite, la action lo genera del `nombre` (minúsculas, sin acentos, espacios y símbolos → guiones; colisiones → sufijo corto) y lo devuelve en la respuesta.
- Las mutaciones de producto/categoría revalidan `/catalogo` (y `/` si aplica).

### Pedidos (admin)

| Acción | Rol | Input | Output | Errores |
|---|---|---|---|---|
| `actualizarPedido` | admin | `{ id, adminNotes?, fulfillment? }` | pedido | `VALIDATION_ERROR`, `NOT_FOUND` |
| `transicionarPedido` | admin | `{ id, estado, adminNotes? }` | pedido | `VALIDATION_ERROR`, `CONFLICT` (transición inválida), `NOT_FOUND` |

Transiciones permitidas (fuente única en servidor):
`pendiente → confirmado | cancelado` · `confirmado → en_preparacion | entregado | cancelado` · `en_preparacion → entregado`.

### Imágenes (admin)

| Acción | Rol | Input | Output | Errores |
|---|---|---|---|---|
| `crearUrlSubidaImagen` | admin | `{ bucket: 'product-images' \| 'hero-images', contentType, size }` | `{ uploadUrl, path, publicUrl }` | `VALIDATION_ERROR`, `UNSUPPORTED_MEDIA_TYPE`, `PAYLOAD_TOO_LARGE` |
| `confirmarImagenProducto` | admin | `{ productoId, publicUrl, pathAnterior? }` | producto | `NOT_FOUND`, `VALIDATION_ERROR` |
| `eliminarImagenProducto` | admin | `{ productoId, path }` | `{ ok: true }` | `NOT_FOUND` |

- Flujo: el navegador pide la URL firmada, sube el archivo **directo a Supabase Storage** (sin pasar por Vercel), y luego llama a la acción de confirmación/actualización.
- El nombre del objeto es aleatorio (`crypto.randomUUID()` + extensión), lo que da cache-busting y evita colisiones.
- Al reemplazar/eliminar una imagen se borra el objeto anterior; si la confirmación falla, se limpia el objeto recién subido (tarea 7.5a del PLAN). Los objetos de `hero-images` se limpian al guardar los slides de `hero.slides` (tarea 7.7b); los uploads abandonados son un límite conocido documentado.

### Contenido del sitio (admin)

| Acción | Rol | Input | Output | Errores |
|---|---|---|---|---|
| `actualizarSiteContent` | admin | `{ updates: { key: SiteContentKey, value: string }[] }` | contenido actualizado | `VALIDATION_ERROR` (clave desconocida, JSON inválido, límite excedido) |

- Cada `key` se valida contra el registro de claves de `MODELO_DATOS.md` §2 (tipo, límite, JSON del hero).
- `hero.slides` se edita desde una UI estructurada (lista con `url`/`alt`), no como JSON crudo; la action serializa a JSON.
- Al guardar `hero.slides`, la action borra del bucket `hero-images` los objetos que dejan de estar referenciados en la lista.
- Revalida `/`, las páginas afectadas y `/admin`.

### Autenticación (admin)

| Acción | Rol | Input | Output | Errores |
|---|---|---|---|---|
| `iniciarSesion` | público | `{ email, password }` | `{ ok: true }` + cookie httpOnly de sesión | `VALIDATION_ERROR`, `UNAUTHORIZED`, `RATE_LIMITED` |
| `cerrarSesion` | admin | — | `{ ok: true }` + cookie limpiada | `UNAUTHORIZED` |

- El rate limit de intentos fallidos se apoya en los límites nativos de Supabase Auth (documentar y verificar que responda de forma controlada).
- Cookies `httpOnly`, `SameSite=Lax`, `Secure` en producción; la protección CSRF la aporta el chequeo de origen de Next.js en Server Actions.

## 5. Supuestos confirmados

1. Roles: público anónimo + administrador (sin cuentas de cliente).
2. Contrato único de mutaciones: Server Actions (`docs/CONTRATO_ACCIONES.md`); no hay API REST pública.
3. Carrito: estado en el cliente (Context + localStorage); solo envía el pedido al confirmar.
4. Personalizadas: sin formulario ni entidad de presupuestos en v1; CTA directo a WhatsApp.
5. Precio: ARS con 2 decimales; `null` = "consultar".
6. Datos de contacto salen de `site_content`; no existe `WHATSAPP_NUMERO` como variable de entorno.
