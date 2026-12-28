# Development Workflow — Dulce Capricho

## Objetivo

Establecer un proceso de trabajo que permita desarrollar Dulce Capricho con calidad visual, técnica y funcional.

## Principio de trabajo

Separar las responsabilidades:

- UI/UX Designer: diseña.
- Frontend Engineer: implementa.
- Quality Engineer: audita.

No deben modificar simultáneamente los mismos archivos.

## Etapa 1 — Análisis

Antes de comenzar:

1. Inspeccionar el repositorio.
2. Identificar tecnologías.
3. Revisar dependencias.
4. Analizar estructura.
5. Leer documentación.
6. Identificar funcionalidades existentes.

No modificar código sin conocer el estado del proyecto.

## Etapa 2 — Diseño

Invocar UI/UX Designer.

Debe entregar:

- Concepto visual.
- Paleta.
- Tipografías.
- Wireframes.
- Responsive.
- Componentes.
- Interacciones.
- Justificación.

No programar todavía.

## Etapa 3 — Aprobación

El usuario revisa la propuesta.

Se realizan modificaciones hasta conseguir una dirección visual aprobada.

## Etapa 4 — Implementación

Invocar Frontend Engineer.

Implementar por secciones:

1. Header.
2. Hero.
3. Catálogo.
4. Personalizadas.
5. Nosotros.
6. Contacto.
7. Footer.

No implementar toda la aplicación de una sola vez.

## Etapa 5 — Verificación

Ejecutar:

- ESLint.
- TypeScript.
- Tests.
- Build.

Registrar resultados reales.

## Etapa 6 — Auditoría

Invocar Quality Engineer.

Revisar:

- Diseño.
- Responsive.
- Accesibilidad.
- Performance.
- SEO.
- Código.

El auditor debe generar un informe sin modificar archivos.

## Etapa 7 — Correcciones

El agente principal revisa los hallazgos y solicita las correcciones necesarias.

## Etapa 8 — Evaluación visual

Utilizar capturas de pantalla para revisar el resultado real.

Comparar:

- Diseño aprobado.
- Implementación.
- Experiencia móvil.
- Experiencia desktop.

## Criterios de rendimiento

Evaluar:

- LCP.
- CLS.
- INP.
- Peso de imágenes.
- JavaScript.
- Fuentes.
- Solicitudes HTTP.

Utilizar Lighthouse cuando esté disponible.

No declarar una web optimizada sin realizar mediciones.

## Criterios finales

Cada funcionalidad debe cumplir:

- Diseño aprobado.
- Funcionamiento correcto.
- Responsive.
- Accesibilidad.
- Calidad de código.
- Rendimiento razonable.