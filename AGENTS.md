# AGENTS.md — Dulce Capricho

## Estado actual

- El repo está en etapa previa a la implementación: por ahora solo existen `docs/`, `.opencode/` (agentes + skills), `.agents/skills/` y `skills-lock.json`. Todavía **no hay `package.json` en la raíz, código de la app, tests ni repositorio git**.
- El stack propuesto en `docs/brand-and-design-direction.md` (Next.js, TypeScript, Tailwind CSS, shadcn/ui, Supabase, PostgreSQL, Vercel) **no está confirmado ni instalado**. Inspeccionar el repo y validar antes de asumir versiones, dependencias o comandos.
- El único `package.json` es `.opencode/package.json` (configuración del plugin de OpenCode, ignorado por git). Ignorar `.opencode/node_modules` y no tratarlo como la aplicación.

## Fuentes de verdad

- `docs/brand-and-design-direction.md` — marca, paleta, tipografías, secciones de la página, administración, pedidos y restricciones comerciales.
- `docs/development-workflow.md` — flujo de trabajo por etapas, roles y criterios de calidad/rendimiento.
- `docs/ARQUITECTURA.md` — stack, decisiones, clientes Supabase, autorización, RPC y estructura de carpetas.
- `docs/MODELO_DATOS.md` — esquema SQL, RLS, RPC, índices y reglas de negocio del modelo.
- `docs/CONTRATO_ACCIONES.md` — contrato único de Server Actions (reemplaza al antiguo contrato REST).
- `docs/PLAN.md` — tareas, dependencias, hitos y criterios de aceptación.
- `docs/datos-comerciales.md` — datos reales confirmados y `PENDIENTE` (no inventar nada que falte).
- `.opencode/skills/dulce-capricho-brand-design/SKILL.md` — reglas detalladas de identidad visual y UX; debe cargarse para cualquier trabajo de UI.

## Agentes disponibles

Todos viven en `.opencode/agents/` con `mode: subagent`:

| Agente | Responsabilidad |
|---|---|
| `ui-ux-designer.md` | Dirección de arte, UI/UX y propuesta visual en 3 etapas (propuesta → aprobación → evaluación visual). En la etapa de diseño **no escribe código**. |
| `frontend-engineer.md` | Implementación de interfaces con Next.js/React/TypeScript, accesibilidad, rendimiento y validaciones reales. |
| `quality-engineer.md` | Auditoría **solo lectura**: diseño, responsive, accesibilidad, performance (LCP/CLS/INP), SEO y calidad técnica. Informa hallazgos priorizados, no edita. |

Skills disponibles:
- `dulce-capricho-brand-design` (`.opencode/skills/`)
- `frontend-design`, `vercel-react-best-practices`, `web-design-guidelines` (`.agents/skills/`)

Siempre cargar las skills correspondientes a la tarea antes de trabajar.

## Flujo obligatorio (human-in-the-loop)

El proyecto requiere una secuencia por etapas; **no saltar directo a programar**:

1. **Análisis** — leer la documentación e inspeccionar el repo antes de cambiar nada.
2. **Diseño** — usar `ui-ux-designer`: entregar concepto visual, paleta, tipografías, wireframes desktop/mobile, interacciones y justificación. Esperar. **Sin código en esta etapa.**
3. **Aprobación** — el usuario revisa y aprueba la dirección; iterar hasta conseguir aprobación.
4. **Implementación** — usar `frontend-engineer`; construir **una sección por vez** en el orden fijo:
   Header → Hero → Catálogo → Personalizadas → Nosotros → Contacto → Footer.
   No implementar toda la aplicación de una sola vez.
5. **Verificación** — ejecutar ESLint, TypeScript, tests y build. Informar solo resultados reales.
6. **Auditoría** — usar `quality-engineer`; es solo lectura (solo informe, sin ediciones, instalaciones ni cambios de configuración).
7. **Correcciones** — el agente principal revisa los hallazgos y solicita las correcciones necesarias.
8. **Revisión visual** — comparar capturas de pantalla reales contra el diseño aprobado, en desktop y mobile, y verificar la experiencia móvil.

Los roles no deben editar los mismos archivos simultáneamente.

## Reglas de contenido no negociables

- No inventar información comercial: número de WhatsApp, dirección, horarios, costos de envío, precios, tamaños, ingredientes, disponibilidad, historia del emprendimiento ni fotografías reales. Usar solo datos confirmados o placeholders claramente marcados.
- Todo el copy debe estar en **español rioplatense** (ej.: "Descubrí nuestras tortas", "Hacé tu pedido").
- No presentar imágenes de referencia como si fueran fotografías reales de los productos.
- No agregar funcionalidades no solicitadas ni una sección independiente de "productos destacados".
- Las fotografías son protagonistas; el logo es la referencia visual principal y no debe deformarse, recolorearse ni modificar sus proporciones.

## Restricciones visuales y funcionales

- Paleta: Crema `#FFF9EF`, Rosa pastel `#E9BFC0`, Chocolate `#542313`, Rosa frutilla `#D96F75`, Blanco `#FFFFFF`, Marrón tinta `#38251F`. Verificar contraste; no usar colores arbitrarios nuevos.
- Tipografías: `Fraunces` (títulos/encabezados) + `DM Sans` (cuerpo, navegación y controles) — propuesta inicial sujeta a validación.
- Evitar looks genéricos: sin gradientes innecesarios, glassmorphism, sombras exageradas, cards repetitivas, animaciones sin propósito ni minimalismo sin personalidad.
- **Hero**: texto fijo + carrusel de fotografías grandes con transición fade, controles manuales accesibles, indicadores, pausa ante interacción, autoplay moderado y respeto por `prefers-reduced-motion`.
- **Catálogo**: grilla responsive con filtros por categoría (no carrusel). Mostrar solo información definida (foto, nombre, descripción, precio, categoría, disponibilidad). Cada producto debe poder administrarse luego desde un panel privado sin tocar código: crear, editar, eliminar productos, fotos, categorías, precios y disponibilidad.
- **Administración**: panel privado sencillo para personas sin conocimientos técnicos.
- **Pedidos**: el flujo contempla selección de productos, carrito, datos del cliente, fecha deseada, observaciones, registro del pedido y envío del resumen a WhatsApp. Abrir WhatsApp **no confirma** el pedido: los pedidos quedan **pendientes de confirmación**.
- **Hero/CTA y contacto**: incluir accesos a WhatsApp e Instagram (@tortas.dulcecapricho); ubicación solo cuando esté confirmada.

## Validaciones antes de terminar trabajo de UI

- Ejecutar ESLint, typecheck de TypeScript, tests existentes y build.
- Revisar accesibilidad (HTML semántico, teclado, foco visible, contraste, labels, alt, `prefers-reduced-motion`), responsive (desktop/tablet/mobile) y rendimiento (LCP, CLS, INP, peso de imágenes, JS, fuentes, requests).
- Usar Lighthouse cuando esté disponible.
- Nunca afirmar que se ejecutó una medición, test o validación que no se corrió realmente.
- Toda funcionalidad debe cumplir: diseño aprobado, funcionamiento correcto, responsive, accesible, código de calidad y rendimiento razonable.

## Branch, Commit y Push
- Mensaje del commit debe iniciar siempre con: `feat:mensaje-explicativo` si es una implementacion o `fix:mensaje-explicativo` si es algún arreglo.
- Los branch o ramas creadas siempre deben iniciar con: `feature/nombre-branch`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
