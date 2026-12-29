import { execFileSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

interface LocalStatus {
  API_URL: string;
  ANON_KEY: string;
  SERVICE_ROLE_KEY: string;
}

export function getLocalSupabaseStatus(): LocalStatus {
  const output = execFileSync("npx", ["supabase", "status", "-o", "json"], {
    encoding: "utf8",
  });
  return JSON.parse(output) as LocalStatus;
}

export function createAnonTestClient(): SupabaseClient<Database> {
  const status = getLocalSupabaseStatus();
  return createClient<Database>(status.API_URL, status.ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function createServiceTestClient(): SupabaseClient<Database> {
  const status = getLocalSupabaseStatus();
  return createClient<Database>(status.API_URL, status.SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function createAuthenticatedAdmin() {
  const service = createServiceTestClient();
  const email = `admin-${crypto.randomUUID()}@dulcecapricho.test`;
  const password = "Test-Password-123!";

  const { data, error } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  if (!data.user) throw new Error("No se pudo crear el usuario admin de prueba.");

  const { error: profileError } = await service
    .from("profiles")
    .insert({ id: data.user.id, role: "admin" });
  if (profileError) throw profileError;

  const status = getLocalSupabaseStatus();
  const authenticated = createClient<Database>(status.API_URL, status.ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: signInError } = await authenticated.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) throw signInError;

  return { authenticated, service, userId: data.user.id, email };
}
