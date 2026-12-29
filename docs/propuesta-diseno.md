# Propuesta de diseño — Dulce Capricho

> **Tarea:** 2.1 del `docs/PLAN.md` · **Etapa:** 2 (Diseño) de `docs/development-workflow.md`
> **Estado:** propuesta para revisión y aprobación (tarea 2.2). **No aprobada aún.**
> **Alcance:** dirección de arte, UI/UX y especificación visual. **No contiene código de app** (ni TSX, ni CSS, ni configuración). Complementa a `docs/brand-and-design-direction.md` y `docs/datos-comerciales.md`; no los reemplaza.
> **Fecha:** diciembre de 2026.

## Fuentes consultadas

- `AGENTS.md`
- `.opencode/skills/dulce-capricho-brand-design/SKILL.md`
- `.agents/skills/frontend-design/SKILL.md` y `.agents/skills/web-design-guidelines/references/command.md`
- `docs/brand-and-design-direction.md`
- `docs/development-workflow.md`
- `docs/datos-comerciales.md`
- `docs/MODELO_DATOS.md` (§2 registro de `site_content`, enums, precio `NULL`)
- `docs/CONTRATO_ACCIONES.md` (§3 límites, §4 acciones)
- `docs/ARQUITECTURA.md` (stack, rutas y panel admin)
- `docs/PLAN.md` (tareas 2.x, 5.x, 6.x, 7.x)
- Inspección visual de `public/brand/LogoDC.jpeg` y del inventario de `public/`.

## Resumen de la propuesta

