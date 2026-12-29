import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminAuthResult =
  | { ok: true; userId: string }
  | { ok: false; code: "UNAUTHORIZED" | "FORBIDDEN"; message: string };

export async function requireAdmin(): Promise<AdminAuthResult> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return {
      ok: false,
      code: "UNAUTHORIZED",
      message: "Tenés que iniciar sesión.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    return {
      ok: false,
      code: "FORBIDDEN",
      message: "No tenés permisos de administración.",
    };
  }

  return { ok: true, userId: data.user.id };
}
