import fs from "node:fs";
import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

const port = process.env.PLAYWRIGHT_PORT ?? "3000";
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;

/**
 * Si `scripts/setup-playwright-libs.sh` extrajo las librerías faltantes de
 * Chromium en `.playwright-libs/lib`, se las pasa al navegador por
 * `LD_LIBRARY_PATH`. Si el sistema ya las tiene, no se define nada.
 */
const libsDir = path.join(process.cwd(), ".playwright-libs", "lib");
const tieneLibsLocales = ["libnspr4.so", "libnss3.so", "libasound.so.2"].every(
  (archivo) => fs.existsSync(path.join(libsDir, archivo)),
);
const envNavegador = Object.fromEntries(
  Object.entries(process.env).filter(
    (entrada): entrada is [string, string] => typeof entrada[1] === "string",
  ),
);
const launchOptions = tieneLibsLocales
  ? {
      env: {
        ...envNavegador,
        LD_LIBRARY_PATH: [libsDir, process.env.LD_LIBRARY_PATH]
          .filter(Boolean)
          .join(path.delimiter),
      },
    }
  : undefined;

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
    launchOptions,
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
