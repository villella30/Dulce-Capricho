import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Vitest — tests unitarios y de integración (entorno Node).
 *
 * - `tests/unit/**`: funciones puras, validaciones Zod, helpers.
 * - `tests/integration/**`: integración contra Supabase local (Fase 4).
 * - `tests/e2e/**`: excluido; lo ejecuta Playwright (`npm run test:e2e`).
 *
 * No se cargan variables de entorno aquí: cada test de integración maneja
 * sus propias credenciales locales cuando llegue la tarea 4.7b.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"],
    exclude: ["tests/e2e/**", "node_modules/**", ".next/**"],
    // Los tests de integración hablan con Supabase local; 30 s da margen
    // sin ocultar cuelgues reales.
    testTimeout: 30_000,
    hookTimeout: 30_000,
    restoreMocks: true,
  },
});
