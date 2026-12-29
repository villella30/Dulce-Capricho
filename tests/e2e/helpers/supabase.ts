import { execFileSync } from "node:child_process";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../src/types/database";

interface LocalSupabaseStatus {
  API_URL: string;
  SERVICE_ROLE_KEY: string;
}

function obtenerSupabaseLocal(): LocalSupabaseStatus {
  const salida = execFileSync("npx", ["supabase", "status", "-o", "json"], {
    encoding: "utf8",
  });
  const status = JSON.parse(salida) as LocalSupabaseStatus;

  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+/.test(status.API_URL)) {
    throw new Error(
      `Los E2E solo pueden usar Supabase local (recibido: ${status.API_URL}).`,
    );
  }

  return status;
}

export function createServiceE2EClient(): SupabaseClient<Database> {
  const status = obtenerSupabaseLocal();
  return createClient<Database>(status.API_URL, status.SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