- **Concepto:** *Recetario de mesa*. La web se siente como una mesa puesta con mantel rosa, recetas escritas con letra de chocolate y fotos grandes de tortas; moderna en su ejecución, cálida en su tono.
- **Firma visual:** el **pespunte** —la línea discontinua del aro interior del logo— se convierte en recurso estructural de la marca (marcos, separadores, fichas), usado con moderación. El festoneado aparece una sola vez como gesto (sección Personalizadas). **No se repiten corazones fuera del logo.**
- **Color:** solo los 6 colores de marca. El botón principal es **Chocolate con texto Crema** (12,32:1), no Rosa frutilla, porque ningún color de la paleta llega a 4,5:1 para texto normal sobre Rosa frutilla. Rosa frutilla queda para acentos, iconos, indicadores y textos grandes. Único token derivado propuesto: `error` (#9D4D49) para mensajes y acciones destructivas; se explica cómo derivarlo y cuál es el fallback.
- **Tipografía:** Fraunces para títulos y nombres de producto; DM Sans para cuerpo, navegación, controles y datos.
- **Layout:** contenedor de 1200 px, grilla 12/8/4, fotos en proporción fija 4:5, sin sombras en cards ni botones, sin gradientes ni glassmorphism, botones de esquinas suaves (8 px), no píldora.
- **Pedido:** carrito persistente, formulario simple con aviso de privacidad breve, honeypot invisible y un mensaje inequívoco: **abrir WhatsApp no confirma el pedido**. El pedido queda *Pendiente* hasta que el admin lo confirme.
- **Panel admin:** lenguaje llano, sin jerga técnica, pensado para una persona sin conocimientos de programación; en móvil usa tarjetas y formularios apilados.
- **Datos:** todo lo que `docs/datos-comerciales.md` marca como `PENDIENTE` se muestra como placeholder visible marcado como pendiente. No se inventan precios, productos, direcciones, horarios, historia ni fotos.

---

## 1. Concepto visual y personalidad de marca

### 1.1 Lectura del logo real

El archivo real es `public/brand/LogoDC.jpeg` (JPEG, 1254 × 1254 px, ~156 KB, fondo crema cuadrado). Lo que se ve:

- Un **badge circular festoneado** (borde marrón chocolate con relleno rosa pastel) sobre fondo crema.
- Un **aro interior de pespunte** en línea discontinua rosa.
- Una **torta ilustrada de dos capas** con baño de chocolate, frutillas, crema y flores blancas pequeñas, sobre una **bandeja de pastelería rosa** con corazones calados. Dos corazones flotantes a los costados.
- El **lettering “Dulce Capricho”** en script marrón chocolate, con un corazón en la “o” final y un corazón chico debajo del centro.
- El subtítulo **“TORTAS CASERAS”** en mayúsculas espaciadas, entre dos líneas horizontales, y un motivo de corazón con puntitos en la parte inferior.

El logo ya es una pieza muy cargada: tiene ilustración, lettering, corazones, pespunte y festón. Por eso la web **no compite con él**: usa superficies limpias, tipografía editorial y fotos grandes; los motivos del logo se citan de a uno por vez.

### 1.2 Concepto rector: “Recetario de mesa”

La marca es casera, pero no casera de feria ni de plantilla de repostería. Es una **mesa preparada con cuidado**: mantel rosa pastel, receta escrita con tinta chocolate, torta al centro. Se traduce en tres decisiones:

1. **Estructura editorial, no de ecommerce.** Títulos grandes en Fraunces, textos con aire, fotos protagonistas, grillas asimétricas cuando suma (Hero 5/7, Nosotros 5/7, Personalizadas 7/5). El catálogo se lee como una carta de pastelería, no como una vitrina de tarjetas repetidas.
2. **El pespunte como firma.** Una línea discontinua de 1 px, tomada del aro del logo, enmarca el Hero, separa secciones y abre la ficha de Personalizadas. Nunca se usa como fondo ni en todos los elementos: es un acento estructural.
3. **El rosa pastel como mantel, no como fondo total.** Aparece en una sola sección pública completa (Personalizadas), en badges de estado, hovers y detalles. El fondo principal es Crema; las superficies de formularios y panel son Blanco; el cierre es Chocolate.

### 1.3 Personalidad en atributos

| Atributo | Cómo se ve en la web | Cómo NO se ve |
|---|---|---|
| Cálida | Crema, rosa pastel, Fraunces, copy cercano en voseo | Naranjas, texturas de madera, “rustic” de campo |
| Artesanal | Pespunte, festón único, foto protagonista, títulos con carácter | Fuentes manuscritas en todo, trazos imperfectos, washi tape |
| Profesional | Grilla estricta, contraste verificado, foco visible, formularios claros | Minimalismo vacío, lujo frío, fondo blanco infinito |
| Cercana | WhatsApp a un toque, lenguaje simple, admin en español llano | Tono corporativo, “estimado cliente” |
| Dulce sin infantilizar | Rosa pastel controlado, corazones solo dentro del logo | Degradados pastel, emojis, corazones repetidos, cursivas decorativas |
| Confiable | Precios “a consultar” claros, pedido pendiente explicado, estados visibles | Falsa urgencia, stock inventado, pagos que no existen |

### 1.4 Qué queda afuera del estilo

- Gradientes decorativos (salvo opacidades de un color de marca para bordes/sombras funcionales).
- Glassmorphism, blur, transparencias tipo vidrio.
- Sombras difusas grandes en cards y botones.
- Cards idénticas en todas las secciones.
- Botones píldora con texto.
- Etiquetas en mayúsculas espaciadas arriba de cada título (“eyebrows”), numeración decorativa de secciones, flechas “→” al final de todos los links.
- Animaciones de aparición al hacer scroll, parallax, confeti, loops decorativos.
- Corazones, flores o frutillas como patrón repetido.
- Modo oscuro (la identidad es luminosa; v1 solo light; los controles nativos se estilizan con colores explícitos para no heredar modo oscuro del sistema).

### 1.5 Uso del logo

El logo **no se toca**: no se recorta, no se deforma, no se recolorea, no se le aplican filtros, no se le pone borde redondeado encima ni se lo superpone sobre fotos.

| Contexto | Tamaño | Fondo | Regla |
|---|---|---|---|
| Header desktop | 48 × 48 px | Crema | Contenedor cuadrado, sin recorte |
| Header mobile | 44 × 44 px | Crema | Mínimo absoluto 40 px; nunca menos |
| Footer | 72 × 72 px dentro de un tile Crema de 96 × 96 px | Chocolate | El tile respeta el fondo crema propio del JPEG; no se recolorea |
| Nosotros | 200–240 px desktop / 112–128 px mobile | Crema | Sin marco adicional: el logo ya tiene festón |
| Login admin | 72 px | Blanco | Sobre tarjeta blanca, con padding |
| 404 / error | 96 px | Crema | Opcional, centrado |
| Favicon / isotipo | — | — | **PENDIENTE.** No existe isotipo ni favicon; no se recorta el logo ni se inventa un monograma. Se solicita asset legible o se omite el icono hasta tenerlo. |

- **Espacio libre mínimo:** 25 % del ancho del logo por cada lado (12 px en el header, 18 px en el footer, 50 px en Nosotros).
- **Alt:** `Dulce Capricho — tortas caseras` en el header; en Nosotros, `Logo de Dulce Capricho`; cuando es decorativo junto a un texto que ya dice la marca, `alt=""`.
- **Fondo:** siempre Crema, Blanco o tile Crema sobre Chocolate. Nunca sobre foto, Rosa frutilla ni Rosa pastel (el cuadrado crema del JPEG quedaría visible de forma sucia).
- **Fallback del Hero:** si no hay slides cargados, el panel de imagen muestra el logo sobre Crema con un chip visible **“Fotos pendientes de confirmar”**. Es un placeholder explícito, no una foto falsa.

---

## 2. Paleta y tokens de color

### 2.1 Colores de marca (únicos permitidos)

| Token | Nombre | Hex | Uso principal | Roles semánticos | Prohibiciones |
|---|---|---|---|---|---|
| `color/crema` | Crema | `#FFF9EF` | Fondo base de la web, Hero, Catálogo, Nosotros, fondo de inputs | `fondo/base`, `texto/sobre-chocolate`, `borde/sobre-chocolate` | No usar como texto sobre blanco (1,05:1) |
| `color/rosa-pastel` | Rosa pastel | `#E9BFC0` | Banda de Personalizadas, badge “A pedido”, hover de botones secundarios y filtros, fondo de deshabilitados, fondo de placeholder | `fondo/banda`, `superficie/suave`, `estado/a-pedido`, `accion/deshabilitado` | No usar como texto (1,58:1 sobre crema) ni como fondo de texto normal |
| `color/chocolate` | Chocolate | `#542313` | Títulos, botón primario, footer, iconos, bordes fuertes, texto sobre crema/blanco | `texto/titulos`, `accion/primario`, `superficie/inversa`, `borde/fuerte` | No usar como texto sobre Tinta (1,12:1) |
| `color/rosa-frutilla` | Rosa frutilla | `#D96F75` | Acento: subrayado activo, iconos, indicadores del carrusel, detalles; texto solo en tamaños grandes | `acento`, `indicador/activo`, `texto/acento-grande` | **No usar como fondo de botones con texto normal** (máximo 3,98:1 con Chocolate; 4,46:1 con Tinta; ninguno llega a 4,5:1). No usar para texto chico sobre crema (3,09:1) |
| `color/blanco` | Blanco | `#FFFFFF` | Superficies de formularios, panel admin, tarjetas de resumen, drawer móvil, inputs | `superficie/base`, `texto/sobre-error`, `fondo/control` | No usar como fondo principal de la home (la base es Crema) |
| `color/tinta` | Marrón tinta | `#38251F` | Texto de cuerpo, texto de tablas, texto de inputs, títulos secundarios, hover del botón primario | `texto/cuerpo`, `texto/principal`, `accion/primario-hover` | No usar sobre Chocolate (1,12:1) |

### 2.2 Tokens semánticos (alias de los anteriores)

| Token semántico | Valor | Uso |
|---|---|---|
| `fondo/base` | Crema `#FFF9EF` | Fondo general de páginas públicas |
| `fondo/banda` | Rosa pastel `#E9BFC0` | Solo banda completa de Personalizadas y sellos de estado suave |
| `superficie/base` | Blanco `#FFFFFF` | Formularios, panel admin, resumen de pedido, menú móvil, modales |
| `superficie/inversa` | Chocolate `#542313` | Footer, botón primario, badge de entregado |
| `superficie/suave` | Rosa pastel `#E9BFC0` | Fondo de chips/badges, hover suave, deshabilitados |
| `texto/titulos` | Chocolate `#542313` | H1–H4, nombre de producto, marca |
| `texto/cuerpo` | Tinta `#38251F` | Párrafos, labels, celdas, inputs |
| `texto/secundario` | Tinta al 80 % | Ayudas y textos de apoyo sobre Crema o Blanco |
| `texto/sobre-inverso` | Crema `#FFF9EF` | Texto sobre Chocolate (footer, botón primario) |
| `texto/acento-grande` | Rosa frutilla `#D96F75` | Solo títulos ≥ 24 px o ≥ 18,66 px en negrita sobre Crema/Blanco; decorativo |
| `texto/error` | Error derivado `#9D4D49` | Mensajes de error sobre Blanco/Crema |
| `borde/sutil` | Chocolate al 12 % | Separadores decorativos, líneas de sección (no bordes de control) |
| `borde/control` | Chocolate al 65 % | Bordes de inputs, selects, radios, checkboxes, botones secundarios (≥ 3:1) |
| `borde/fuerte` | Chocolate `#542313` | Foco de campos, bordes de selección, botón secundario hover |
| `borde/sobre-inverso` | Crema al 18 % | Separadores en footer y superficies Chocolate |
| `accion/primario` | Chocolate `#542313` + texto Crema | CTA principal |
| `accion/primario-hover` | Tinta `#38251F` + texto Crema | Hover/active del primario |
| `accion/secundario` | Fondo Blanco/Crema + borde Chocolate 65 % + texto Chocolate | Acciones secundarias y “Agregar al carrito” |
| `accion/deshabilitado` | Fondo Rosa pastel + texto Tinta | Botones deshabilitados (legibles, sin hover) |
| `foco` | Anillo doble: 2 px Crema + 2 px Tinta | Todos los elementos interactivos con `:focus-visible` |
| `overlay` | Chocolate al 45 % | Fondo de modal/drawer |
| `sombra` | Chocolate al 12 % | Solo superficies flotantes (menú, modal, toast) |
| `placeholder/texto` | Tinta al 70 % | Placeholder de inputs sobre Blanco/Crema (5,5:1 / 5,33:1) |

### 2.3 Verificación de contraste WCAG 2.x

Cálculos de luminancia relativa. Criterios: **AA texto normal ≥ 4,5:1**, **AA texto grande (≥ 24 px o ≥ 18,66 px negrita) ≥ 3:1**, **componentes/gráficos ≥ 3:1**. Los ratios fueron calculados para esta propuesta; en implementación se verifican de nuevo con el token real.

| Combinación | Ratio | Veredicto | Uso permitido |
|---|---:|---|---|
| Tinta sobre Crema | 13,80:1 | AAA | Texto principal, inputs, tablas |
| Tinta sobre Blanco | 14,46:1 | AAA | Texto principal en formularios y panel |
| Tinta sobre Rosa pastel | 8,73:1 | AAA | Texto de badges, banda de Personalizadas |
| Chocolate sobre Crema | 12,32:1 | AAA | Títulos, texto de marca |
| Chocolate sobre Blanco | 12,91:1 | AAA | Títulos, botones secundarios, links |
| Chocolate sobre Rosa pastel | 7,79:1 | AAA | Títulos y texto en la banda rosa |
| Crema sobre Chocolate | 12,32:1 | AAA | Botón primario, footer |
| Blanco sobre Chocolate | 12,91:1 | AAA | Texto en panel oscuro / footer |
| Tinta al 80 % sobre Crema | 7,39:1 | AAA | Texto secundario |
| Tinta al 80 % sobre Blanco | 7,56:1 | AAA | Texto secundario |
| Tinta al 80 % sobre Rosa pastel | 5,41:1 | AA | Texto secundario en banda rosa |
| Tinta al 70 % sobre Blanco/Crema | 5,50 / 5,33:1 | AA | Placeholder de inputs |
| Tinta al 70 % sobre Rosa pastel | 4,23:1 | **No** | No usar para texto normal; usar Tinta 100 % |
| Rosa frutilla sobre Crema | 3,09:1 | Solo grande / UI | Texto ≥ 24 px o ≥ 18,66 px bold; iconos, bordes, indicadores |
| Rosa frutilla sobre Blanco | 3,24:1 | Solo grande / UI | Ídem |
| Rosa frutilla sobre Chocolate | 3,98:1 | Solo grande / UI | Ídem; no texto chico |
| Tinta sobre Rosa frutilla | 4,46:1 | **No AA normal** | Solo texto grande (≥ 3:1); no usar como botón con texto 16 px |
| Chocolate sobre Rosa frutilla | 3,98:1 | Solo grande / UI | Texto grande / iconos |
| Blanco sobre Rosa frutilla | 3,24:1 | Solo grande / UI | Texto grande / iconos; no texto normal |
| Rosa pastel sobre Crema/Blanco | 1,58 / 1,66:1 | **No** | Solo decorativo; nunca texto ni borde de control |
| Crema/Blanco sobre Rosa pastel | 1,58 / 1,66:1 | **No** | No usar texto claro sobre rosa pastel |
| Error derivado `#9D4D49` sobre Crema | 5,58:1 | AA | Mensajes de error, texto de acción destructiva |
| Error derivado sobre Blanco | 5,85:1 | AA | Ídem |
| Error derivado sobre Rosa pastel | 3,53:1 | Solo grande / UI | No texto chico; usar Tinta para el texto |
| Borde Chocolate 65 % sobre Blanco/Crema/Rosa pastel | 4,47 / 4,37 / 3,50:1 | ≥ 3:1 | Bordes de controles |
| Borde Chocolate 12 % sobre Crema | 1,25:1 | **No** | Solo separador decorativo; nunca borde de input |

### 2.4 Estados que necesitan derivación: error y destructivo

**Problema:** la paleta no tiene un rojo semántico y ningún color base alcanza 4,5:1 para texto normal sobre Rosa frutilla. Un mensaje de error en Rosa frutilla sobre Crema (3,09:1) no cumple AA.

**Propuesta (requiere aprobación):** un único token derivado, `color/error = #9D4D49`, obtenido de la mezcla **55 % Rosa frutilla `#D96F75` + 45 % Chocolate `#542313`** (RGB 157, 77, 73). Sirve para:

- Texto de error inline sobre Blanco/Crema (5,85:1 / 5,58:1).
- Borde de 2 px e icono de campo inválido.
- Botón destructivo del panel: fondo `#9D4D49` con texto Blanco (5,85:1) en el diálogo de confirmación.
- Badge “Cancelado” (texto e icono, no solo color).

**Restricciones:** no usar `#9D4D49` como texto chico sobre Rosa pastel (3,53:1), ni sobre Chocolate (2,21:1), ni como fondo de texto Crema/Rosa pastel.

**Fallback si no se aprueba un color derivado:** los errores se comunican con **texto Tinta** (13,80:1 sobre Crema) + **icono y borde de 2 px en Rosa frutilla** (3,09:1 sobre Crema, 3,24:1 sobre Blanco, suficiente para componentes gráficos) + el texto “Error:” o el mensaje concreto; las acciones destructivas usan botón Chocolate con texto Blanco + icono de advertencia y confirmación explícita. El estado nunca depende solo del color.

**Éxito / advertencia / información:** no se agregan colores. Se resuelven con icono + texto + superficie:

- Éxito: icono de check en Chocolate, texto Tinta/Chocolate sobre Crema o Rosa pastel.
- Advertencia: icono de reloj/info en Chocolate, texto Tinta sobre Rosa pastel, borde Chocolate 65 %.
- Información: icono en Rosa frutilla, texto Tinta sobre Blanco/Crema.

### 2.5 Sin colores arbitrarios

- Prohibido introducir verdes de WhatsApp, rojos de error genéricos, grises neutros, negros `#000` o blancos cálidos distintos de Crema.
- Los únicos valores nuevos son **opacidades** de los 6 colores (bordes, sombras, overlay) y el token derivado `error` si se aprueba.
- Las fotos no se tiñen, no se aplican filtros de color ni duotonos.
- Sombras: siempre Chocolate con alpha, nunca negro.

---

## 3. Tipografías

### 3.1 Elección y roles

| Familia | Rol | Pesos | Por qué |
|---|---|---|---|
| **Fraunces** (variable, serif) | Títulos, nombres de producto, cifras grandes de marca, títulos de sección | 500 y 600 (cargar variable 400–700; usar 500/600) | Serif cálida, con personalidad de carta de pastelería; convive con el lettering del logo sin imitarlo |
| **DM Sans** (variable, sans) | Cuerpo, navegación, botones, formularios, tablas, precios, etiquetas, admin | 400, 500, 600, 700 | Sans geométrica amable, legible en tamaños chicos y en datos tabulares; contraste claro con Fraunces |

- **No** se usa una fuente manuscrita para títulos: el logo ya tiene script y no se compite con él.
- **No** se cargan itálicas ni familias extra. No se usa monospace en el sitio público.
- **Carga:** con `next/font` (Google Fonts self-hosted), subset `latin`, `display: swap`, variables CSS `--font-fraunces` y `--font-dm-sans`. Se habilitan las métricas de fallback automáticas de `next/font` para minimizar CLS. Se precargan las dos familias (son las únicas fuentes del sitio).
- **Fallbacks:**
  - Fraunces: `Georgia, "Times New Roman", serif`.
  - DM Sans: `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`.
- En el panel admin se usan las mismas familias (títulos de página en Fraunces 600 y todo lo operativo en DM Sans), para que el panel también sea Dulce Capricho sin volverse decorativo.

### 3.2 Escala tipográfica

Los tamaños están expresados en `rem`/px de referencia (base 16 px) y en rangos fluidos para desktop/mobile.

| Estilo | Familia / peso | Mobile | Desktop | Interlineado | Tracking | Uso |
|---|---|---|---|---|---|---|
| `display` | Fraunces 600 | 40 px (2,5 rem) | 64–68 px (4–4,25 rem) | 1,05 | −0,02 em | H1 del Hero únicamente; `text-wrap: balance` |
| `h1` | Fraunces 600 | 36 px (2,25 rem) | 52–56 px (3,25–3,5 rem) | 1,08 | −0,015 em | Título de páginas internas (/catálogo, /personalizadas, etc.) |
| `h2` | Fraunces 600 | 30 px (1,875 rem) | 40–44 px (2,5–2,75 rem) | 1,12 | −0,01 em | Títulos de sección (Catálogo, Personalizadas, Nosotros, Contacto) |
| `h3` | Fraunces 600 | 24 px (1,5 rem) | 28 px (1,75 rem) | 1,2 | 0 | Subtítulos internos, títulos de formulario de pedido |
| `h4` | Fraunces 600 | 20 px (1,25 rem) | 20–22 px | 1,25 | 0 | Nombre de producto en cards, títulos de bloques |
| `lead` | DM Sans 400/500 | 18 px (1,125 rem) | 20 px (1,25 rem) | 1,5 | 0 | Bajada del Hero y entradas de sección |
| `body` | DM Sans 400 | 16 px (1 rem) | 16–17 px | 1,6 | 0 | Párrafos, textos de apoyo, formularios |
| `body-sm` | DM Sans 400 | 14 px (0,875 rem) | 14 px | 1,5 | 0 | Descripciones de cards, ayudas, tablas admin |
| `label` | DM Sans 500/600 | 14 px (0,875 rem) | 14–15 px | 1,4 | 0 | Labels de formulario, chips, navegación |
| `caption` | DM Sans 500 | 13 px (0,8125 rem) | 13 px | 1,4 | 0,01 em | Metadatos, “Precio a consultar”, notas al pie |
| `button` | DM Sans 600 | 15 px (0,9375 rem) | 16 px (1 rem) | 1,2 | 0 | Botones y CTAs |
| `price` | DM Sans 600 | 18 px (1,125 rem) | 18–20 px | 1,3 | 0 | Precios y totales; `font-variant-numeric: tabular-nums` |
| `admin-title` | Fraunces 600 | 28 px | 32–36 px | 1,15 | 0 | Títulos de pantallas del panel |
| `admin-body` | DM Sans 400/500 | 14 px | 14–16 px | 1,5 | 0 | Tablas, listas, formularios del panel |

### 3.3 Reglas de composición

- Longitud de línea ideal: **60–65 caracteres** en cuerpo; máximo 75. Los títulos pueden ser más anchos, con `text-wrap: balance`; párrafos con `text-wrap: pretty`.
- No se usan mayúsculas para labels, chips ni botones. El único texto en mayúsculas es el que ya está dentro del logo.
- No se destaca una sola palabra de un título con itálica, color o negrita (tendencia genérica); si un título necesita énfasis, se cambia el texto o se usa un tamaño distinto.
- Los números (precios, cantidades, fechas, referencias, contadores) usan DM Sans con `tabular-nums`.
- Los precios se formatean con `Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })`; las fechas con `Intl.DateTimeFormat('es-AR')`. No se escriben formatos a mano.
- No hay texto justificado.
- En el Hero, el H1 usa `display`; en `/catalogo` el H1 usa `h1` y los nombres de producto `h4`.

---

## 4. Sistema de layout, espaciado y estados

### 4.1 Grilla y contenedor

| Concepto | Valor |
|---|---|
| Ancho máximo de contenido | 1200 px |
| Padding lateral | `clamp(20px, 5vw, 48px)` |
| Grilla | 12 columnas en desktop (≥ 1024), 8 en tablet (≥ 768), 4 en mobile |
| Gap de grilla | 24 px desktop / 20 px tablet / 16 px mobile |
| Alineación | Izquierda por defecto; centrado solo en login, 404 y estados vacíos |
| Fondo de sección | Ancho completo; el contenido respeta el contenedor |

### 4.2 Breakpoints

| Nombre | Rango | Uso principal | Columnas de catálogo |
|---|---|---|---|
| `base` (mobile chico) | 0–479 px | Teléfonos en vertical | 1 columna, card horizontal compacta |
| `sm` (mobile grande) | 480–767 px | Teléfonos grandes / phablets | 2 columnas verticales |
| `md` (tablet) | 768–1023 px | Tablets | 2 columnas (cards más anchas) |
| `lg` (desktop) | 1024–1279 px | Notebooks | 3 columnas |
| `xl` (desktop ancho) | ≥ 1280 px | Monitores | 4 columnas |

- Mobile-first: los estilos base son mobile; los ajustes se agregan de `sm` en adelante.
- Pruebas obligatorias: 320 px (reflow sin scroll horizontal), 360/390 px, 768 px, 1024 px, 1280 px y 1440 px.
- El catálogo no usa carrusel en ningún breakpoint.
- En `base` la card de producto es horizontal (foto 4:5 a la izquierda ~36 %, información a la derecha); desde `sm` pasa a vertical con foto 4:5 arriba. Es la misma card, cambia la composición.

### 4.3 Espaciado y ritmo

Base de 4 px. Escala: 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128 px.

| Zona | Mobile | Tablet | Desktop |
|---|---|---|---|
| Alto del header | 64 px | 72 px | 72 px |
| Padding vertical de sección | 64 px | 80 px | 112 px |
| Separación título → contenido | 24 px | 32 px | 40 px |
| Gap entre cards de catálogo | 16 px | 20 px | 24 px |
| Padding interno de paneles (formularios, resumen) | 20 px | 24 px | 32 px |
| Hero: padding superior/inferior | 32 / 48 px | 48 / 64 px | 56 / 72 px |

- Entre Hero y Catálogo hay una línea de pespunte (1 px discontinua, Chocolate 12 %) centrada en el contenedor, no de borde a borde.
- Las secciones no se separan con cards contenedoras: se separan con aire y cambios de fondo.

### 4.4 Radios, bordes y sombras

| Token | Valor | Uso |
|---|---|---|
| `radio/xs` | 4 px | Badges de estado, etiquetas chicas |
| `radio/sm` | 8 px | Botones, inputs, selects, chips, radios/checkboxes visuales |
| `radio/md` | 12 px | Miniaturas, thumbnails, resumen, alertas |
| `radio/lg` | 16 px | Fotos de producto, paneles, cards de admin |
| `radio/xl` | 24 px | Imagen del Hero, panel destacado de Personalizadas |
| `radio/full` | 9999 px | Solo indicadores del carrusel y botones-icono circulares (44 px). **No** se usa en botones con texto |

- Bordes de control: 1 px `borde/control` (Chocolate 65 %). Foco: 2 px Chocolate sólido + anillo doble.
- Separadores decorativos: 1 px `borde/sutil` (Chocolate 12 %). No se usan como borde de inputs.
- **Sombras:** por defecto **ninguna** (ni en cards, ni en botones, ni en imágenes). Solo superficies flotantes: menú móvil, modal, toast y dropdown, con `0 8px 24px` en Chocolate al 12 %. Nada de sombras grandes ni de color negro.
- **Pespunte:** borde discontinuo de 1 px (Chocolate 65 % sobre Crema/Blanco; Crema 50 % sobre Chocolate), trazo 6 px / espacio 5 px, radio heredado del contenedor. Se usa en: marco del panel de imagen del Hero, marco de la ficha de Personalizadas, borde de la card bloqueada “No disponible” y placeholder de imagen faltante. No se usa en más de dos elementos por pantalla.

### 4.5 Alturas y targets

| Control | Altura / tamaño mínimo |
|---|---|
| Botón, CTA, link-botón | 44 px (Hero CTA 48 px en desktop) |
| Input, select, fecha | 44 px |
| Textarea | 120 px mínimo |
| Chip de filtro | 44 px de alto (target real 44 × 44) |
| Botón-icono (carrito, menú, flechas, pausa, cerrar) | 44 × 44 px |
| Indicadores del carrusel | Punto visual de 8 px con área clickeable de 44 × 44 px |
| Fila de tabla admin | 48 px mínimo; acciones con target de 44 px |
| Casilla de verificación / radio | Control visual 20 px dentro de label clickeable de 44 px de alto |

### 4.6 Foco, hover, active y disabled

| Estado | Qué cambia | Regla |
|---|---|---|
| **Foco** | Anillo doble de 2 px Crema + 2 px Tinta, con offset de 2 px; en inputs además borde de 2 px Chocolate | Siempre `:focus-visible`; nunca se quita el outline sin reemplazo. Visible sobre Crema, Blanco, Rosa pastel y Chocolate |
| **Hover** (botón primario) | Fondo pasa de Chocolate a Tinta | 150 ms; sin cambios de tamaño ni sombra |
| **Hover** (secundario) | Fondo Rosa pastel, borde y texto Tinta | 150 ms |
| **Hover** (link/terciario) | Subrayado aumenta de 1,5 px a 2 px y pasa de Rosa frutilla a Tinta | 150 ms |
| **Hover** (card de producto) | Imagen escala 1,02 dentro de su marco (recorte fijo), nombre con subrayado | 200 ms; sin elevar la card ni sombra |
| **Active / pressed** | Botón se oscurece (primario a Tinta) o baja 1 px; solo transform/opacity | 100 ms; desactivado con reduced-motion |
| **Disabled** | Fondo Rosa pastel, texto Tinta, borde Chocolate 25 %, sin hover, cursor `not-allowed` | Legible; no se puede clickear; `aria-disabled` cuando corresponda |
| **Cargando** | Spinner circular o texto con puntos suspensivos; el botón mantiene su ancho | No se deshabilita antes de que empiece la petición; sí durante el envío |
| **Seleccionado** (chip/filtro/radio) | Chip: fondo Chocolate, texto Crema; radio: borde Chocolate 2 px + fondo Crema + check | No solo color: el chip lleva `aria-pressed`; el radio tiene check |

### 4.7 Z-index y capas

Header 30 · menú móvil/drawer 50 · modal/diálogo 60 · toast 70. Los overlays usan `overscroll-behavior: contain`; el scroll de fondo se bloquea cuando hay modal o menú abierto.

---

## 5. Componentes de UI

### 5.1 Header

- **Contenido:** logo a la izquierda; nav desktop centrada (Inicio, Catálogo, Personalizadas, Nosotros, Contacto); a la derecha carrito con contador y botón de WhatsApp.
- **Altura:** 72 px desktop, 64 px mobile. Fondo Crema sólido, borde inferior de 1 px Chocolate 12 %. Sticky con fondo sólido (sin blur ni transparencia).
- **Estado activo del nav:** texto Chocolate + subrayado Rosa frutilla de 2 px con offset de 6 px + `aria-current="page"`. Hover: subrayado Chocolate de 1 px.
- **Carrito:** icono de bolsa/canasta + texto “Carrito” en desktop; botón-icono en mobile. Contador en badge circular de 20 px con fondo Chocolate y texto Crema (12:1). Si es 0, no se muestra badge. Si supera 99, muestra “99+”. `aria-label` dinámico: “Carrito: 3 productos”. Al agregar un producto se anuncia por `aria-live="polite"` y el badge hace un pulso sutil de escala (se desactiva con reduced-motion).
- **WhatsApp:** botón secundario con icono y texto “Escribinos” en desktop; botón-icono en mobile dentro del menú (y opcionalmente en el header si hay espacio). Abre `wa.me` con mensaje prearmado “¡Hola Dulce Capricho! Quiero hacer un pedido.”, número tomado de `site_content`.
- **Menú móvil:** botón hamburguesa de 44 px con `aria-expanded`, `aria-controls="menu-movil"` y `aria-label="Abrir menú"`. Abre un drawer de pantalla completa desde la derecha, fondo Crema sólido, overlay Chocolate 45 %, con foco atrapado, cierre con Escape, botón X de 44 px, retorno del foco al disparador y scroll de fondo bloqueado. Lista de links de 48 px de alto, separadores sutiles, WhatsApp como botón primario y el usuario de Instagram como link. Sin blur.
- **Responsive:** en mobile desaparecen los links y “Escribinos”; quedan logo, carrito y hamburguesa. El mínimo del logo es 44 px.

### 5.2 Hero y carrusel

**Composición desktop (lg+):** grilla de 12 columnas. Texto fijo en columnas 1–6 (máx. 560 px de ancho); carrusel en columnas 7–12, alineado a la derecha, ancho máximo 520 px, proporción 4:5, radio 24 px. El texto no se superpone a la foto: nunca hay que resolver contraste sobre imagen.

**Composición mobile/tablet:** texto arriba (H1, lead, CTAs) y carrusel debajo a ancho completo del contenedor, 4:5, radio 16–24 px. Los controles quedan debajo de la imagen.

**Texto fijo (no cambia con los slides):**

- H1: `hero.title` de `site_content` (default: “Un poquito de dulzura para cada momento”), Fraunces `display`, Chocolate.
- Bajada (copy fija, no editable en v1): “Tortas caseras, frutales y personalizadas para tus celebraciones.” DM Sans `lead`, Tinta.
- CTAs: **“Hacé tu pedido”** (primario, Chocolate, va a `/carrito`) y **“Descubrí nuestras tortas”** (secundario/link subrayado, va a `/catalogo`). En mobile se apilan; el primario va primero.

**Marco y pespunte:** el panel de imagen lleva un marco de pespunte desplazado 10 px hacia afuera, solo en desktop (en mobile se omite para no sumar ruido). El marco no toca la foto; es un borde discontinuo fino.

**Carrusel:**

- Fondo de imagen: Crema/Rosa pastel mientras carga (mismo aspecto 4:5, sin salto).
- Transición **fade** (opacidad) de 600–700 ms, easing `cubic-bezier(0.2, 0, 0, 1)`; sin desplazamiento horizontal ni zoom. Las capas están apiladas en el mismo marco para evitar layout shift.
- **Controles manuales:** anterior y siguiente, botones circulares de 44 px, fondo Crema sólido, icono Chocolate, borde Chocolate 15 %; hover fondo Rosa pastel. Ubicados debajo de la imagen, a la derecha.
- **Indicadores:** debajo de la imagen, a la izquierda. Cada uno es un botón de 44 × 44 px con un punto visual de 8 px; activo en Rosa frutilla y más ancho (20 × 8 px, cápsula), inactivo en Chocolate 35 %. `aria-label="Ir a la foto 2 de 5"` y `aria-current="true"` en el activo. No son solo decorativos: son navegables.
- **Pausa:** botón de 44 px con icono de pausa/play, `aria-label` “Pausar carrusel” / “Reanudar carrusel”, `aria-pressed`. **Siempre visible** cuando el autoplay está activo (cumple pausa de contenido en movimiento).
- **Autoplay:** 6 s por slide; se pausa con hover, con foco dentro del carrusel, con `pointerdown`, al ocultar la pestaña y cuando el carrusel sale del viewport. **Cualquier navegación manual (flecha, indicador) pausa el autoplay** hasta que la persona toque “Reanudar”. Con `prefers-reduced-motion: reduce` el autoplay no arranca, las transiciones son instantáneas y el botón de pausa no se muestra; los controles manuales siguen funcionando.
- **Teclado:** flechas izquierda/derecha cuando el foco está dentro del carrusel; Tab recorre indicadores, flechas y pausa. Swipe táctil opcional, nunca la única forma de navegar.
- **Accesibilidad:** región con `aria-roledescription="carrusel"` y `aria-label="Fotos de tortas de Dulce Capricho"`; cada slide `role="group"`, `aria-roledescription="diapositiva"`, `aria-label="1 de 5"`; `aria-live="polite"` solo para anunciar el cambio cuando es manual. La imagen 1 lleva alt del `site_content`; el resto también. Si un alt está vacío, se rechaza al guardar en el panel.
- **Fallback sin slides / con placeholder:** panel 4:5 con borde de pespunte, logo centrado (máx. 180 px) y chip visible “Fotos pendientes de confirmar”. Los indicadores y flechas se deshabilitan o se ocultan si hay un solo slide.

### 5.3 Catálogo y filtros

**Título de sección en home:** H2 “Catálogo”. En `/catalogo`: H1 “Catálogo”. Bajada: “Elegí tus favoritos y armá tu pedido. Los precios marcados como «a consultar» te los confirmamos por WhatsApp.”

**Filtros por categoría:**

- Fila de chips sobre el catálogo: “Todas” + categorías activas (orden `sort_order`). Son `<button>` con `aria-pressed`; no cambian la URL en home (estado local), y en `/catalogo` se sincronizan con `?categoria=slug` para poder compartir el enlace. Si la categoría del query no existe, se muestra “Todas” y un aviso suave.
- Chip activo: fondo Chocolate, texto Crema (12,32:1). Inactivo: fondo Blanco/Crema, borde Chocolate 65 %, texto Chocolate. Hover: fondo Rosa pastel, texto Tinta. Altura 44 px, radio 8 px, gap 8 px. En mobile hacen wrap (no scroll horizontal oculto).
- Al cambiar de filtro, la grilla se actualiza al instante sobre los datos ya cargados; no hay fetch ni spinner. Se anuncia el resultado con `aria-live="polite"`: “Mostrando 4 productos de Tortas frutales.”
- Si una categoría no tiene productos activos, el filtro igual se muestra (viene de la BD) y el estado vacío indica: “Todavía no hay productos en esta categoría. Probá con otra o escribinos por WhatsApp.”

**Grilla:**

- `base`: 1 columna, card horizontal; `sm` y `md`: 2 columnas; `lg`: 3; `xl`: 4. Gap 16/20/24 px.
- La sección de catálogo en home muestra **todos los productos activos** (no hay sección de “destacados”). `/catalogo` muestra la misma grilla con encabezado de página.

**Card de producto (sin caja, sin sombra):**

1. **Imagen** en marco 4:5, radio 16 px, `object-cover`, ancho completo de la card (en mobile horizontal, 36 % del ancho). Fondo del marco: Rosa pastel mientras carga. Si no hay foto: bloque Rosa pastel con icono de torta y texto “Foto pendiente de confirmar”.
2. **Badge de disponibilidad** superpuesto arriba a la izquierda, con fondo sólido (no translúcido) y texto + icono:
   - `disponible`: fondo Crema, borde Chocolate 65 %, texto Tinta, icono check; label “Disponible”.
   - `a_pedido`: fondo Rosa pastel, texto Tinta, icono reloj; label “A pedido”.
   - `no_disponible`: fondo Blanco, borde discontinuo Tinta 65 %, texto Tinta, icono tachado; label “No disponible”.
   El badge no tapa la torta: se ubica en la esquina con margen de 12 px.
3. **Categoría** en `caption` Chocolate (solo si aporta; en cards de 2 columnas puede omitirse visualmente pero se mantiene para lectores de pantalla). No es un eyebrow en mayúsculas.
4. **Nombre** en Fraunces `h4`, Chocolate, hasta 2 líneas.
5. **Descripción** DM Sans `body-sm`, Tinta, máximo 2 líneas con `line-clamp` (el texto completo se mantiene accesible en el DOM o vía título/aria; en admin se recomienda escribir descripciones breves). Si no hay descripción, no se reserva espacio vacío.
6. **Detalles opcionales** (solo si el producto tiene `sizes`, `ingredients` o `allergens`): botón de texto “Ver tamaños e ingredientes” con `aria-expanded`; despliega un bloque con los campos que existan. En la BD los campos son opcionales; no se inventan. No se muestra un botón si no hay ningún dato.
7. **Precio:** `price` formateado en ARS con `tabular-nums`; si `price` es `NULL`, muestra **“Precio a consultar”** en `caption` (no “$0”, no “gratis”).
8. **Acción:** botón “Agregar al carrito” (secundario, ancho completo, 44 px). Si `availability = no_disponible`, el botón se reemplaza por “No disponible” deshabilitado. Si `disponible` o `a_pedido`, se puede agregar (la RPC valida `availability <> 'no_disponible'`). Al agregar: el botón muestra “Agregado” con check durante 2 s, vuelve a “Agregar al carrito”, el contador del header se actualiza y se anuncia “Agregaste 1 unidad de [nombre] al carrito.” Si se alcanza el máximo de 20 líneas distintas, se muestra el mensaje de límite (ver Copy) y no se agrega.

- **Hover:** la imagen escala 1,02 dentro del marco, sin mover el layout; el nombre se subraya con Rosa frutilla. Sin elevación.
- **Accesibilidad:** `<article>` con `aria-labelledby` al nombre; precio y disponibilidad en texto, no solo iconos; el botón tiene nombre accesible “Agregar [nombre] al carrito” (visible “Agregar al carrito”, ampliado con `aria-label`).
- **Mobile `base` (horizontal):** imagen 4:5 a la izquierda (36 %), contenido a la derecha: badge arriba, nombre, descripción 2 líneas, precio, botón. Sin marco de card; separación con línea sutil entre productos.
- **Tablet/desktop (vertical):** imagen arriba; debajo badge (superpuesto), categoría, nombre, descripción, detalles, precio y botón.

**Estados:**

- **Sin productos en absoluto:** bloque centrado con ilustración mínima (icono de torta en Rosa pastel), título “Todavía no hay productos publicados” y texto “Escribinos por WhatsApp y te contamos qué tenemos” + botón de WhatsApp.
- **Categoría vacía:** texto “Todavía no hay productos en esta categoría” + botón “Ver todo el catálogo”.
- **Cargando (si aplica en admin o islas):** skeleton de card con la misma proporción 4:5 (fondo Rosa pastel sin animación o con pulso suave desactivado por reduced-motion).

### 5.4 Personalizadas

- **Fondo:** banda completa Rosa pastel. Es el único bloque público con ese fondo, para que sea el momento cálido de la página.
- **Composición desktop:** 7/5. Izquierda: H2 “Tortas personalizadas”, lead “Para cumpleaños, celebraciones y eventos.”, párrafo “Elegí sabores y tamaños y armamos tu torta a medida. Hacé tu pedido con al menos 1 semana de anticipación.” y CTA primario “Pedir mi torta personalizada” (WhatsApp con mensaje prearmado “¡Hola Dulce Capricho! Quiero hacer una torta personalizada. Les cuento lo que necesito:”). Derecha: “ficha de pastelería” en superficie Blanca, radio 16 px, con pespunte de marco y tres filas:
  1. “Qué se puede personalizar” → “Sabores y tamaños” (dato confirmado).
  2. “Anticipación mínima” → “1 semana” (dato confirmado).
  3. “Cómo seguir” → “Escribinos por WhatsApp” + botón secundario.
- Bajo la ficha, nota `caption` (Tinta): “La disponibilidad de cada fecha se confirma por WhatsApp.” No se promete respuesta inmediata ni precio.
- **Sin formulario de presupuestos en v1** (decisión de arquitectura: `quotes` fuera de v1). El CTA es directo a WhatsApp.
- **Sin fotografía propia:** no hay foto real de personalizadas confirmada ni una clave de `site_content` para administrarla en v1. No se usa una foto de producto genérica como si fuera una torta personalizada. El bloque se sostiene con tipografía, ficha y pespunte; cuando exista material real se evalúa sumar una imagen (fuera de v1).
- **Mobile:** una columna; H2, lead, párrafo, ficha y CTA apilados; botones de 48 px; la ficha conserva el pespunte.
- **Página `/personalizadas`:** mismo bloque con H1 en lugar de H2 y el header/footer globales.

### 5.5 Nosotros

- **Fondo:** Crema. Composición 5/7 en desktop: izquierda, logo grande (200–240 px) sobre Crema; derecha, H2 “Nosotros”, línea factual “Dulce Capricho es un emprendimiento de tortas caseras y pastelería.” y luego `nosotros.title` / `nosotros.body` desde `site_content`.
- **Contenido PENDIENTE:** el texto de `site_content` (título y cuerpo) está pendiente de confirmar. Hasta que se cargue, se muestra un bloque placeholder claramente marcado: chip “Pendiente de confirmar” (Rosa pastel, texto Tinta) + texto “Estamos terminando de escribir esta presentación. Mientras tanto, podés conocer nuestras tortas en el catálogo.” + link “Ver catálogo”. No se inventa historia, años de trayectoria, nombres ni anécdotas.
- **Jerarquía:** el logo no reemplaza al título; hay un solo H2. En `/nosotros` es H1.
- **Mobile:** logo 112–128 px arriba, texto abajo; el chip de pendiente se mantiene visible.
- Sin fotos de personas ni de la cocina hasta que existan fotos reales autorizadas.

### 5.6 Contacto

- **Fondo:** Blanco. H2 “Contacto” + `contacto.texto` de `site_content` (PENDIENTE; placeholder visible con chip “Pendiente de confirmar” y texto “Escribinos y te respondemos por WhatsApp.” — no promete horarios ni tiempos).
- **Canales:** tres bloques en grilla (3 columnas desktop, 2 en tablet, 1 en mobile). Cada uno es una superficie con borde sutil, radio 16 px, icono Chocolate en un círculo Rosa pastel, título y dato; el bloque entero es clickeable cuando es un link (44 px de alto mínimo, foco visible):
  1. **WhatsApp:** número confirmado `+54 9 11 3695-1534`, link `wa.me` con mensaje prearmado. Botón de texto “Escribinos”.
  2. **Instagram:** `@tortas.dulcecapricho`, link a Instagram con `rel="noopener noreferrer"` y apertura en pestaña nueva anunciada en el nombre accesible. Botón “Ver perfil”.
  3. **Envíos y retiro:** “Envíos en Lomas de Zamora” (zona confirmada) y “También podés retirar tu pedido.” (retiro confirmado). Sin dirección, sin horarios, sin costo de envío. El punto de retiro se coordina por WhatsApp.
- **Sin mapa** hasta que haya dirección confirmada. No se agrega una caja “Dirección: PENDIENTE” al público; simplemente no se muestra.
- **Datos desde `site_content`:** `contact.whatsapp`, `contact.instagram`, `contact.zona_envio`; el componente nunca hardcodea esos valores. El texto de contacto también es editable.
- **Mobile:** bloques apilados, targets de 44 px; el número de WhatsApp se puede tocar para abrir la app.

### 5.7 Footer

- **Fondo:** Chocolate `#542313`; texto Crema. Es el único bloque oscuro del sitio público.
- **Composición desktop:** 4 columnas: (1) logo 72 px dentro de tile Crema 96 px + “Dulce Capricho” + descripción `footer.texto` (PENDIENTE, placeholder visible en Crema al 80 %); (2) navegación (Inicio, Catálogo, Personalizadas, Nosotros, Contacto); (3) contacto (WhatsApp, Instagram, Envíos en Lomas de Zamora, Retiro disponible); (4) redes (Instagram como link de texto + icono).
- **Fila inferior:** separador Crema 18 %; “© [año] Dulce Capricho” y la frase “Los pedidos se confirman por WhatsApp.” No se inventa razón social, CUIT ni dirección.
- **Links:** Crema, subrayado al hover Rosa pastel (7,79:1 sobre Chocolate; pasa AA). No usar Rosa frutilla para texto chico sobre Chocolate (3,98:1).
- **Mobile:** logo y texto arriba; navegación y contacto en dos columnas debajo (o una columna si el ancho es menor a 360 px); targets de 44 px.
- **PENDIENTE:** texto de footer, isotipo, links legales (no hay datos legales confirmados; no se inventan).

### 5.8 Carrito e ítems

**Ruta `/carrito`.** Título H1 “Tu carrito”.

**Estado vacío:**

- Icono de canasta en círculo Rosa pastel, H2 “Tu carrito está vacío”, texto “Cuando agregues productos del catálogo, los vas a ver acá.”, CTA primario “Ver catálogo” → `/catalogo`.

**Lista de ítems (con productos):**

- Cada ítem es una fila en superficie Blanca (radio 16 px, borde sutil): miniatura 4:5 de 72 × 90 px (radio 12 px), nombre en Fraunces `h4`, precio unitario (“$ …” o “Precio a consultar”), selector de cantidad y botón “Quitar”.
- **Cantidad:** botón − de 44 px, valor numérico con `tabular-nums` y `aria-live="polite"` al cambiar, botón + de 44 px. Límites 1–999; al llegar a 1, − queda deshabilitado (no quita el ítem); al llegar a 999, + queda deshabilitado. Labels accesibles: “Quitar una unidad de [nombre]” / “Agregar una unidad de [nombre]”. No se usa input editable directo para evitar errores.
- **Quitar:** elimina el ítem de inmediato y muestra un toast con “Deshacer” durante 5 s (la acción destructiva tiene ventana de deshacer). El foco se mueve al siguiente ítem o al título de la lista.
- **Vaciar carrito:** botón de texto “Vaciar carrito”; abre diálogo de confirmación: “¿Vaciar el carrito? Se van a quitar todos los productos que agregaste.” [Cancelar] [Vaciar carrito].
- **Máximo 20 líneas distintas:** al intentar agregar una línea 21 desde el catálogo, no se agrega y se informa: “Llegaste al máximo de 20 productos distintos en un pedido. Escribinos por WhatsApp si necesitás algo más grande.” El carrito respeta el tope aunque el almacenamiento local tenga datos viejos.
- **Resumen (desktop, sticky a la derecha; mobile, debajo de los ítems):** “Resumen del pedido”; cantidad de productos; “Total de productos” con el total o **“A confirmar”** si algún ítem tiene precio `NULL`; “Envío: a coordinar por WhatsApp” (no se muestra un costo inventado); aviso “Abrir WhatsApp no confirma tu pedido.” con icono de información; nota “El pedido queda pendiente hasta que lo confirmemos.”
- **Persistencia:** carrito e `idempotencyKey` en `localStorage`; al vaciar el carrito se renueva la key. El contador del header se hidrata sin parpadeo (no mostrar un número incorrecto antes de leer el storage).
- **Cálculo:** el total se calcula con los precios guardados en el carrito solo como referencia visual; el total real y los snapshots los calcula la RPC `create_order` en el servidor. Si algún precio es `NULL`, el total visible es “A confirmar” (regla 9 de `ARQUITECTURA.md`).
- **Cambio de disponibilidad:** si al crear el pedido la action devuelve `CONFLICT` o `NOT_FOUND`, el error se muestra en el formulario y se ofrece “Revisar carrito” (no se borra nada automáticamente).

### 5.9 Formulario de pedido y confirmación

El formulario vive en `/carrito`, debajo de los ítems (desktop en la columna izquierda; mobile después del resumen). Título H2 “Tus datos”.

**Campos:**

| Campo | Control | Reglas de UI | Texto de ayuda |
|---|---|---|---|
| Nombre y apellido | Input texto, `autocomplete="name"`, `name="nombre"` | Obligatorio, 2–120 caracteres; label visible; error inline | — |
| Teléfono | Input `type="tel"`, `inputmode="tel"`, `autocomplete="tel"`, `name="telefono"` | Obligatorio; se normaliza a formato argentino; placeholder de ejemplo `+54 9 11 0000-0000…`; no bloquear pegado | “Lo usamos para contactarte por WhatsApp.” |
| Email | Input `type="email"`, `autocomplete="email"`, `spellCheck=false`, `name="email"` | Opcional; formato email; máx. 254 | “(opcional)” en el label |
| Fecha deseada | Input `type="date"`, `name="fechaDeseada"` | Obligatorio; fecha futura según `America/Argentina/Buenos_Aires`; `min` = mañana; formato local es-AR al mostrar | “Elegí una fecha futura. La disponibilidad y la anticipación las confirmamos al revisar tu pedido.” (la anticipación mínima de catálogo está PENDIENTE; no se inventa) |
| Envío o retiro | Fieldset con leyenda “¿Cómo lo querés recibir? (opcional)” y dos radios en tarjetas: “Envío en Lomas de Zamora” / “Retiro” | Ninguna opción preseleccionada; opcional en v1; seleccionada con borde Chocolate 2 px, fondo Crema y check; el label completo es clickeable (44 px) | “Si no elegís, lo coordinamos por WhatsApp.” |
| Observaciones | Textarea, `name="observaciones"`, `maxlength=1000` | Opcional; contador visible “0/1000”; no bloquear pegado | “Contanos si es para una fecha especial, si hay alguna preferencia o aclaración.” |
| Honeypot | Campo de texto oculto, `name="honeypot"`, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden="true"` | Nunca visible, nunca enfocable, fuera del orden de tabulación y del árbol accesible; no tiene label visible ni mensaje asociado | — |
| Aviso de privacidad | Texto breve + link/placeholder | “Guardamos tu nombre, teléfono, email (si lo cargás), fecha deseada, forma de entrega y observaciones para registrar tu pedido y contactarte por WhatsApp. No los usamos para otra cosa. Política de retención: PENDIENTE.” (la retención se completa cuando se confirme; no se inventa plazo) | Visible antes de enviar, no dentro de un tooltip |

- **Aviso clave, siempre visible antes de enviar:** recuadro con icono de información, fondo Crema, borde Chocolate 65 %, texto: **“Abrir WhatsApp no confirma tu pedido. Lo revisamos y te respondemos para confirmar disponibilidad, total y entrega.”** Aparece en el resumen (desktop) y directamente arriba del botón de envío (mobile y desktop).
- **Botón de envío:** primario “Enviar pedido por WhatsApp” (icono de WhatsApp en Crema), ancho completo en mobile. Al enviar: pasa a estado de carga “Enviando tu pedido…” con spinner y queda deshabilitado (evita doble envío; además la idempotencia lo cubre). No se deshabilita antes de que el request empiece.
- **Validación:** al enviar se valida en cliente y servidor (Zod). Si hay errores: se muestra un resumen al inicio del formulario con `role="alert"` (“Revisá los campos marcados para seguir.”) y se lleva el foco al primer campo con error; cada campo tiene mensaje inline con `aria-describedby` y `aria-invalid="true"`; borde e icono de error. No se usa shake.
- **Errores de la action:** se mapean a mensajes en español rioplatense y se muestran inline (ver tabla en §10.4). No se muestran códigos técnicos como `RATE_LIMITED` ni detalles de honeypot.
- **Éxito:** el pedido queda en BD con estado `pendiente`. Se redirige a `wa.me` con el resumen URL-encoded. Como el navegador puede bloquear la redirección o el usuario puede volver atrás, se diseña también el **estado posterior**: en `/carrito` (o en la URL de retorno que defina implementación) se muestra un panel:
  - Título H2 “Tu pedido quedó pendiente”.
  - Texto “Registramos tu pedido con la referencia **[referencia]**. Se confirma cuando te respondamos por WhatsApp.”
  - Botón primario “Abrir WhatsApp con mi pedido” (reabre el resumen si no se abrió o si la persona volvió).
  - Botón secundario “Volver al catálogo”.
  - Recordatorio: “Abrir WhatsApp no confirma el pedido. La confirmación depende de que lo revisemos y te respondamos.”
  - Sin confeti, sin check de “compra completada” ni lenguaje de pago.
- **Persistencia tras éxito:** el carrito se vacía y se renueva la `idempotencyKey` cuando el pedido se creó correctamente (o cuando la persona inicia un pedido nuevo). Si la action devuelve el pedido existente por idempotencia, se muestra el mismo estado de éxito sin duplicar.
- **Doble clic / reintento:** el botón se deshabilita mientras envía; si se recarga, la `idempotencyKey` persistida evita duplicados.

### 5.10 Estados globales (público)

| Estado | Dónde | Diseño y copy |
|---|---|---|
| **Loading de página** | Navegación entre rutas | Sin pantalla completa. Si se usa `loading` de ruta, skeleton con fondo Crema y bloques Rosa pastel de las mismas dimensiones que el contenido; sin animación de pulso si reduced-motion. Evitar layout shift |
| **Loading de acción** | Envío del pedido, guardado admin, subida de imagen | Spinner de 16–20 px + texto “Enviando…”, “Guardando…”, “Subiendo…” en el botón; el ancho del botón se conserva |
| **Error de página** | `error.tsx` | Panel centrado sobre Crema: título H1 “No pudimos cargar esta página”, texto “Probá de nuevo en unos segundos. Si sigue igual, escribinos por WhatsApp.”; botones “Reintentar” (primario) y “Escribinos por WhatsApp” (secundario). Sin stack trace ni mensaje técnico |
| **404** | `not-found.tsx` | Logo 96 px, H1 “No encontramos esta página”, texto “Puede que el enlace esté mal o que la página ya no exista. Probá desde el inicio o mirá el catálogo.”; botones “Ir al inicio” (primario) y “Ver catálogo” (secundario) |
| **Sin conexión / error de red** | Formularios | “No pudimos conectarnos. Revisá tu conexión y probá de nuevo.” inline, sin perder los datos cargados |
| **Sesión vencida en admin** | Cualquier pantalla admin | Redirige a `/admin/login` con aviso “Tu sesión venció. Ingresá de nuevo para seguir.” (si aplica); nunca muestra datos previos |

### 5.11 Panel de administración

**Principios:** lenguaje llano, sin jerga; una acción primaria por pantalla; confirmaciones claras; todo se puede hacer con teclado y en móvil; la misma paleta y tipografía, pero el panel es más denso y funcional (fondo Crema, superficies Blancas, sin pespunte decorativo salvo en el login). Los botones destructivos usan confirmación; los cambios con guardado muestran “Guardando…” y luego un toast/estado “Cambios guardados.” con `aria-live="polite"`.

**Navegación (shell admin):**

- Desktop: sidebar fijo de 240 px, fondo Blanco, borde derecho sutil; arriba logo 44 px + “Dulce Capricho”; secciones: Inicio, Pedidos (con contador de pendientes si hay), Productos, Categorías, Contenido del sitio; al pie “Ver sitio” y “Cerrar sesión”. Ítem activo: fondo Rosa pastel, texto Chocolate, borde izquierdo Rosa frutilla de 3 px, `aria-current="page"`.
- Mobile: top bar de 64 px con botón de menú (44 px), título de la pantalla y acceso “Ver sitio”; el menú abre un drawer con los mismos ítems; contenido en una columna.
- Título de pantalla en Fraunces `admin-title`; breadcrumb simple “← Volver a pedidos” (link, no botón) cuando corresponde.
- Toda pantalla admin muestra estado de carga y error; los errores de acción se muestran inline o en toast, en español, sin códigos.

#### 5.11.1 Login (`/admin/login`)

- Pantalla centrada, fondo Crema, tarjeta Blanca de 420 px (radio 16 px, borde sutil, sin sombra grande).
- Logo 72 px arriba; H1 “Panel de Dulce Capricho”; bajada “Ingresá con tu email y contraseña.”
- Campos: Email (`type="email"`, `autocomplete="username"`, `spellCheck=false`), Contraseña (`type="password"`, `autocomplete="current-password"`, botón “Mostrar/Ocultar” de 44 px con `aria-label` y `aria-pressed`).
- Botón primario “Ingresar” (ancho completo); estado “Ingresando…”. Error inline general con `role="alert"`: “El email o la contraseña no coinciden. Revisalos y probá de nuevo.” Si Supabase Auth devuelve límite de intentos, mensaje controlado: “Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.” Sin códigos técnicos.
- Sin enlace de “Crear cuenta” (signup deshabilitado). Sin “¿Olvidaste tu contraseña?” self-service en v1: se puede mostrar una nota `caption` “Si no podés entrar, pedí que restablezcan tu acceso.” (la recuperación se hace por Supabase Dashboard o re-ejecutando el script; no se promete un flujo por email).
- Mobile: tarjeta a ancho completo con 20 px de padding lateral; el teclado no tapa el botón; no usar `autoFocus` en mobile.

#### 5.11.2 Dashboard (`/admin`)

- H1 “Inicio”. Primera sección **“Pedidos pendientes”** con contador y link “Ver todos los pedidos”.
- Lista de los pendientes más recientes (usa índice `(status, created_at DESC)`): cada fila muestra referencia, nombre del cliente, fecha deseada, total (“A confirmar” si `NULL`), badge de estado y botón “Abrir”. En desktop tabla compacta; en mobile tarjetas apiladas.
- Estado vacío: “No hay pedidos pendientes. Cuando alguien envíe un pedido, aparece acá.”
- **Accesos rápidos** (grilla de 4 botones/tarjetas simples): “Cargar un producto”, “Ver pedidos”, “Editar textos del sitio”, “Ver catálogo”. No se agregan métricas inventadas ni gráficos.
- Si hay error de carga, mensaje inline con botón “Reintentar”.

#### 5.11.3 Categorías (`/admin/categorias`, nueva/editar)

- H1 “Categorías”; texto de ayuda “Las categorías agrupan productos y aparecen como filtros en el catálogo.” Botón primario “Nueva categoría”.
- **Listado:** tabla en desktop (Nombre, Descripción, Orden, Visible, Acciones) y tarjetas en mobile. Acciones por fila: “Editar” y “Ocultar”/“Mostrar” (borrado lógico). Mostrar estado “Oculta” visible; opcional filtro “Mostrar ocultas”. Orden por `sort_order` y nombre.
- **Ocultar categoría:** confirmación con advertencia si tiene productos activos: “«[Nombre]» tiene [N] productos activos. Si la ocultás, la categoría deja de aparecer como filtro; los productos siguen existiendo. Podés volver a mostrarla cuando quieras.” [Cancelar] [Ocultar categoría]. No hay borrado duro desde el panel. Mostrar acción “Volver a mostrar” para las ocultas.
- **Formulario:** campos Nombre (obligatorio, 2–80, con contador), Descripción (opcional, máx. 300, textarea con contador), Orden (número entero, ayuda “Los números más bajos aparecen primero.”), Visible en el catálogo (switch, activado por defecto). En “Opciones avanzadas” (desplegable cerrado por defecto): slug opcional con ayuda “Es la parte de la dirección web. Se genera solo desde el nombre; cambialo solo si sabés lo que hacés.” Errores inline: nombre duplicado (“Ya existe una categoría activa con ese nombre.”), slug duplicado (“Ese slug ya está en uso. Probá con otro.”). Botones: “Guardar cambios”/“Crear categoría” (primario) y “Cancelar”. Aviso de cambios sin guardar al salir.
- Al guardar: “Categoría guardada. El catálogo ya se actualizó.” y volver al listado.

#### 5.11.4 Productos (`/admin/productos`, nuevo/editar) + `UploaderImagen`

- H1 “Productos”; ayuda “Acá cargás lo que se ve en el catálogo. Los cambios se publican al guardar.” Botón primario “Nuevo producto”. Filtro por categoría y switch “Mostrar ocultos” (recomendado para encontrar productos ocultos).
- **Listado:** en desktop tabla con miniatura 4:5 de 48 × 60 px, Nombre, Categoría, Precio (“$ …” o “Precio a consultar”), Disponibilidad (badge), Visible (sí/no o estado “Oculto”) y acciones “Editar” / “Ocultar” (o “Mostrar”). En mobile, tarjetas con miniatura, nombre, badges, precio y acciones. Estado vacío: “Todavía no cargaste productos. Empezá con «Nuevo producto».” + botón primario.
- **Ocultar producto:** diálogo “¿Ocultar «[Nombre]» del catálogo? No se borra: podés volver a mostrarlo cuando quieras.” [Cancelar] [Ocultar]. El producto desaparece del catálogo público, pero sigue en el panel (marcado “Oculto”).
- **Formulario (desktop 8/4; mobile una columna con la foto arriba):**
  - Bloque **Foto** (columna derecha en desktop): `UploaderImagen` (ver abajo), preview 4:5, botones “Subir foto”/“Cambiar foto” y “Quitar foto” (con confirmación “¿Quitar la foto? El producto se va a ver sin imagen hasta que subas otra.”), ayuda “JPG, PNG o WebP. Hasta 2,5 MB. La comprimimos antes de subir.”
  - Bloque **Datos del producto**: Nombre (obligatorio, 2–120, contador), Categoría (select obligatorio con categorías activas; si no hay categorías, aviso con link “Crear una categoría primero”), Descripción (textarea opcional; sin límite visible si el contrato no lo define; recomendación de copy breve para la card), Precio (input numérico con prefijo `$` e `inputmode="decimal"`; ayuda “Dejalo vacío o marcá «A consultar» si el precio todavía no está definido.”), casilla “Precio a consultar (se muestra «Precio a consultar» en el catálogo)” que deshabilita y limpia el precio (equivale a `null`), Disponibilidad (select o radios: Disponible / A pedido / No disponible; default “No disponible” según modelo; ayuda “Disponible: se puede pedir. A pedido: se puede pedir, lo coordinamos. No disponible: aparece en el catálogo pero no se puede agregar al carrito.”).
  - **Detalles opcionales** (desplegable cerrado por defecto, para no abrumar): Tamaños / porciones, Ingredientes, Alérgenos (textareas). Ayuda “Completalos solo si querés que se muestren en el catálogo. Si los dejás vacíos, no aparecen.” (se muestran con el desplegable “Ver tamaños e ingredientes” de la card).
  - **Opciones avanzadas** (desplegable cerrado): slug opcional (se genera solo), orden (número, ayuda de orden), switch “Visible en el catálogo” (default activado).
  - Errores inline: slug duplicado, categoría inexistente, precio inválido, etc., con mensajes en español. Botones: “Guardar producto”/“Crear producto” y “Cancelar”; aviso de cambios sin guardar.
- **`UploaderImagen` (componente reutilizable para productos y hero):**
  - Zona de carga con borde discontinuo, fondo Crema, radio 16 px, proporción 4:5, icono de imagen, texto “Arrastrá una foto acá o tocá «Subir foto»” (con botón visible; el drag & drop es un extra, no la única forma). Input de archivo accesible con label.
  - Al elegir archivo: valida tipo (JPEG/PNG/WebP) y tamaño máximo 2,5 MB; comprime en el cliente a ≤ 2 MB antes de subir; muestra preview local, progreso (“Subiendo… 45 %”) y estados “Comprimiendo…”, “Subiendo…”, “Guardando foto…”.
  - Errores controlados: “La imagen tiene que ser JPG, PNG o WebP.” (`UNSUPPORTED_MEDIA_TYPE`), “La imagen supera los 2,5 MB. Probá con una más liviana.” (`PAYLOAD_TOO_LARGE`), “No pudimos subir la foto. Revisá tu conexión y probá de nuevo.” (error de red/subida). Si falla la confirmación, se informa y se limpia el archivo recién subido (la UI no deja una foto “fantasma”).
  - Al reemplazar una foto: la nueva se muestra al confirmar; la anterior se borra del almacenamiento (el usuario ve “Foto actualizada.”). Si se quita: confirmación; al guardar se elimina el objeto.
  - En móvil: botón “Subir foto” grande, preview arriba, sin drag & drop como única opción.
  - En hero: misma mecánica, con ayuda “Recomendado: 1600 px de ancho o más. La primera foto es la que carga primero en la home.” y preview de la diapositiva.

#### 5.11.5 Pedidos (`/admin/pedidos`, detalle)

- H1 “Pedidos”. Ayuda “Los pedidos nuevos llegan como «Pendiente». Se confirman cuando hablás con el cliente.”
- **Filtros:** chips por estado (Todas, Pendiente, Confirmado, En preparación, Entregado, Cancelado) con contador si se puede obtener; rango de fechas “Desde” / “Hasta” (inputs date) + botón “Limpiar filtros”. Los filtros se reflejan en la URL (`?estado=…&desde=…&hasta=…`) para recargar o compartir. Orden por `created_at DESC`; límite 50 y botón “Cargar más pedidos” cuando hay más. En mobile, filtros en un desplegable “Filtros” o chips con scroll horizontal accesible; evitar scroll horizontal de página.
- **Listado desktop:** tabla con Referencia, Cliente, Fecha deseada, Creado, Total (“A confirmar” si `NULL`), Estado (badge con icono + texto) y acción “Ver”. La fila entera no debe ser el único target: el link “Ver” es explícito y de 44 px. **Mobile:** tarjetas apiladas: referencia + badge arriba, cliente, fecha deseada, total, “Ver detalle”.
- **Badges de estado (color + icono + texto):**
  - `pendiente`: fondo Rosa pastel, texto Tinta, icono reloj.
  - `confirmado`: fondo Crema, borde Chocolate, texto Chocolate, icono check.
  - `en_preparacion`: fondo Blanco, borde discontinuo Chocolate 65 %, texto Chocolate, icono de preparación.
  - `entregado`: fondo Chocolate, texto Crema, icono check.
  - `cancelado`: fondo Blanco, borde Error derivado, texto Error derivado (o Tinta + icono Rosa frutilla si no se aprueba el derivado), icono X.
- **Estado vacío:** “No hay pedidos con estos filtros.” + “Limpiar filtros” si hay filtros activos; si no hay ninguno: “Todavía no hay pedidos.”
- **Detalle (`/admin/pedidos/[id]`):**
  - Encabezado: “← Volver a pedidos”, “Pedido [referencia]”, badge de estado, fecha de creación. En desktop, dos columnas (izquierda: cliente y productos; derecha: estado, acciones y notas); en mobile, apilado en ese orden.
  - **Cliente:** nombre, teléfono (formateado es-AR) con botón “Escribir por WhatsApp” (abre `wa.me` con el teléfono normalizado y saludo prearmado “Hola [nombre], te escribimos de Dulce Capricho por tu pedido [referencia].”), email si existe, fecha deseada, forma de entrega (“Envío” / “Retiro” / “Sin especificar”), observaciones del cliente (texto completo, con `break-words`).
  - **Productos:** tabla/lista con snapshot de nombre y precio unitario (“A confirmar” si `NULL`), cantidad y subtotal si hay precio; total del pedido ($ o “A confirmar”). Aclaración: “Los precios son los del momento en que se hizo el pedido.” (snapshot).
  - **Acciones de estado:** solo se muestran las transiciones válidas como botones:
    - `pendiente`: “Confirmar pedido” (primario), “Cancelar pedido” (destructivo con confirmación).
    - `confirmado`: “Pasar a preparación” (primario), “Marcar como entregado” (secundario), “Cancelar pedido” (destructivo).
    - `en_preparacion`: “Marcar como entregado” (primario).
    - `entregado` / `cancelado`: sin acciones; texto “Este pedido está cerrado.”
    Cada acción muestra estado “Guardando…”, deshabilita controles mientras envía y, si la action devuelve `CONFLICT` (transición inválida), muestra “El pedido cambió de estado. Recargá la página y revisá el estado actual.” y un botón “Recargar”. Cancelar siempre pide confirmación: “¿Cancelar el pedido [referencia]? Esta acción no se puede deshacer.” [Volver] [Cancelar pedido]. Al confirmar: toast “Pedido marcado como confirmado.” etc. (con `aria-live`).
  - **Notas internas:** textarea 1000 caracteres con contador, ayuda “Solo las ves vos. No se muestran al cliente.” Botón “Guardar notas” (secundario) separado de las transiciones; estado “Guardando…”; confirmación “Notas guardadas.”
  - **Editar entrega:** se puede corregir `fulfillment` (Envío / Retiro / Sin especificar) desde la action `actualizarPedido`, con botón “Guardar cambios” (si aplica en la misma sección de notas). No se edita el precio ni los ítems del pedido desde el panel (snapshot histórico).
  - **No encontrado:** “No encontramos ese pedido. Puede que el enlace esté mal.” + “Volver a pedidos”.

#### 5.11.6 Editor de contenido del sitio (`/admin/site-content`)

- H1 “Contenido del sitio”; ayuda “Editá lo que se ve en la web sin tocar código. Los cambios se publican cuando guardás.”
- **Pestañas** (en desktop horizontales; en mobile scroll horizontal accesible o select): **Hero**, **Nosotros**, **Contacto**, **Footer**. Cada pestaña tiene su propio botón “Guardar cambios” y muestra “Guardando…” / “Cambios guardados.” (revalidación de las páginas afectadas).
- **Hero:** campo “Título del Hero” (una línea, máx. 160, contador; default “Un poquito de dulzura para cada momento”). Lista “Fotos del carrusel (N de 10)”:
  - Cada slide es una fila/tarjeta con preview 4:5 (80 × 100 px), campo “Texto alternativo (alt)” obligatorio (máx. 200, ayuda “Describí qué se ve en la foto para personas que no pueden verla.”), botones “Subir”/“Bajar” (reordenar, con `aria-label` “Mover foto 2 hacia arriba”), “Quitar” (confirmación: “¿Quitar esta foto del carrusel? Al guardar se elimina del almacenamiento y no se puede recuperar.”) y “Cambiar foto” (abre `UploaderImagen` del bucket `hero-images`).
  - Botón “Agregar foto” deshabilitado al llegar a 10; mínimo 1 slide para guardar (si queda 0, error inline “El carrusel necesita al menos una foto.” y no se permite guardar).
  - Ayuda: “Se muestran en este orden. La primera foto es la que carga primero en la home. Recomendado: 1600 px de ancho o más; JPG, PNG o WebP hasta 2,5 MB.”
  - Reordenar con botones (no solo drag & drop; drag opcional con alternativa de teclado/botones).
- **Nosotros:** “Título de la sección” (máx. 160), “Texto de presentación” (textarea, máx. 4000, contador). Placeholder/estado inicial PENDIENTE; mostrar aviso “Este texto todavía está pendiente de confirmar.” si sigue con el default.
- **Contacto:** “WhatsApp” (máx. 30; ayuda “Con código de país, por ejemplo +54 9 11 …”; validación de formato normalizado; si se cambia, se actualizan todos los links), “Instagram” (máx. 60; ayuda “Con @ o sin @; se normaliza”), “Zona de envío” (máx. 120; default “Lomas de Zamora”), “Texto de contacto” (textarea, máx. 4000).
- **Footer:** “Texto del footer” (textarea, máx. 4000).
- Al guardar: validación Zod contra el registro de claves; errores inline por campo, sin perder lo escrito; si una clave falla, no se guardan cambios parciales de esa pestaña. Límite de caracteres visible. Aviso de cambios sin guardar al cambiar de pestaña o salir.
- **Hero slides:** al guardar se serializa a JSON y se borran del bucket `hero-images` los objetos que ya no se referencian (por eso la confirmación al quitar). Las imágenes se suben directo a Storage con URL firmada.

---

## 6. Wireframes

Notación: `▓` imagen; `≈` texto; `[ … ]` botón/control; `( )` placeholder o campo; `● ○` indicador activo/inactivo; `‹ ›` flechas; `☰` menú; `×` cerrar; `▸` desplegable. Los esquemas muestran jerarquía y proporción, no pixel-perfect.

### 6.1 Home — desktop (≥ 1024 px)

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ [LOGO 48]  Inicio  Catálogo  Personalizadas  Nosotros  Contacto   [WhatsApp] [Carrito 2] │ Header 72 sticky
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                      │
│  Un poquito de dulzura                          ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐    │
│  para cada momento                             ╎  ┌───────────────────────────┐  ╎    │
│  (Fraunces 64, Chocolate)                       ╎  │                           │  ╎    │
│  Tortas caseras, frutales y                     ╎  │       FOTO HERO 4:5       │  ╎    │
│  personalizadas para tus celebraciones.         ╎  │      (fade 600–700 ms)    │  ╎    │
│  (DM Sans 20, Tinta)                            ╎  │                           │  ╎    │
│                                                 ╎  └───────────────────────────┘  ╎    │
│  [ Hacé tu pedido ]  Descubrí nuestras tortas   └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘    │
│                                                  ● ○ ○ ○      ‹  ›  ⏸                │
│                                                                                      │
│  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  │
│  Catálogo                                                                            │
│  Elegí tus favoritos y armá tu pedido…                                              │
│  [Todas] [Tortas clásicas] [Tortas frutales] [Pan dulces] [Otros]                    │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                │
│  │[Disponible]  │ │[A pedido]    │ │[Disponible]  │ │[No disponible]│               │
│  │   FOTO 4:5   │ │   FOTO 4:5   │ │   FOTO 4:5   │ │   FOTO 4:5   │                │
│  ├──────────────┤ ├──────────────┤ ├──────────────┤ ├──────────────┤                │
│  │Categoría     │ │Categoría     │ │Categoría     │ │Categoría     │                │
│  │Nombre torta  │ │Nombre torta  │ │Nombre torta  │ │Nombre torta  │                │
│  │Descripción…  │ │Descripción…  │ │Descripción…  │ │Descripción…  │                │
│  │$ 00.000,00   │ │Precio a      │ │$ 00.000,00   │ │Precio a      │                │
│  │              │ │consultar     │ │              │ │consultar     │                │
│  │[Agregar al   │ │[Agregar al   │ │[Agregar al   │ │[No disponible]│               │
│  │ carrito]     │ │ carrito]     │ │ carrito]     │ │ (deshab.)    │                │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ ░░░░░░░░░░░░░░░░░░░░░░░░ ROSA PASTEL (banda completa) ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│  Tortas personalizadas                          ┌─ Ficha (Blanco, pespunte) ─────┐   │
│  Para cumpleaños, celebraciones y eventos.      │ Qué se personaliza             │   │
│  Elegí sabores y tamaños y armamos tu torta     │ Sabores y tamaños              │   │
│  a medida. Pedidos con al menos 1 semana         │ Anticipación mínima: 1 semana  │   │
│  de anticipación.                                │ Cómo seguir: WhatsApp          │   │
│  [ Pedir mi torta personalizada ]                │ [Escribinos por WhatsApp]      │   │
│                                                  └────────────────────────────────┘   │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  Nosotros                                                                            │
│  ┌────────────────┐   Dulce Capricho es un emprendimiento de tortas caseras y         │
│  │  LOGO 200–240  │   pastelería.                                                    │
│  │  (sobre Crema) │   [nosotros.title / nosotros.body — PENDIENTE, con chip]         │
│  └────────────────┘   “Pendiente de confirmar”                                       │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  CONTACTO (fondo Blanco)                                                             │
│  [contacto.texto — PENDIENTE]                                                        │
│  ┌─ WhatsApp ─────────┐ ┌─ Instagram ────────┐ ┌─ Envíos y retiro ──────┐             │
│  │ (icono) WhatsApp   │ │ (icono) Instagram  │ │ (icono) Envíos         │             │
│  │ +54 9 11 3695-1534 │ │ @tortas.dulce...   │ │ Lomas de Zamora        │             │
│  │ [Escribinos]       │ │ [Ver perfil]       │ │ Retiro: disponible     │             │
│  └────────────────────┘ └────────────────────┘ └────────────────────────┘             │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ ██████████████████████████████ FOOTER CHOCOLATE ████████████████████████████████████ │
│  [LOGO 72]            Navegación        Contacto              Redes                  │
│  Dulce Capricho       Inicio            WhatsApp              Instagram               │
│  [footer.texto]       Catálogo          +54 9 11 3695-1534    @tortas.dulcecapricho  │
│  (PENDIENTE)          Personalizadas    Envíos: Lomas de…                            │
│                       Nosotros          Retiro disponible                             │
│                       Contacto                                                        │
│  ──────────────────────────────────────────────────────────────────────────────────  │
│  © 2026 Dulce Capricho · Los pedidos se confirman por WhatsApp.                      │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Home — mobile (base, < 480 px)

```text
┌────────────────────────────────────┐
│ [LOGO 44]              [Carrito] [☰]│  Header 64 sticky
├────────────────────────────────────┤
│ Un poquito de dulzura              │
│ para cada momento                  │  Fraunces 40
│ Tortas caseras, frutales y         │
│ personalizadas para tus            │
│ celebraciones.                     │
│                                    │
│ [ Hacé tu pedido ]                 │  48 px
│ Descubrí nuestras tortas           │  link subrayado
│ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐    │
│ ╎  ┌─────────────────────────┐ ╎    │
│ ╎  │      FOTO HERO 4:5      │ ╎    │
│ ╎  │      (335 × 419)        │ ╎    │
│ ╎  └─────────────────────────┘ ╎    │
│ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘    │
│ ● ○ ○ ○          ‹  ›  ⏸          │
├────────────────────────────────────┤
│ Catálogo                           │
│ Elegí tus favoritos…               │
│ [Todas] [Tortas clásicas]          │  wrap
│ [Tortas frutales] [Pan dulces]     │
│ ┌────────────────────────────────┐ │
│ │┌────────┐ [Disponible]         │ │
│ ││ FOTO   │ Categoría            │ │  1 col: card horizontal
│ ││ 4:5    │ Nombre de la torta   │ │  foto ~36 %
│ ││ (36%)  │ Descripción en 2 ln… │ │
│ ││        │ $ 00.000,00          │ │
│ ││        │ [Agregar al carrito] │ │
│ │└────────┘                    │ │
│ └────────────────────────────────┘ │
│ ────────────────────────────────── │
│ ┌────────────────────────────────┐ │  siguiente card
│ │ …                              │ │
│ └────────────────────────────────┘ │
├────────────────────────────────────┤
│ ░░░░░░░░ ROSA PASTEL ░░░░░░░░░░░░░ │
│ Tortas personalizadas              │
│ Para cumpleaños, celebraciones…    │
│ Elegí sabores y tamaños…           │
│ ┌ Ficha (Blanco) ───────────────┐  │
│ │ Qué se personaliza            │  │
│ │ Sabores y tamaños             │  │
│ │ Anticipación mínima: 1 semana │  │
│ └───────────────────────────────┘  │
│ [ Pedir mi torta personalizada ]   │
│ Nota de disponibilidad por WhatsApp│
├────────────────────────────────────┤
│ Nosotros                           │
│ [LOGO 112–128]                     │
│ Dulce Capricho es un emprendimiento│
│ de tortas caseras y pastelería.    │
│ [chip Pendiente de confirmar]      │
│ [texto placeholder / site_content] │
├────────────────────────────────────┤
│ Contacto (fondo Blanco)            │
│ [texto PENDIENTE]                  │
│ ┌ WhatsApp ─────────────────────┐  │
│ │ +54 9 11 3695-1534            │  │
│ │ [Escribinos]                  │  │
│ └───────────────────────────────┘  │
│ ┌ Instagram ────────────────────┐  │
│ │ @tortas.dulcecapricho         │  │
│ └───────────────────────────────┘  │
│ ┌ Envíos y retiro ──────────────┐  │
│ │ Lomas de Zamora · Retiro sí   │  │
│ └───────────────────────────────┘  │
├────────────────────────────────────┤
│ █████████ FOOTER CHOCOLATE ███████ │
│ [LOGO 64 en tile Crema]            │
│ Dulce Capricho                     │
│ [footer.texto PENDIENTE]           │
│ Navegación                         │
│ Inicio · Catálogo · Personalizadas │
│ Nosotros · Contacto                │
│ WhatsApp · Instagram               │
│ © 2026 Dulce Capricho              │
└────────────────────────────────────┘
```

### 6.3 Header — mobile con menú abierto

```text
┌────────────────────────────────────┐
│ [LOGO 44]              [Carrito] [×]│
├────────────────────────────────────┤
│ Inicio                             │  48 px
│ Catálogo                           │
│ Personalizadas                     │
│ Nosotros                           │
│ Contacto                           │
│ ────────────────────────────────── │
│ [ Escribinos por WhatsApp ]        │  primario
│ @tortas.dulcecapricho              │  link
│                                    │
│ (overlay Chocolate 45 %, foco      │
│  atrapado, Esc cierra, retorno al  │
│  botón ☰)                          │
└────────────────────────────────────┘
```

### 6.4 Catálogo — card y estados

Desktop (card vertical):

```text
┌──────────────────┐
│[Disponible]      │  badge sólido arriba izquierda
│                  │
│     FOTO 4:5     │  radio 16, object-cover
│                  │
├──────────────────┤
│ Tortas clásicas  │  caption Chocolate
│ Torta de ejemplo │  Fraunces h4
│ Descripción de   │  DM Sans body-sm, 2 líneas
│ hasta dos líneas…│
│ ▸ Ver tamaños e   │  solo si hay datos opcionales
│   ingredientes   │
│                  │
│ $ 00.000,00      │  o “Precio a consultar”
│ [Agregar al      │  secundario, ancho completo
│  carrito]        │
└──────────────────┘
```

Tablet (`sm`–`md`, 2 columnas):

```text
[Filtros: Todas | Cat A | Cat B | Cat C]
┌────────────────────┐  ┌────────────────────┐
│  FOTO 4:5          │  │  FOTO 4:5          │
│  Nombre / desc / $ │  │  Nombre / desc / $ │
│  [Agregar al       │  │  [Agregar al       │
│   carrito]         │  │   carrito]         │
└────────────────────┘  └────────────────────┘
2 columnas en sm–md → 3 en lg → 4 en xl
```

Mobile `base`: ver home (card horizontal, 1 columna). Estados especiales:

```text
Sin foto:                     No disponible:
┌──────────────────┐          ┌──────────────────┐
│[Disponible]      │          │[No disponible]   │
│ ┌──────────────┐ │          │     FOTO 4:5     │
│ │  (icono)     │ │          │                  │
│ │ Foto pendiente│ │          │ Nombre           │
│ └──────────────┘ │          │ [No disponible]  │
│ Nombre / desc…   │          │ (deshabilitado)  │
└──────────────────┘          └──────────────────┘
```

### 6.5 Personalizadas — desktop

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ ░░ ROSA PASTEL ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│                                                                              │
│  Tortas personalizadas                    ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │
│  Para cumpleaños, celebraciones y eventos. ╎  ┌───────────────────────────┐ ╎  │
│                                            ╎  │ Qué se puede personalizar │ ╎  │
│  Elegí sabores y tamaños y armamos tu      ╎  │ Sabores y tamaños         │ ╎  │
│  torta a medida. Hacé tu pedido con al     ╎  ├───────────────────────────┤ ╎  │
│  menos 1 semana de anticipación.           ╎  │ Anticipación mínima       │ ╎  │
│                                            ╎  │ 1 semana                  │ ╎  │
│  [ Pedir mi torta personalizada ]          ╎  ├───────────────────────────┤ ╎  │
│                                            ╎  │ Cómo seguir               │ ╎  │
│  La disponibilidad de cada fecha se        ╎  │ Escribinos por WhatsApp   │ ╎  │
│  confirma por WhatsApp.                    ╎  │ [Escribinos por WhatsApp] │ ╎  │
│                                            ╎  └───────────────────────────┘ ╎  │
│                                            └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

Mobile: una columna, H2 → lead → párrafo → ficha → CTA → nota. Sin imagen (no hay foto real confirmada).

### 6.6 Nosotros — desktop y mobile

```text
Desktop:                                      Mobile:
┌──────────────────────────────────────┐      ┌──────────────────────────┐
│ Nosotros                             │      │ Nosotros                 │
│ ┌────────────┐  Dulce Capricho es un  │      │ [LOGO 112–128]           │
│ │ LOGO 200   │  emprendimiento de    │      │ Dulce Capricho es un     │
│ │ (Crema)    │  tortas caseras y      │      │ emprendimiento de tortas │
│ │            │  pastelería.           │      │ caseras y pastelería.    │
│ └────────────┘                        │      │ [Pendiente de confirmar] │
│                 [nosotros.title]       │      │ [nosotros.title/body]    │
│                 [nosotros.body]        │      │                          │
│                 (PENDIENTE hasta 9.3)  │      └──────────────────────────┘
└──────────────────────────────────────┘
```

### 6.7 Contacto — desktop

```text
Contacto
[contacto.texto — PENDIENTE, con chip si no se cargó]
┌──────────────────────────┐ ┌──────────────────────────┐ ┌──────────────────────────┐
│ (icono) WhatsApp         │ │ (icono) Instagram        │ │ (icono) Envíos y retiro  │
│ +54 9 11 3695-1534       │ │ @tortas.dulcecapricho    │ │ Envíos en Lomas de Zamora│
│ [Escribinos]             │ │ [Ver perfil]             │ │ También podés retirar    │
└──────────────────────────┘ └──────────────────────────┘ └──────────────────────────┘
```

Mobile: bloques apilados, cada uno con target de 44 px y botón de ancho completo.

### 6.8 Footer — desktop y mobile

```text
Desktop:
┌──────────────────────────────────────────────────────────────────────────────┐
│ ██ CHOCOLATE ███████████████████████████████████████████████████████████████ │
│ [LOGO 72 en tile Crema]   Navegación        Contacto           Redes          │
│ Dulce Capricho            Inicio            WhatsApp           Instagram      │
│ [footer.texto PENDIENTE]  Catálogo          +54 9 11 3695-1534 @tortas...     │
│                           Personalizadas    Envíos: Lomas de…                 │
│                           Nosotros          Retiro disponible                 │
│                           Contacto                                            │
│ ────────────────────────────────────────────────────────────────────────────  │
│ © 2026 Dulce Capricho · Los pedidos se confirman por WhatsApp.                │
└──────────────────────────────────────────────────────────────────────────────┘

Mobile: logo 64 + nombre + texto; luego navegación y contacto en dos columnas
(o una si el ancho es < 360 px); fila inferior apilada.
```

### 6.9 Páginas internas (rutas de `ARQUITECTURA.md` §4)

```text
/catalogo                                 /personalizadas
┌───────────────────────────────┐        ┌───────────────────────────────┐
│ Header                        │        │ Header                        │
│ Catálogo (H1)                 │        │ Tortas personalizadas (H1)    │
│ [bajada]                      │        │ [Misma sección Personalizadas │
│ [Filtros]                     │        │  con H1, ficha y CTA]         │
│ [Grilla completa]             │        │                               │
│ Header + Footer               │        │ Header + Footer               │
└───────────────────────────────┘        └───────────────────────────────┘

/nosotros                                 /contacto
┌───────────────────────────────┐        ┌───────────────────────────────┐
│ Header                        │        │ Header                        │
│ Nosotros (H1)                 │        │ Contacto (H1)                 │
│ [Misma sección Nosotros]      │        │ [Misma sección Contacto]      │
│ Header + Footer               │        │ Header + Footer               │
└───────────────────────────────┘        └───────────────────────────────┘

En las cuatro páginas, mobile = una columna, mismo orden que la home.
/catalogo en base usa 1 columna horizontal; sm–md 2 columnas; lg 3; xl 4.
```

### 6.10 `/carrito` — desktop (con productos)

```text
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ Header (sticky)                                                                      │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ Tu carrito (H1)                                                                      │
│                                                                                      │
│ ┌───────────────────────────────────────────────────┐  ┌─ Resumen (sticky) ─────────┐ │
│ │ Tus productos (3)                                 │  │ 3 productos                 │ │
│ │ ┌────┐ Torta de ejemplo           $ 00.000,00     │  │ Total de productos          │ │
│ │ │foto│ $ 00.000,00 c/u    [− 1 +]   [Quitar]      │  │ $ 00.000,00                 │ │
│ │ └────┘                                            │  │ (o “A confirmar”)           │ │
│ │ ─────────────────────────────────────────────────  │  │ Envío: a coordinar por      │ │
│ │ ┌────┐ Otra torta               Precio a consultar│  │ WhatsApp                    │ │
│ │ │foto│ Precio a consultar  [− 2 +]   [Quitar]    │  │                             │ │
│ │ └────┘                                            │  │ [icono] Abrir WhatsApp no   │ │
│ │ ─────────────────────────────────────────────────  │  │ confirma tu pedido.         │ │
│ │ [ Vaciar carrito ]                                │  │ El pedido queda pendiente   │ │
│ └───────────────────────────────────────────────────┘  │ hasta que lo confirmemos.   │ │
│                                                        └─────────────────────────────┘ │
│ ┌───────────────────────────────────────────────────┐                                │
│ │ Tus datos (H2)                                    │                                │
│ │ ┌ Nombre y apellido ─────────┐ ┌ Teléfono ──────┐ │                                │
│ │ │ [______________________]  │ │ [_____________]│ │                                │
│ │ └───────────────────────────┘ └────────────────┘ │                                │
│ │ ┌ Email (opcional) ─────────┐ ┌ Fecha deseada ─┐ │                                │
│ │ │ [______________________]  │ │ [dd/mm/aaaa]   │ │                                │
│ │ └───────────────────────────┘ └────────────────┘ │                                │
│ │ ¿Cómo lo querés recibir? (opcional)               │                                │
│ │ ( ) Envío en Lomas de Zamora   ( ) Retiro         │                                │
│ │ ┌ Observaciones (0/1000) ───────────────────────┐ │                                │
│ │ │ [___________________________________________] │ │                                │
│ │ └───────────────────────────────────────────────┘ │                                │
│ │ Aviso de privacidad breve (qué datos y para qué)  │                                │
│ │ ┌ [icono] Abrir WhatsApp no confirma tu pedido ─┐ │                                │
│ │ └───────────────────────────────────────────────┘ │                                │
│ │ [ Enviar pedido por WhatsApp ]                    │                                │
│ └───────────────────────────────────────────────────┘                                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ Footer                                                                               │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### 6.11 `/carrito` — mobile y estados

```text
Mobile (con productos)                     Vacío
┌────────────────────────────────┐         ┌────────────────────────────┐
│ Header                         │         │ Header                     │
│ Tu carrito                     │         │                            │
│ ┌────────────────────────────┐ │         │   (icono canasta en        │
│ │┌──┐ Nombre                 │ │         │    círculo Rosa pastel)    │
│ ││f │ $ 00.000,00 / c/u      │ │         │   Tu carrito está vacío    │
│ │└──┘ [− 1 +]      [Quitar]   │ │         │   Cuando agregues productos│
│ └────────────────────────────┘ │         │   del catálogo, los vas a  │
│ [ Vaciar carrito ]             │         │   ver acá.                 │
│ ┌ Resumen ──────────────────┐  │         │   [ Ver catálogo ]         │
│ │ Total de productos        │  │         │                            │
│ │ $ 00.000,00 / A confirmar │  │         │ Header + Footer            │
│ │ Envío: a coordinar        │  │         └────────────────────────────┘
│ │ Abrir WhatsApp no confirma│  │
│ └───────────────────────────┘  │         Éxito (post-envío)
│ Tus datos (H2)                 │         ┌────────────────────────────┐
│ [Nombre y apellido]            │         │ Header                     │
│ [Teléfono]                     │         │ Tu pedido quedó pendiente  │
│ [Email (opcional)]             │         │ Referencia: [referencia]   │
│ [Fecha deseada]                │         │ Se confirma cuando te      │
│ ¿Envío o retiro? (opcional)    │         │ respondamos por WhatsApp.  │
│ ( ) Envío   ( ) Retiro         │         │ [Abrir WhatsApp con mi     │
│ [Observaciones 0/1000]         │         │  pedido]                   │
│ [aviso privacidad]             │         │ [Volver al catálogo]       │
│ [Abrir WhatsApp no confirma]   │         │ Abrir WhatsApp no confirma │
│ [Enviar pedido por WhatsApp]   │         │ el pedido.                 │
│ Footer                         │         │ Footer                     │
└────────────────────────────────┘         └────────────────────────────┘
```

### 6.12 404 y error de página

```text
404                                         Error de página
┌────────────────────────────────┐         ┌────────────────────────────────┐
│ Header                         │         │ Header                         │
│            [LOGO 96]           │         │  No pudimos cargar esta página │
│   No encontramos esta página   │         │  Probá de nuevo en unos        │
│   Puede que el enlace esté mal │         │  segundos. Si sigue igual,     │
│   o que la página ya no exista.│         │  escribinos por WhatsApp.      │
│   [ Ir al inicio ] [Ver catálogo]│       │  [ Reintentar ]                │
│ Footer                         │         │  [ Escribinos por WhatsApp ]   │
└────────────────────────────────┘         │ Footer                         │
                                           └────────────────────────────────┘
```

### 6.13 Admin — login, shell y dashboard

```text
LOGIN (desktop y mobile, misma estructura)        SHELL DESKTOP
┌──────────────────────────────┐                   ┌────────────┬──────────────────────────────┐
│          [LOGO 72]           │                   │ [LOGO]     │ Inicio                       │
│   Panel de Dulce Capricho    │                   │ Dulce      │ ┌ Pedidos pendientes (2) ───┐ │
│   Ingresá con tu email y     │                   │ Capricho   │ │ [ref] Cliente · fecha ·   │ │
│   contraseña.                │                   │            │ │ $ total · [Abrir]         │ │
│   Email                      │                   │ ▸ Inicio   │ └───────────────────────────┘ │
│   [______________________]   │                   │   Pedidos 2│ ┌ Accesos rápidos ──────────┐ │
│   Contraseña                 │                   │   Productos│ │ [Cargar producto] [Ver    │ │
│   [_______________] [Mostrar]│                   │   Categorías│ │ pedidos] [Textos] [Catálogo]│
│   [ Ingresar ]               │                   │   Contenido│ └───────────────────────────┘ │
│   (error inline si falla)    │                   │ ────────── │                              │
│   Nota de acceso restablecido│                   │ Ver sitio  │                              │
│   (caption, si aplica)       │                   │ Cerrar sesión                              │
└──────────────────────────────┘                   └────────────┴──────────────────────────────┘
                                                   Sidebar 240 px · contenido 1200 px máx.

DASHBOARD MOBILE (drawer cerrado / abierto)
┌──────────────────────────────┐        ┌──────────────────────────────┐
│ [☰] Inicio        Ver sitio  │        │ [×] Menú                     │
│ Pedidos pendientes (2)       │        │ ▸ Inicio / Pedidos 2         │
│ ┌──────────────────────────┐ │        │   Productos / Categorías     │
│ │ [ref] · Cliente          │ │        │   Contenido del sitio        │
│ │ Fecha · $ total          │ │        │ ──────────────────────────── │
│ │ [Abrir]                  │ │        │ Ver sitio · Cerrar sesión    │
│ └──────────────────────────┘ │        └──────────────────────────────┘
│ Accesos rápidos (2×2)        │
└──────────────────────────────┘
```

### 6.14 Admin — categorías y productos

```text
CATEGORÍAS (desktop)                              PRODUCTOS (desktop)
┌────────────┬──────────────────────────────┐    ┌────────────┬────────────────────────────────────────────┐
│ ▸ Inicio   │ Categorías      [Nueva cat.] │    │ ▸ Inicio   │ Productos               [Nuevo producto]    │
│   Pedidos  │ ┌──────────────────────────┐ │    │   Pedidos  │ Categoría: [Todas ▾]  [ ] Mostrar ocultos  │
│   Productos│ │ Nombre  Orden  Visible   │ │    │   Productos│ ┌────────────────────────────────────────┐ │
│   Categorías│ │ Tortas  1      [Mostrar] │ │    │   Categorías│ │[img] Nombre      Cat.  Precio  Disp.  │ │
│   Contenido│ │ ...     ...    ...       │ │    │   Contenido│ │      [Editar] [Ocultar]                │ │
│            │ └──────────────────────────┘ │    │            │ └────────────────────────────────────────┘ │
└────────────┴──────────────────────────────┘    └────────────┴────────────────────────────────────────────┘

MOBILE (ambas listas, tarjetas apiladas)
┌──────────────────────────────┐
│ [☰] Productos    Ver sitio   │
│ [Nuevo producto]             │
│ [Categoría ▾] [Mostrar ocultos]│
│ ┌──────────────────────────┐ │
│ │ [img] Nombre             │ │
│ │ Categoría · $ / A consultar│
│ │ [Disponible] [Oculto]    │ │
│ │ [Editar]     [Ocultar]   │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### 6.15 Admin — formulario de producto y `UploaderImagen`

```text
DESKTOP (8/4)                                      MOBILE
┌────────────┬──────────────────────────────────┐  ┌──────────────────────────────┐
│ ▸ Inicio   │ ← Volver a productos             │  │ [☰] Nuevo producto          │
│   Pedidos  │ Nuevo producto                   │  │ ← Volver a productos         │
│   Productos│ ┌ Datos (8) ──────┐ ┌ Foto (4) ─┐ │  │ ┌ Foto ────────────────────┐ │
│   Categorías│ │ Nombre          │ │┌────────┐│ │  │ │ ┌──────────────────────┐ │ │
│   Contenido│ │ [____________]  │ ││ PREVIEW││ │  │ │ │  PREVIEW 4:5         │ │ │
│            │ │ Categoría       │ ││  4:5   ││ │  │ │ │                      │ │ │
│            │ │ [Elegir ▾]      │ ││        ││ │  │ │ └──────────────────────┘ │ │
│            │ │ Descripción     │ │└────────┘│ │  │ │ [Subir foto] [Quitar]    │ │
│            │ │ [___________]   │ │[Subir]   │ │  │ └──────────────────────────┘ │
│            │ │ Precio [_____]  │ │[Quitar]  │ │  │ ┌ Datos del producto ──────┐ │
│            │ │ [ ] A consultar │ │Ayuda 2,5 MB│ │  │ │ Nombre / Categoría /     │ │
│            │ │ Disponibilidad  │ └──────────┘ │  │ │ Descripción / Precio /   │ │
│            │ │ ( ) Disp. ( ) A pedido ( ) No   │  │ │ [ ] A consultar / Disp.  │ │
│            │ │ ▸ Detalles opcionales           │  │ │ ▸ Detalles opcionales    │ │
│            │ │ ▸ Opciones avanzadas            │  │ │ ▸ Opciones avanzadas     │ │
│            │ └─────────────────────────────────┘  │ └──────────────────────────┘ │
│            │ [ Guardar producto ] [ Cancelar ]     │ [ Guardar producto ]         │
└────────────┴──────────────────────────────────┘  └──────────────────────────────┘

UPLOADERIMAGEN — estados
┌ Vacío ─────────────────┐  ┌ Subiendo ──────────────┐  ┌ Error ─────────────────┐
│ ┌────────────────────┐ │  │ ┌────────────────────┐ │  │ ┌────────────────────┐ │
│ │  (icono imagen)    │ │  │ │  PREVIEW LOCAL     │ │  │ │  (icono alerta)    │ │
│ │ Arrastrá una foto  │ │  │ │  [██████░░░] 65 % │ │  │ │ No pudimos subir   │ │
│ │ o tocá [Subir foto]│ │  │ └────────────────────┘ │  │ │ la foto. Probá de  │ │
│ └────────────────────┘ │  │ Subiendo…              │  │ │ nuevo.             │ │
│ JPG, PNG o WebP, 2,5 MB│  │                        │  │ │ [Reintentar]       │ │
└────────────────────────┘  └────────────────────────┘  └────────────────────────┘
```

### 6.16 Admin — pedidos

```text
LISTADO DESKTOP                                    DETALLE DESKTOP
┌────────────┬──────────────────────────────────┐  ┌────────────┬──────────────────────────────────┐
│ ▸ Inicio   │ Pedidos                          │  │ ▸ Inicio   │ ← Volver a pedidos               │
│   Pedidos  │ [Todas][Pendientes][Confirmados] │  │   Pedidos  │ Pedido [ref]       [Pendiente]   │
│   Productos│ [En preparación][Entregados][Cancelados]│ │   Productos│ Creado el …                      │
│   Categorías│ Desde [dd/mm/aa] Hasta [dd/mm/aa]│  │   Categorías│ ┌ Cliente y entrega (7) ┐ ┌ Estado (5) ┐│
│   Contenido│ [Limpiar filtros]                │  │   Contenido│ │ Nombre / Teléfono     │ │ [Confirmar ││
│            │ ┌──────────────────────────────┐ │  │            │ │ [Escribir por WhatsApp]│ │  pedido]   ││
│            │ │ Ref  Cliente  Fecha  Total   │ │  │            │ │ Email / Fecha deseada │ │ [Cancelar  ││
│            │ │      Estado   [Ver]          │ │  │            │ │ Envío o retiro        │ │  pedido]   ││
│            │ └──────────────────────────────┘ │  │            │ │ Observaciones         │ └────────────┘│
│            │ [ Cargar más pedidos ]           │  │            │ └───────────────────────┘ ┌ Notas (5) ──┐│
└────────────┴──────────────────────────────────┘  │            │ ┌ Productos (snapshot) ─┐ │ [________]  ││
                                                   │            │ │ 2 × Torta … $ …       │ │ [Guardar]   ││
                                                   │            │ │ Total: $ / A confirmar│ └─────────────┘│
                                                   │            │ └───────────────────────┘                │
                                                   └────────────┴──────────────────────────────────────────┘

MOBILE: listado con tarjetas (ref + badge, cliente, fecha, total, [Ver detalle]);
detalle apilado: encabezado → Cliente → Productos → Estado/acciones → Notas.
```

### 6.17 Admin — editor de contenido del sitio

```text
DESKTOP
┌────────────┬──────────────────────────────────────────────────────────────────┐
│ ▸ Inicio   │ Contenido del sitio                                              │
│   Pedidos  │ [Hero] [Nosotros] [Contacto] [Footer]                            │
│   Productos│ ┌ Hero ────────────────────────────────────────────────────────┐ │
│   Categorías│ │ Título del Hero  [_____________________________________] 0/160│ │
│   Contenido│ │ Fotos del carrusel (3 de 10)                                │ │
│            │ │ ┌────┐ ┌─────────────────────────┐ [Subir][Bajar][Quitar]  │ │
│            │ │ │foto│ │ Alt: [________________] │ [Cambiar foto]           │ │
│            │ │ └────┘ └─────────────────────────┘                          │ │
│            │ │ ┌────┐ …                                                    │ │
│            │ │ [ Agregar foto ]  (deshabilitado si llega a 10)              │ │
│            │ │ [ Guardar cambios ]                                          │ │
│            │ └──────────────────────────────────────────────────────────────┘ │
└────────────┴──────────────────────────────────────────────────────────────────┘

MOBILE
┌──────────────────────────────┐
│ [☰] Contenido del sitio      │
│ [Hero][Nosotros][Contacto]…  │  ← scroll horizontal accesible
│ Título del Hero              │
│ [_________________________]  │
│ Fotos del carrusel (3 de 10) │
│ ┌──────────────────────────┐ │
│ │ [foto] Alt: [__________] │ │
│ │ [Subir][Bajar][Quitar]   │ │
│ │ [Cambiar foto]           │ │
│ └──────────────────────────┘ │
│ [ Agregar foto ]             │
│ [ Guardar cambios ]          │
└──────────────────────────────┘

PESTAÑAS: Hero (título + slides) · Nosotros (título, texto) · Contacto
(WhatsApp, Instagram, zona de envío, texto) · Footer (texto).
```

---

## 7. Interacciones y movimiento

### 7.1 Principios

- El movimiento explica un cambio (entrada de elementos, apertura de menú, transición de foto) o confirma una acción (feedback de botón, toast). Si no hace ninguna de las dos, no se anima.
- Nada se mueve mientras el usuario lee o completa un formulario. Sin animaciones en loop, sin parallax, sin autoplay de video.
- Todo lo que se mueve se puede desactivar: con `prefers-reduced-motion: reduce` se eliminan desplazamientos/escalas y el autoplay del Hero; los fades se reemplazan por cambio instantáneo o crossfade de 150 ms como máximo.
- Las transiciones usan `transform` y `opacity` (nunca `width`, `top`, `height` animados). Curvas: `ease-out` para entradas, `ease-in-out` para cambios de estado; duración 150–250 ms para controles, 600–700 ms para el fade del Hero.

### 7.2 Inventario de interacciones

| Elemento | Disparador | Comportamiento | Duración / curva | Reduced motion |
|---|---|---|---|---|
| Botón primario/secundario | hover, active, focus-visible | Cambia de tono (Chocolate → Tinta; Rosa pastel → Rosa frutilla con texto Tinta oscurecido a Chocolate) y se eleva 0 px; sin `scale` | 150 ms ease-out | Igual (el cambio de color no molesta; sin transición) |
| Links de texto | hover, focus-visible | Subrayado siempre presente en texto corrido; en nav, subrayado aparece y el color pasa a Tinta | 150 ms | Igual, sin transición |
| Header sticky | scroll > 8 px | Pasa de fondo Crema sin borde a Crema con borde inferior `Chocolate 12 %`; no cambia de altura | 200 ms ease-out | Cambio inmediato |
| Menú mobile | tap en ☰ | Drawer desde la derecha (o panel completo desde abajo si < 360 px), overlay Chocolate 45 %; foco al primer ítem, `Esc` cierra, foco vuelve a ☰ | 250 ms ease-out | Aparece/desaparece sin desplazamiento |
| Hero carrusel | temporizador 6 s | Fade cruzado de 600–700 ms entre fotos; los indicadores cambian; pausa en hover, focus dentro, `pointerdown`, pestaña oculta y fuera del viewport; botón ⏸ detiene el autoplay | 600–700 ms ease-in-out | Sin autoplay; solo cambio manual con fade ≤ 150 ms o instantáneo |
| Hero — controles | click/tap en ‹ ›, indicador, teclado ← → | Cambia de slide y reinicia el temporizador si el autoplay está activo; el botón pausado muestra ▶ y `aria-label` “Reanudar reproducción” | Igual que fade | Igual, manual |
| Filtros de categoría | click/tap/teclado | Chip activo queda Chocolate con texto Crema; la grilla se actualiza (server o client) manteniendo el foco en el chip; sin animación de reordenamiento | 150 ms | Igual |
| Card de producto | hover (solo `hover: hover`) | La foto aumenta 2 % dentro de su marco (`overflow: hidden`), sin mover la card | 250 ms ease-out | Sin escala |
| Cambiar cantidad en carrito | + / − | Actualiza cantidad y subtotal en el lugar; el botón queda deshabilitado en 1 (para −) o al máximo; región `aria-live` anuncia “Cantidad: 2. Subtotal actualizado.” | 150 ms | Igual |
| Agregar al carrito | click | Botón muestra “Agregado ✓” 1,5 s y vuelve a “Agregar al carrito”; badge del header se actualiza; toast “Agregado al carrito.” (no bloquea) | 150–200 ms | Sin cambio de escala; texto y badge igual |
| Quitar / vaciar carrito | click | Quitar ítem: actualización inmediata + toast con “Deshacer” durante 5 s (si se hace, restaura ítems). Vaciar: diálogo de confirmación | 200 ms | Igual |
| Acordeón “Ver tamaños e ingredientes” | click/Enter/Espacio | Abre/cierra con `hidden`; icono rota 90°; `aria-expanded` | 200 ms ease-out | Sin rotación; apertura instantánea |
| Menú mobile admin / selects | click | Igual que menú mobile público | 200–250 ms | Instantáneo |
| Inputs | focus | Borde Chocolate 65 % → Chocolate + halo `Chocolate 12 %` de 3 px; label no se mueve ni flota; error cambia borde a Error y aparece texto debajo | 150 ms | Igual |
| Envío de formulario | submit | Botón pasa a “Enviando pedido…” con spinner y `aria-busy="true"`; controles deshabilitados; si hay error, scroll al primer campo con error y foco en él | 150 ms | Spinner reemplazado por texto “Enviando…” sin rotación |
| Panel de éxito del pedido | al confirmarse el registro | Aparece en lugar del formulario (no modal), scroll al top del panel, foco en el H2 | 250 ms fade-in | Aparece sin animación |
| Toasts admin | guardar, cambiar estado | Entran desde abajo a la derecha (desktop) o arriba (mobile), se cierran solos a los 5 s o con botón ×; `role="status"` | 200 ms | Sin desplazamiento |
| Badge de estado del pedido | cambio | El badge cambia de color/icono; sin pulso ni parpadeo; contador de pendientes se actualiza | 150 ms | Igual |
| Skeleton de carga | carga de catálogo/pedidos | Placeholder estático en Crema/Blanco; sin shimmer animado | — | — |
| `prefers-reduced-motion` | preferencia del SO | Autoplay off; sin transforms; transiciones de color instantáneas; fades ≤ 150 ms | — | — |

### 7.3 Reglas del carrusel del Hero (detalle)

- Intervalo de autoplay: **6 s** (moderado). Se inicia 6 s después de la carga del primer slide, no antes.
- Pausas: `mouseenter`/`mouseover` y `focusin` pausan; `mouseleave`/`focusout` reanudan solo si el usuario no lo pausó manualmente y la pestaña está visible. `pointerdown` sobre la zona del carrusel pausa y **no** reanuda automáticamente (para que un tap no dispare un cambio inmediato); el usuario puede reanudar con ▶.
- `document.visibilitychange` oculta → pausa; vuelve a visible → reanuda solo si no hay pausa manual y no hay foco/hover dentro.
- `IntersectionObserver` con `threshold: 0.25`: fuera del viewport se pausa; al volver, se reanuda si corresponde.
- Cambio manual: ‹ ›, indicadores y flechas ← → con foco dentro de la región; reinicia el temporizador si no hay pausa manual. Con teclado, los controles son botones reales, no divs.
- El botón de pausa es explícito y persistente: `aria-label` “Pausar reproducción del carrusel” / “Reanudar reproducción del carrusel”, `aria-pressed`, icono cambia entre ⏸ y ▶. El estado inicial es “reproduciendo” salvo `prefers-reduced-motion: reduce` o preferencia guardada.
- No se desliza con swipe nativo como única vía: en mobile hay botones ‹ › de 44 × 44 px; opcionalmente se puede sumar gesto táctil, pero nunca reemplaza a los botones.
- Cambio de slide: fade cruzado (dos capas superpuestas con `opacity`), sin desplazamiento horizontal. La imagen entrante ya está precargada; la primera se sirve con prioridad alta, las demás con `loading="lazy"` o precarga diferida.
- Indicadores discretos: puntos de 8 px visibles con área táctil de 24 × 24 px (padding), `aria-label` “Ir a la foto N de M”, `aria-current="true"` en el activo. No usan solo color: el activo es más ancho (16 px) y Chocolate; el inactivo es Crema con borde Chocolate.
- El carrusel no tapa ni compite con los CTA: los CTA están en la columna de texto, fuera de la región animada. En mobile, los CTA van antes de la foto (ver wireframe 6.2).
- `prefers-reduced-motion: reduce`: no hay autoplay (estado pausado por defecto, botón ▶ visible por si se quiere activar manualmente); el cambio de slide es un fade de 150 ms o un reemplazo instantáneo.

### 7.4 Estados de carga y feedback

- **Catálogo:** filtros actualizan el listado con un indicador inline “Actualizando catálogo…” (`aria-live="polite"`) y `aria-busy="true"` en la grilla; no se vacía la grilla a un spinner de pantalla completa. En la primera carga, skeletons estáticos con la misma proporción 4:5 para evitar CLS.
- **Agregar al carrito:** feedback inmediato en el botón y en el badge; sin recargar la página. Si `localStorage` no está disponible, se usa estado en memoria y se muestra una nota discreta “Tu carrito no se guarda al cerrar el navegador.” (no bloquear).
- **Envío del pedido:** estado de envío en el botón; nunca se abre WhatsApp antes de que el servidor confirme el registro. Si falla: mensaje inline con la causa (datos incompletos, producto no disponible, error de red) y acción “Reintentar”; los datos del formulario se conservan.
- **Panel admin:** cada acción muestra estado “Guardando…” y deshabilita el control; éxito con toast; error inline/toast sin perder lo cargado; en conflictos de estado, mensaje que explica que el pedido cambió y botón “Recargar”.

---

## 8. Accesibilidad (WCAG 2.2 AA)

### 8.1 Base

- HTML semántico: un solo `<h1>` por página; jerarquía `h1 → h2 → h3` sin saltos; `header`, `nav`, `main`, `section` con `aria-labelledby`, `footer`, `form`, `fieldset`/`legend` para grupos de radios.
- Todos los controles son elementos nativos (`button`, `a`, `input`, `select`, `textarea`); los componentes con rol ARIA (drawer, diálogo, tabs, carrusel) siguen el patrón APG correspondiente. Los botones con solo icono tienen `aria-label` (carrito: “Carrito, 2 productos”; pausa; ‹ › “Foto anterior”/“Foto siguiente”; × “Cerrar menú”).
- Foco visible siempre: `outline: 2px solid Chocolate; outline-offset: 2px` (en fondos Chocolate se invierte a Crema). No se elimina nunca con `outline: none` sin reemplazo. Orden de tabulación lógico, sin trampas; en el menú/drawer el foco queda atrapado y `Esc` cierra devolviendo el foco al disparador.
- `skip link` “Saltar al contenido principal” como primer elemento enfocable visible al recibir foco.
- Contraste verificado (tabla §2.4): texto normal ≥ 4.5:1, texto grande ≥ 3:1, bordes de controles e indicadores ≥ 3:1. No se comunica ningún estado solo con color (badges con icono + texto; error con icono + texto + borde; slide activo con tamaño + color; link con subrayado).
- No hay contenido que parpadee ni se mueva automáticamente sin control: el carrusel se puede pausar, detener y tiene `prefers-reduced-motion`.

### 8.2 Por componente

| Componente | Requisitos |
|---|---|
| Header / menú mobile | `nav` con `aria-label="Principal"`; botón ☰ con `aria-expanded` y `aria-controls`; drawer con rol `dialog`, `aria-modal="true"`, título “Menú”, foco atrapado, `Esc` cierra; al cerrar, foco vuelve a ☰; scroll del body bloqueado mientras está abierto (sin salto de layout). |
| Hero / carrusel | Región `role="region"` con `aria-roledescription="carrusel"` y `aria-label="Fotos de tortas de Dulce Capricho"`; cada slide `role="group"` con `aria-roledescription="diapositiva"` y `aria-label="N de M"`; los slides inactivos con `aria-hidden="true"` y `inert` (no enfocables); botón de pausa con `aria-pressed`; indicadores con `aria-label` y `aria-current`; texto del Hero fuera de la región animada; no hay cambio de contenido que robe foco. |
| Catálogo / filtros | Chips implementados como enlaces (`/catalogo?categoria=…`) con `aria-current="page"` en el activo, o botones con `aria-pressed`; la grilla tiene `aria-live="polite"` y `aria-busy` al actualizarse; resultados anunciados “Mostrando N tortas en [categoría]” o “No hay tortas en esta categoría”. |
| Cards | Título en `h3` (o `h2` según página) con enlace si hay detalle; la imagen tiene `alt` real (nombre + descripción breve) o `alt=""` si es decorativa y el nombre ya está al lado; nunca `alt` genérico tipo “imagen” o “foto de torta”. Sin foto: bloque con `role="img"` y `aria-label="Foto de [nombre] pendiente de carga"`; no se inventa `alt` descriptivo falso. |
| Card no disponible | El botón deshabilitado es un `<button disabled>` con texto “No disponible” y `aria-describedby` que apunta a una nota “Este producto no está disponible por el momento.”; no se usa un `<div>` clickeable. |
| Acordeón de detalles | `<button aria-expanded aria-controls>` + región con `hidden`; no usar solo `details` si se necesita animación, pero `details/summary` es aceptable. |
| Formularios (carrito, login, admin) | Cada campo con `<label for>` visible (no placeholder como label); `autocomplete` adecuado (`name`, `tel`, `email`, `street-address` no aplica); `inputmode` (`tel`, `decimal`, `numeric`); errores junto al campo con `aria-describedby`, `aria-invalid="true"` y resumen al inicio en `role="alert"` al intentar enviar; campos obligatorios marcados en texto (“Obligatorio”) no solo con asterisco; ayudas y contadores asociados con `aria-describedby`. |
| Cantidad en carrito | Grupo `role="group"` con `aria-label="Cantidad de [producto]"`; botones − / + con `aria-label` (“Quitar una unidad de [producto]”, “Agregar una unidad de [producto]”); valor actual en `aria-live="polite"`; deshabilitar − en 1 sin perder foco. |
| Diálogos (confirmar, quitar) | `role="alertdialog"` o `dialog`, `aria-modal="true"`, `aria-labelledby`/`aria-describedby`; foco inicial en “Cancelar” (acción segura); `Esc` cierra; foco atrapado; al cerrar vuelve al disparador. |
| Toasts | `role="status"` (`aria-live="polite"`) para éxito; `role="alert"` para errores; no reciben foco; se pueden cerrar con botón ×; duran lo suficiente (≥ 5 s) y el mensaje clave también queda en la página (no depender solo del toast). |
| Admin — pedidos | Badges con texto + icono; tabla con `<caption>`, `scope="col"`; acciones con `aria-label` que incluye la referencia (“Ver pedido DC-2026-0001”); cambio de estado anunciado en `aria-live`; confirmación de cancelación como alertdialog. |
| Admin — `UploaderImagen` | Input de archivo con label; zona de drag & drop no es la única vía; estados anunciados (`aria-live`); error de archivo con texto; preview con `alt` editable; el botón “Quitar” tiene confirmación. |
| Objetivos táctiles | Mínimo 44 × 44 px en mobile para todos los controles (WCAG 2.2 §2.5.8 exige 24 px; nos exigimos 44). Espaciado ≥ 8 px entre targets. Indicadores del carrusel con área táctil de 24 px como mínimo y separación suficiente. |
| Zoom y reflow | Sin `maximum-scale=1` ni `user-scalable=no`; viewport `width=device-width, initial-scale=1`. Contenido usable a 320 px de ancho y con zoom de texto al 200 % sin scroll horizontal. No se usa texto en imágenes (el logo no es texto informativo). |
| Movimiento | `@media (prefers-reduced-motion: reduce)` desactiva autoplay, transforms y transiciones; ninguna información depende de una animación. |
| Idioma | `<html lang="es-AR">`; fechas y moneda en formato argentino (`dd/mm/aaaa`, `$ 12.000,50`). |

### 8.3 Pruebas mínimas antes de aprobar una sección

- Recorrido completo por teclado: skip link, header, menú, hero (pausa, ‹ ›, indicadores), filtros, cards, carrito, formulario, diálogos, footer.
- Lector de pantalla (VoiceOver/NVDA o equivalente): orden de encabezados, nombres accesibles, anuncios de carrito y errores.
- Zoom 200 % y ancho 320 px sin scroll horizontal ni contenido cortado.
- Contraste con herramienta (no solo a ojo) en todos los pares usados; revisar estados `:hover`, `:focus-visible`, `:disabled`, error.
- `prefers-reduced-motion` activado: verificar que no hay autoplay ni movimiento.
- Auditoría automática (axe/Lighthouse) como complemento, no como única validación.

---

## 9. Rendimiento visual

Objetivo: buena experiencia en celulares de gama media y redes lentas. Prioridad en **LCP**, luego **CLS** e **INP**. No se prometen métricas de laboratorio hasta medir; estas son las reglas de diseño que las hacen posibles.

### 9.1 Imágenes

- **Hero (LCP):** primera foto con `priority`/`fetchpriority="high"`, `loading="eager"`, sin lazy; las demás se precargan después del primer render (o al interactuar) y se sirven con `loading="lazy"` hasta estar listas. `next/image` con `sizes`: desktop ~50vw (máx. 592 px de ancho útil), mobile ~92vw; formato AVIF/WebP con fallback; calidad ~80–85. La imagen se sirve en 4:5 exacto para reservar espacio.
- **Catálogo:** imágenes con `sizes` según grilla: base 36vw (card horizontal), sm 50vw, md 50vw, lg 33vw, xl 25vw; `loading="lazy"` y `decoding="async"`; las primeras 4 de la grilla pueden llevar `priority` solo si están dentro del primer viewport (normalmente no en la home). Miniaturas de admin 48–64 px.
- **Formato y peso:** subida máxima 2,5 MB en origen, compresión a ≤ 2 MB; el servicio de imágenes de Next entrega variantes optimizadas. No se usan PNG grandes para fotos.
- **Sin CLS:** todo contenedor de imagen tiene `aspect-ratio` reservado (4:5 en cards y hero, 1:1 en miniaturas, con `width`/`height` o `fill` + contenedor con ratio). Sin imágenes que “empujen” contenido. Placeholder estático (fondo Crema/Rosa pastel) mientras carga; nunca texto superpuesto a la imagen.
- **Sin JS para imágenes:** el catálogo y el hero se renderizan en servidor; el carrusel solo hidrata controles y transiciones.
- **No usar videos ni GIFs** en la home; no hay galería con lightbox en v1.

### 9.2 Fuentes

- `Fraunces` (títulos) y `DM Sans` (cuerpo) vía `next/font` con `display: swap` y `preload` de los pesos realmente usados (Fraunces 600/700; DM Sans 400/500/700; sin itálicas salvo necesidad). Subset latin; `fallback` con métricas ajustadas (`size-adjust`, `ascent-override`) para minimizar CLS. No cargar desde Google Fonts en runtime (evita conexión externa y layout shift).
- No usar más de 2 familias ni más de 5 pesos en total.

### 9.3 JavaScript e interacción

- Home y catálogo son Server Components; el JS de cliente se limita a: Header (menú, badge de carrito), HeroCarousel, filtros si son interactivos sin recarga (o enlaces con navegación cliente), controles de cantidad/carrito, acordeón de detalles. No convertir toda la página en client component.
- El carrito se guarda en `localStorage`; la lectura inicial se hace en cliente sin bloquear el render (evitar parpadeo: el badge se hidrata después; no mostrar un número incorrecto). No hay librería de estado pesada.
- Evitar dependencias de animación (framer-motion, GSAP) para los fades y transiciones descritos: CSS es suficiente. Sin librería de carrusel pesada.
- `INP`: handlers livianos; filtrar el catálogo no debe recalcular cientos de nodos en cada tecla (no hay búsqueda en v1); el cambio de slide solo alterna opacidades. Toasts y diálogos se montan bajo demanda.
- Terceros: sin iframes de mapas, sin chat embebido, sin píxeles de redes en v1. WhatsApp e Instagram son enlaces externos, no scripts.

### 9.4 Cabecera, reserva de espacio y red

- Header sticky con altura fija (72 px desktop / 64 px mobile) para que el contenido no salte; sin CLS al hacer scroll (solo cambia el borde).
- Precarga del logo (`priority` en header) con tamaño intrínseco declarado y `width`/`height`.
- El `<main>` no espera a fuentes para ser legible (swap + fallback ajustado).
- En admin, tablas y listas usan `loading="lazy"` en miniaturas; el editor de contenido no carga todas las fotos del carrusel en tamaño completo (solo previews).
- Objetivo de peso de la home: HTML+CSS+JS inicial liviano (sin cifra comprometida hasta medir); presupuesto sugerido de JS de primera carga < 150 KB gzip, revisar en implementación. LCP objetivo < 2,5 s en 4G/CPU media (medir con Lighthouse y datos reales; no afirmar hasta tener medición).

---

## 10. Contenido, copy y microcopy

### 10.1 Criterios de redacción

- **Voz:** cercana, cálida, profesional; español rioplatense con voseo (“elegí”, “hacé”, “escribinos”, “contanos”). Sin diminutivos infantilizantes ni exclamaciones en cadena. Sin promesas que no estén confirmadas (ej. “la mejor torta de zona sur”, “ingredientes premium”, “entrega en 24 h”).
- **Títulos:** Fraunces, mayúscula inicial, sin punto final; pueden ser expresivos pero concretos.
- **Botones:** verbo en infinitivo o imperativo (voseo), 1–4 palabras: “Hacé tu pedido”, “Agregar al carrito”, “Enviar pedido por WhatsApp”, “Guardar cambios”.
- **Placeholders:** los textos que dependen de información no confirmada se muestran como texto de ejemplo claramente marcado en el documento; en la UI real deben salir de `site_content`/`categories`/`products`. Si el valor está vacío o pendiente, mostrar un estado vacío honesto, no un texto inventado. En este documento, `[PENDIENTE]` indica que el copy definitivo no está validado.
- **Precios:** `$ 12.000` (separador de miles con punto; decimales solo si el precio los tiene: `$ 12.000,50`). Si no hay precio: “Precio a consultar”. El total del pedido sin precios definidos: “A confirmar”. No se muestra “Gratis” ni “Desde” sin dato real.
- **Fechas:** `dd/mm/aaaa`; fechas relativas solo cuando aportan (“Hoy”, “Ayer”) y siempre con la fecha exacta visible.
- **Errores:** qué pasó + cómo seguir, sin culpar al usuario, sin códigos técnicos. “Revisá los campos marcados.” / “No pudimos guardar los cambios. Probá de nuevo.”
- **Confirmaciones:** decir exactamente qué cambió: “Pedido marcado como confirmado.” / “Categoría guardada. El catálogo ya se actualizó.”

### 10.2 Copy de la página pública

| Sección / elemento | Texto propuesto | Estado |
|---|---|---|
| `meta.title` home | Dulce Capricho — Tortas caseras y personalizadas | Aprobable como propuesta |
| `meta.description` home | Tortas clásicas, frutales, personalizadas y pan dulces hechos en casa. Hacé tu pedido y lo coordinamos por WhatsApp. | Aprobable; revisar con negocio |
| Header — ítems | Inicio · Catálogo · Personalizadas · Nosotros · Contacto | Fijo |
| Header — CTA WhatsApp | Escribinos | Fijo (en móvil, dentro del menú) |
| Header — carrito | Carrito (aria-label “Carrito, N productos”) | Fijo |
| Hero — H1 | Un poquito de dulzura para cada momento | **Propuesta a aprobar** (texto fijo en `site_content`) |
| Hero — bajada | Tortas caseras, frutales y personalizadas para tus celebraciones. | **Propuesta a aprobar** |
| Hero — CTA primario | Hacé tu pedido | Fijo → `#catalogo` |
| Hero — CTA secundario | Descubrí nuestras tortas | Fijo → `#catalogo` |
| Hero — pausa | Pausar reproducción del carrusel / Reanudar reproducción del carrusel | Fijo (aria-label) |
| Hero — flechas | Foto anterior / Foto siguiente | Fijo (aria-label) |
| Hero — indicador | Ir a la foto N de M | Fijo (aria-label) |
| Catálogo — H2 | Catálogo | Fijo |
| Catálogo — bajada | Elegí tus favoritos y armá tu pedido. Si tenés dudas, escribinos y lo vemos juntos. | **Propuesta a aprobar** |
| Catálogo — filtro “Todas” | Todas | Fijo |
| Catálogo — contador | Mostrando N tortas / N tortas en [categoría] | Fijo (dinámico) |
| Catálogo — badge | Disponible · A pedido · No disponible | Fijo, según `availability` |
| Catálogo — precio nulo | Precio a consultar | Fijo |
| Catálogo — CTA card | Agregar al carrito | Fijo |
| Catálogo — CTA sin stock | No disponible | Fijo |
| Catálogo — detalle | Ver tamaños e ingredientes | Fijo; solo si hay datos |
| Catálogo — sin foto | Foto pendiente | Fijo (placeholder) |
| Catálogo — vacío | Todavía no hay productos en esta categoría. Escribinos y te contamos qué tenemos. | **Propuesta a aprobar** (o estado neutro “No hay productos en esta categoría.”) |
| Personalizadas — H2 | Tortas personalizadas | Fijo |
| Personalizadas — párrafo 1 | Para cumpleaños, celebraciones y eventos. Elegí sabores y tamaños y armamos tu torta a medida. | **Propuesta a aprobar** (solo datos confirmados: sabores y tamaños) |
| Personalizadas — párrafo 2 | Hacé tu pedido con al menos 1 semana de anticipación. La disponibilidad de cada fecha se confirma por WhatsApp. | Fijo (anticipación confirmada) |
| Personalizadas — CTA | Pedir mi torta personalizada | Fijo → WhatsApp con mensaje prearmado |
| Personalizadas — CTA alternativo | Escribinos por WhatsApp | Fijo |
| Personalizadas — ficha: título | Qué se puede personalizar | Fijo |
| Personalizadas — ficha: filas | Sabores y tamaños · Anticipación mínima: 1 semana · Cómo seguir: por WhatsApp | Confirmado; no agregar filas sin dato |
| Nosotros — H2 | Nosotros | Fijo |
| Nosotros — párrafo base | Dulce Capricho es un emprendimiento de tortas caseras y pastelería. | **Párrafo base confirmado** (no afirma historia, años ni ubicación) |
| Nosotros — `nosotros.title` / `nosotros.body` | [PENDIENTE] — historia, trayectoria, quiénes lo hacen | **PENDIENTE**; mostrar estado vacío honesto hasta cargar |
| Nosotros — estado vacío si falta texto | Estamos terminando de escribir nuestra historia. Mientras tanto, mirá lo que hacemos en Instagram. | **Propuesta a aprobar**; alternativa neutra: “Pronto vas a poder conocernos un poco más.” |
| Contacto — H2 | Contacto | Fijo |
| Contacto — `contacto.texto` | [PENDIENTE] (párrafo de presentación/atención) | **PENDIENTE** |
| Contacto — WhatsApp | +54 9 11 3695-1534 · CTA “Escribinos” | **Confirmado** |
| Contacto — Instagram | @tortas.dulcecapricho · CTA “Ver perfil” | **Confirmado** |
| Contacto — Envíos | Envíos en Lomas de Zamora. También podés retirar tu pedido. | **Confirmado** (sin costos, plazos ni direcciones) |
| Contacto — CTA envíos | Consultanos por WhatsApp | Fijo |
| Contacto — dirección / horarios | No mostrar dirección, mapa ni horarios | **PENDIENTE**; no inventar |
| Footer — descripción | [PENDIENTE: `footer.texto`] | **PENDIENTE**; fallback: no mostrar párrafo |
| Footer — nota pedidos | Los pedidos se confirman por WhatsApp. | Fijo |
| Footer — copyright | © 2026 Dulce Capricho. Todos los derechos reservados. | Fijo (año dinámico) |
| 404 — título | No encontramos esta página | Fijo |
| 404 — texto | Puede que el enlace esté mal o que la página ya no exista. | Fijo |
| 404 — CTAs | Ir al inicio · Ver catálogo | Fijo |
| Error de página | No pudimos cargar esta página. Probá de nuevo en unos segundos. Si sigue igual, escribinos por WhatsApp. | Fijo |

**Límites recomendados para el editor de contenido** (el contrato puede imponer otros; estos son los que asume el diseño): Hero título ≤ 160; `nosotros.title` ≤ 160; `nosotros.body`, `contacto.texto`, `footer.texto` ≤ 4000; WhatsApp ≤ 30; Instagram ≤ 60; zona de envío ≤ 120; `hero_slides` 1–10, alt ≤ 200. Si el contrato difiere, prevalece el contrato y se ajustan los contadores.

### 10.3 Copy del flujo de pedido (carrito y formulario)

| Elemento | Texto |
|---|---|
| Título `/carrito` | Tu carrito |
| Contador | N productos (singular “1 producto”) |
| Subtotal de ítem con precio | `$ 12.000,00 c/u` y subtotal de línea |
| Ítem sin precio | Precio a consultar |
| Quitar ítem (`aria-label`) | Quitar [nombre] del carrito |
| Toast al quitar | [Nombre] se quitó del carrito. · Deshacer |
| Vaciar carrito | Vaciar carrito → diálogo: “¿Vaciar el carrito? Se van a quitar los N productos.” [Cancelar] [Vaciar carrito] |
| Resumen — total | Total de productos |
| Resumen — sin precios | A confirmar |
| Resumen — envío | Envío: a coordinar por WhatsApp. |
| Aviso de confirmación (siempre visible, no solo al enviar) | **Abrir WhatsApp no confirma tu pedido.** El pedido queda pendiente hasta que lo confirmemos. |
| Título formulario | Tus datos |
| Nombre y apellido | Label “Nombre y apellido”; placeholder “Ej.: Ana Pérez”; ayuda “Obligatorio”; error “Ingresá tu nombre y apellido.” |
| Teléfono | Label “Teléfono”; placeholder “Ej.: 11 2345-6789”; ayuda “Obligatorio. Lo usamos para coordinar tu pedido.”; error “Ingresá un teléfono válido (con o sin código de área).” |
| Email | Label “Email (opcional)”; ayuda “Solo si querés que te escribamos por mail.”; error “Revisá el email: tiene que tener formato nombre@dominio.com.” |
| Fecha deseada | Label “Fecha deseada”; ayuda “Contanos para qué día lo necesitás.”; error “Elegí una fecha válida.” Si es anterior a hoy: “La fecha tiene que ser de hoy en adelante.” |
| Forma de entrega | Legend “¿Cómo lo querés recibir? (opcional)”; opciones “Envío en Lomas de Zamora”, “Retiro”, “Lo vemos por WhatsApp” (tercera opción = `NULL`/sin especificar; texto a confirmar con negocio). |
| Observaciones | Label “Observaciones (opcional)”; placeholder “Ej.: un mensaje en la torta, alguna preferencia…” (sin prometer personalizaciones no confirmadas); contador 0/1000; error “Las observaciones no pueden superar los 1000 caracteres.” |
| Aviso de privacidad | “Usamos estos datos solo para coordinar tu pedido. No los compartimos con terceros.” (texto breve; el detalle legal definitivo queda [PENDIENTE] si el negocio quiere política extensa). |
| Botón enviar | Enviar pedido por WhatsApp |
| Enviando | Enviando pedido… |
| Error de producto no disponible | “[Nombre del producto] ya no está disponible. Quitalo del carrito para seguir.” |
| Error de precio cambiado | “Algunos precios se actualizaron. Revisá el total antes de enviar.” (los precios se muestran actualizados) |
| Error de red | “No pudimos registrar tu pedido. Revisá tu conexión y probá de nuevo. No se te cobró nada.” |
| Error de fecha inválida | “La fecha deseada ya no está disponible. Probá con otra.” |
| Error de límite | “Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.” |
| Éxito — H2 | Tu pedido quedó pendiente |
| Éxito — texto | Guardamos tu pedido con la referencia [referencia]. **Se confirma cuando te respondamos por WhatsApp.** |
| Éxito — CTA primario | Abrir WhatsApp con mi pedido |
| Éxito — CTA secundario | Volver al catálogo |
| Éxito — nota | Si ya se abrió WhatsApp, mandá el mensaje para que lo recibamos. Abrir WhatsApp no confirma el pedido por sí solo. |
| Carrito vacío | Tu carrito está vacío. Cuando agregues productos del catálogo, los vas a ver acá. [Ver catálogo] |
| WhatsApp — mensaje prearmado (público) | “Hola, Dulce Capricho. Quiero hacer un pedido.” (personalizadas: “Hola, Dulce Capricho. Quiero consultar por una torta personalizada.”) |
| WhatsApp — mensaje prearmado (éxito, con pedido registrado) | “Hola, Dulce Capricho. Soy [nombre]. Cierro el pedido [referencia] por [total / a confirmar]. Fecha deseada: [fecha]. Entrega: [envío/retiro/a coordinar]. Gracias.” |

> Nota: el mensaje prearmado no reemplaza al pedido registrado; si el cliente escribe por WhatsApp sin haber enviado el formulario, no hay pedido en el panel.

### 10.4 Copy del panel de administración

| Pantalla / acción | Texto |
|---|---|
| Login — título/subtítulo | Panel de Dulce Capricho · Ingresá con tu email y contraseña. |
| Login — botón / estado | Ingresar / Ingresando… |
| Login — error credenciales | El email o la contraseña no coinciden. Revisalos y probá de nuevo. |
| Login — error límite | Hubo demasiados intentos. Esperá unos minutos y probá de nuevo. |
| Login — nota de acceso | Si no podés entrar, pedí que restablezcan tu acceso. |
| Menú | Inicio · Pedidos · Productos · Categorías · Contenido del sitio · Ver sitio · Cerrar sesión |
| Dashboard — pendientes | Pedidos pendientes (N) · Ver todos los pedidos · No hay pedidos pendientes. Cuando alguien envíe un pedido, aparece acá. |
| Dashboard — accesos | Cargar un producto · Ver pedidos · Editar textos del sitio · Ver catálogo |
| Pedidos — ayuda | Los pedidos nuevos llegan como «Pendiente». Se confirman cuando hablás con el cliente. |
| Pedidos — filtros | Todas · Pendiente · Confirmado · En preparación · Entregado · Cancelado · Desde / Hasta · Limpiar filtros |
| Pedidos — vacío | No hay pedidos con estos filtros. / Todavía no hay pedidos. |
| Pedidos — carga | Cargar más pedidos · Cargando… |
| Pedido — volver | ← Volver a pedidos |
| Pedido — acciones | Confirmar pedido · Cancelar pedido · Pasar a preparación · Marcar como entregado · Guardar notas |
| Pedido — confirmar cancelación | ¿Cancelar el pedido [referencia]? Esta acción no se puede deshacer. [Volver] [Cancelar pedido] |
| Pedido — conflicto | El pedido cambió de estado. Recargá la página y revisá el estado actual. [Recargar] |
| Pedido — cerrado | Este pedido está cerrado. |
| Pedido — WhatsApp | Escribir por WhatsApp (mensaje: “Hola [nombre], te escribimos de Dulce Capricho por tu pedido [referencia].”) |
| Pedido — precio snapshot | Los precios son los del momento en que se hizo el pedido. |
| Notas | Notas internas · Solo las ves vos. No se muestran al cliente. · Notas guardadas. |
| Productos — título/ayuda | Productos · Acá cargás lo que se ve en el catálogo. Los cambios se publican al guardar. · Nuevo producto |
| Productos — filtros | Categoría: Todas · Mostrar ocultos |
| Productos — vacío | Todavía no cargaste productos. Empezá con «Nuevo producto». |
| Producto — campos | Nombre · Categoría · Descripción · Precio · A consultar · Disponibilidad · Detalles opcionales · Opciones avanzadas |
| Producto — ayuda precio | Dejalo vacío o marcá «A consultar» si el precio todavía no está definido. |
| Producto — ayuda disponibilidad | Disponible: se puede pedir. A pedido: se puede pedir, lo coordinamos. No disponible: aparece en el catálogo pero no se puede agregar al carrito. |
| Producto — ayuda foto | JPG, PNG o WebP. Hasta 2,5 MB. La comprimimos antes de subir. |
| Producto — ocultar | ¿Ocultar «[Nombre]» del catálogo? No se borra: podés volver a mostrarlo cuando quieras. [Cancelar] [Ocultar] |
| Producto — guardar | Guardar producto / Crear producto · Guardando… · Producto guardado. El catálogo ya se actualizó. |
| Categorías — ayuda | Las categorías agrupan productos y aparecen como filtros en el catálogo. |
| Categoría — ocultar con productos | «[Nombre]» tiene [N] productos activos. Si la ocultás, la categoría deja de aparecer como filtro; los productos siguen existiendo. Podés volver a mostrarla cuando quieras. |
| Categoría — guardar | Categoría guardada. El catálogo ya se actualizó. |
| Contenido — ayuda | Editá lo que se ve en la web sin tocar código. Los cambios se publican cuando guardás. |
| Contenido — pestañas | Hero · Nosotros · Contacto · Footer |
| Contenido — guardar | Guardar cambios · Guardando… · Cambios guardados. |
| Contenido — slide mínimo | El carrusel necesita al menos una foto. |
| Contenido — quitar slide | ¿Quitar esta foto del carrusel? Al guardar se elimina del almacenamiento y no se puede recuperar. |
| Contenido — pendiente | Este texto todavía está pendiente de confirmar. |
| UploaderImagen | Arrastrá una foto acá o tocá «Subir foto» · Comprimiendo… · Subiendo… 45 % · Guardando foto… · Foto actualizada. · Cambiar foto · Quitar foto |
| Uploader — errores | La imagen tiene que ser JPG, PNG o WebP. · La imagen supera los 2,5 MB. Probá con una más liviana. · No pudimos subir la foto. Revisá tu conexión y probá de nuevo. |
| Uploader — quitar | ¿Quitar la foto? El producto se va a ver sin imagen hasta que subas otra. [Cancelar] [Quitar foto] |
| Cambios sin guardar | Tenés cambios sin guardar. ¿Querés salir igual? [Seguir editando] [Salir sin guardar] |
| Error genérico | No pudimos guardar los cambios. Probá de nuevo. |
| Cerrar sesión | Cerrar sesión |

### 10.5 Datos que NO se deben inventar (recordatorio)

- Dirección exacta, horarios de atención, costos/plazos de envío, zonas fuera de Lomas de Zamora, historia/años del emprendimiento, nombres de personas, ingredientes, alérgenos, tamaños o porciones no confirmados, formas de pago, política de cancelación/devolución, plazos de respuesta, disponibilidad de fechas, teléfono alternativo, email comercial.
- Cualquier precio que no esté cargado en el panel.
- Testimonios, cantidad de clientes, premios, sellos de calidad, “sin TACC”, “vegano”, “sin conservantes”, etc.

---

## 11. Justificación de decisiones y alternativas descartadas

### 11.1 Decisiones centrales

| Decisión | Por qué | Qué problema evita |
|---|---|---|
| Concepto “Recetario de mesa” + motivo “pespunte” | Traduce artesanal y casero sin caer en lo infantil; el pespunte sale del propio logo y funciona como separador, marco de ficha y foco. | Evita la decoración genérica de corazones, lazos y pasteles ilustrados repetidos. |
| Crema como fondo principal, Chocolate para texto y footer | El Crema da calidez de papel de receta; el Chocolate concentra la marca y da contraste alto (15.88:1) sin negro puro. | Evita el blanco clínico de plantilla y el exceso de rosa que vuelve ilegible la interfaz. |
| Rosa frutilla como acento, nunca texto normal sobre Crema/Blanco | A 4.25:1/4.46:1 no alcanza para texto normal en AA; como acento gráfico sí funciona. | Evita el error típico de usar el rosa de marca en párrafos o botones con texto blanco (3.02:1). |
| Botón primario Chocolate con texto Crema | 12.32:1, máximo contraste y coherencia con la marca; el Rosa pastel queda para botones secundarios/hover. | Evita CTA que se pierden sobre el fondo Crema o que dependen del color. |
| Bordes de controles con Chocolate 65 % | Es el mínimo que garantiza ≥ 3:1 (4.91–6.49:1); un borde Chocolate 30 % sería invisible para muchas personas. | Evita inputs “fantasma” y fallas de identificación de controles (WCAG 1.4.11). |
| Error derivado `#9D4D49` (55 % Rosa frutilla + 45 % Chocolate) | Único color fuera de la paleta base, derivado directo de dos tokens; logra 5.58:1/5.85:1 y mantiene la calidez. | Evita rojo genérico de sistema o texto de error ilegible; se propone con fallback aprobable. |
| Fraunces + DM Sans | Serif expresiva, cálida y artesanal para títulos; sans geométrica y legible para cuerpo/controles. Contraste de personalidad sin sacrificar lectura. | Evita dos sans genéricas o una script decorativa difícil de leer. |
| Grilla de catálogo 1/2/2/3/4 y card horizontal en móvil base | Aprovecha el ancho del celular: la foto sigue siendo protagonista sin obligar a scroll excesivo por producto. | Evita cards verticales gigantes que hacen interminable el catálogo en móvil. |
| Sin sombras en cards/botones; elevación solo en header sticky, menú, diálogo y toast | La jerarquía se construye con color, borde, espacio y tipografía, no con “flotación” decorativa. | Evita el look de plantilla con sombras apiladas y glassmorphism. |
| Pesebre/Pespunte y festón usados con moderación | Un solo recurso protagonista (pespunte) y un solo lugar para el festón (Personalizadas); el resto es espacio y tipografía. | Evita la decoración repetida que satura y abarata la marca. |
| Hero: texto fijo a la izquierda, carrusel fade a la derecha (desktop); CTA antes de la foto en móvil | Cumple el requisito de texto fijo + fotos; el fade no compite con los CTA; en móvil los CTA quedan arriba del pliegue. | Evita carrusel tipo slider con flechas gigantes, texto que se mueve o CTA tapados por la imagen. |
| Autoplay 6 s, pausa explícita, sin swipe obligatorio | Da vida a la home sin exigir interacción constante; el control de pausa y los botones garantizan acceso. | Evita movimiento incontrolado y carruseles inaccesibles. |
| Disponibilidad como badge con texto + icono; “No disponible” no oculta el producto ni permite agregar | Transparencia con el catálogo real; el cliente entiende el estado sin preguntar. | Evita mostrar productos agotados como disponibles o borrarlos sin explicación. |
| Precio `NULL` = “Precio a consultar” / total “A confirmar” | Respeta la ausencia de datos comerciales sin inventar cifras. | Evita el bug de mostrar `$ 0` o “Gratis”. |
| Precios congelados en el pedido (snapshot) y aclaración visible | El pedido es un acuerdo histórico; si el producto cambia de precio, lo pactado no se altera. | Evita disputas y confusión al abrir un pedido viejo. |
| Carrito en `localStorage` con clave de idempotencia | No requiere login para comprar y evita pedidos duplicados por doble clic/reintento. | Evita fricción y duplicados. |
| “Abrir WhatsApp no confirma tu pedido” repetido en carrito y éxito | El pedido queda pendiente en el panel y se confirma por conversación; el usuario no debe creer que ya está confirmado. | Evita expectativas falsas y reclamos. |
| Admin con vocabulario llano, ocultar en vez de borrar y confirmaciones | Pensado para personas sin conocimientos técnicos; reduce el miedo a romper el catálogo. | Evita acciones destructivas accidentales y jerga técnica. |
| Un solo archivo de propuesta con tokens exactos | Es la especificación que consume el frontend engineer; los valores están cerrados y son verificables. | Evita interpretaciones dispares entre diseño e implementación. |

### 11.2 Alternativas descartadas

- **Minimalismo blanco + rosa pastel dominante:** pierde calidez artesanal y contraste; se acerca a una plantilla de ecommerce.
- **Rosa frutilla como color primario de botones con texto blanco:** falla contraste (3.02:1) y baja legibilidad.
- **Gradientes, glassmorphism, sombras grandes, bordes ultra redondeados:** decoración sin función; contradicen el espíritu casero y profesional.
- **Carrusel de productos destacados:** no solicitado; el catálogo completo es el protagonista. Tampoco se agrega sección independiente de “productos destacados”.
- **Carrusel con desplazamiento horizontal y swipe obligatorio:** más difícil de operar con teclado y lectores de pantalla; el fade con controles explícitos cumple mejor.
- **Fotos de stock o imágenes de referencia como productos reales:** prohibido; las fotos reales las carga el negocio desde el panel. Sin foto se muestra placeholder honesto.
- **Cards verticales altas en móvil base:** scroll excesivo; se optó por card horizontal.
- **Texto del Hero animado junto con la foto:** distrae y puede provocar problemas de lectura; el requisito pide texto fijo.
- **Panel admin “técnico” (tablas densas, slugs visibles por defecto, borrado definitivo):** expulsa al usuario no técnico; se ocultan las opciones avanzadas y se prioriza ocultar/mostrar.
- **Checkout con pagos online:** fuera de alcance; el flujo acordado es pedido + WhatsApp.
- **Colores adicionales de estado (verde/amarillo/rojo de sistema):** rompen la paleta; los estados se resuelven con combinaciones de la paleta + iconos + texto (salvo el error derivado propuesto).
- **Iconografía ilustrada abundante:** suma ruido; se usan iconos lineales puntuales (WhatsApp, Instagram, envío, reloj, check, flechas, pausa, carrito, canasta, alerta) en un solo estilo.

### 11.3 Puntos que requieren aprobación explícita (Etapa 2)

1. **H1 del Hero** “Un poquito de dulzura para cada momento” y el resto de los textos marcados “Propuesta a aprobar” en §10.2 (bajadas, vacío de catálogo, estado vacío de Nosotros, tercera opción de entrega).
2. **Token de error derivado** `#9D4D49` (55 % Rosa frutilla + 45 % Chocolate) o, en su defecto, el fallback con texto Tinta + icono/borde Rosa frutilla.
3. **Sistema de diseño completo** (§1–§4): tipografías, escala, grilla, radios, sin sombras.
4. **Wireframes** (§6) y **comportamiento del carrusel** (§7.3).
5. **Alcance del panel admin** (§5.11): ocultar en vez de borrar; recuperación de contraseña solo por Supabase Dashboard; sin recuperación self-service por email en v1.
6. **Textos pendientes**: antes de publicar, el negocio debe completar `nosotros.title`, `nosotros.body`, `contacto.texto`, `footer.texto`, WhatsApp e Instagram reales (ya confirmados al día de hoy), y cualquier dato de dirección/horarios solo si lo confirma. El frontend usará los defaults/estados vacíos descritos hasta entonces.

Una vez aprobados estos puntos (con las correcciones que se pidan), esta propuesta se considera cerrada y pasa a ser la especificación de implementación del frontend engineer.

---

## 12. Checklist para Etapa 2 (revisión y aprobación)

Marcar cada ítem al ser aprobado o corregido. Ningún ítem se considera cerrado por silencio: la aprobación debe ser explícita.

### 12.1 Documento y alcance

- [ ] El documento cubre los 12 puntos pedidos en `PLAN.md` 2.1 (concepto, dirección de arte, paleta, tipografías, jerarquía, distribución, wireframes desktop/mobile, interacciones, justificación, accesibilidad, rendimiento, copy/microcopy, checklist).
- [ ] No se modificó código de la app en esta etapa (solo este documento).
- [ ] Las secciones respetan el orden fijo: Header → Hero → Catálogo → Personalizadas → Nosotros → Contacto → Footer.
- [ ] No se agregó sección de “productos destacados” ni funcionalidades no pedidas.
- [ ] Todo el copy está en español rioplatense (voseo) y los `PENDIENTE` están marcados.
- [ ] No se inventaron datos comerciales, precios, ingredientes, tamaños, historia, fotos ni disponibilidad.

### 12.2 Identidad visual y sistema de diseño

- [ ] Concepto “Recetario de mesa” y motivo “pespunte” aprobados.
- [ ] Logo: uso, tamaños mínimos, fondos permitidos, prohibición de deformar/recolorear aprobados; favicon/isotipo marcado como pendiente.
- [ ] Paleta y tokens (§2.2) aprobados, incluida la regla de Rosa frutilla solo como acento.
- [ ] **Token de error derivado `#9D4D49` aprobado** o se elige el fallback (Tinta + icono/borde Rosa frutilla).
- [ ] Tipografías Fraunces + DM Sans aprobadas (sujetas a validación técnica en implementación).
- [ ] Escala tipográfica, grilla, breakpoints, espaciado, radios, bordes y política de sombras aprobados.
- [ ] Regla de imágenes 4:5, `object-cover` y foco superior-centro aprobada.

### 12.3 Componentes y secciones

- [ ] Header (desktop, mobile, menú) aprobado.
- [ ] Hero: texto fijo, H1 y bajada aprobados; carrusel fade, controles, indicadores, pausa y temporizador aprobados.
- [ ] Catálogo: grilla 1/2/2/3/4, filtros por categoría, card vertical/horizontal, badges y estados (sin foto, sin stock, vacío, error) aprobados.
- [ ] Personalizadas: composición, datos confirmados (sabores, tamaños, 1 semana) y CTAs aprobados.
- [ ] Nosotros: layout con logo y texto de `site_content`; estado vacío aprobado.
- [ ] Contacto: WhatsApp, Instagram, envíos en Lomas de Zamora y retiro; sin dirección ni horarios inventados.
- [ ] Footer aprobado.
- [ ] Carrito, formulario de pedido, panel de éxito, 404 y error de página aprobados.
- [ ] Flujo de confirmación: “Abrir WhatsApp no confirma tu pedido” y pedido pendiente aprobados.

### 12.4 Panel de administración

- [ ] Login, shell (sidebar/drawer), dashboard con pedidos pendientes y accesos rápidos aprobados.
- [ ] Categorías: listado, ocultar/mostrar, formulario y validaciones aprobados.
- [ ] Productos: listado, ocultar/mostrar, formulario, campos opcionales y `UploaderImagen` aprobados.
- [ ] Pedidos: filtros, listado, detalle, transiciones válidas, cancelación con confirmación, notas internas, WhatsApp al cliente y manejo de conflicto aprobados.
- [ ] Editor de contenido: pestañas Hero/Nosotros/Contacto/Footer, slides 1–10, reordenar, alt obligatorio, publicación y borrado de objetos no referenciados aprobados.
- [ ] Se acepta que la recuperación de contraseña no sea self-service por email en v1.
- [ ] Se acepta que categorías/productos se oculten en lugar de borrarse desde el panel.

### 12.5 Interacciones, accesibilidad y rendimiento

- [ ] Inventario de interacciones (§7.2) y reglas del carrusel (§7.3) aprobados.
- [ ] Comportamiento con `prefers-reduced-motion` aprobado.
- [ ] Checklist de accesibilidad (§8) aprobado como criterio de aceptación para implementación.
- [ ] Reglas de rendimiento visual (§9) aprobadas como criterio de aceptación (LCP con primera foto prioritaria, sin CLS por imágenes/fuentes, JS acotado).
- [ ] Se acepta que no se afirman métricas de Lighthouse hasta medirlas en implementación.

### 12.6 Copy y datos

- [ ] Textos marcados “Propuesta a aprobar” revisados y aprobados o corregidos.
- [ ] `nosotros.title`, `nosotros.body`, `contacto.texto`, `footer.texto` definidos por el negocio o se aprueban los estados vacíos propuestos.
- [ ] Tercera opción de entrega (“Lo vemos por WhatsApp” / sin especificar) aprobada o corregida.
- [ ] Límites de caracteres del editor de contenido confirmados contra el contrato de acciones.
- [ ] Aviso de privacidad breve aprobado (o se define política extensa).
- [ ] Mensajes prearmados de WhatsApp (público y de éxito) aprobados.

### 12.7 Cierre

- [ ] Correcciones de la revisión incorporadas en este documento.
- [ ] Decisiones aprobadas documentadas con fecha.
- [ ] Especificaciones listas para el frontend engineer: tokens, componentes, estados, copy y criterios de aceptación.
- [ ] Orden de implementación acordado: una sección por vez (Header → Hero → Catálogo → Personalizadas → Nosotros → Contacto → Footer), luego carrito/pedido, luego panel admin; sin implementar toda la app de una sola vez.
- [ ] Aprobación explícita registrada para pasar a Etapa 3 (implementación).

---

*Fin de la propuesta. Este documento no contiene código de implementación; los valores de tokens y medidas son la especificación para la etapa siguiente.*
