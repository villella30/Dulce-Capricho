import { defineConfig, devices } from "@playwright/test";

const port = process.env.PLAYWRIGHT_PORT ?? "3000";
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;

/**
 * Playwright — E2E local (chromium).
 *
 * `webServer` usa `next dev` (Turbopack) en lugar de `next start` para que
 * `npm run test:e2e` funcione sin exigir un `npm run build` previo y sin
 * depender de un artefacto `.next` desactualizado. Playwright espera a que
 * la URL responda antes de correr los tests y reutiliza un server ya
 * levantado en local (`reuseExistingServer` fuera de CI).
 *
 * Puerto configurable con `PLAYWRIGHT_PORT`; URL completa con
 * `PLAYWRIGHT_BASE_URL` (por ejemplo si el server corre en otro host).
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  use: {
    baseURL,
    locale: "es-AR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run dev -- --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
