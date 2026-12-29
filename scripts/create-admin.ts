import { createAdminClient } from "../src/lib/supabase/admin";

async function main() {
  const email = process.argv[2];
  const password = process.argv[3];

  if (!email || !password) {
    throw new Error("Uso: npm run db:create-admin -- <email> <password>");
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error) throw error;
  if (!data.user) throw new Error("No se pudo crear el usuario.");

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: data.user.id, role: "admin" });

  if (profileError) throw profileError;
  console.log(`Administrador creado: ${email}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
