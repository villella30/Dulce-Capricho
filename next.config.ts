import type { NextConfig } from "next";

/**
 * Dominio de Supabase Storage derivado de NEXT_PUBLIC_SUPABASE_URL.
 * Si la variable no existe o no es una URL http(s) válida (p. ej. en un build
 * sin entorno configurado), no se agrega ningún patrón y el build no falla.
 */
function supabaseRemotePatterns(): NonNullable<NextConfig["images"]>["remotePatterns"] {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return [];

  try {
    const url = new URL(supabaseUrl);
    const protocol = url.protocol === "https:" ? "https" : url.protocol === "http:" ? "http" : null;
    if (!protocol) return [];

    return [
      {
        protocol,
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
        pathname: "/storage/v1/object/public/**",
      },
    ];
  } catch {
    console.warn("[next.config] NEXT_PUBLIC_SUPABASE_URL inválida; se omite en images.remotePatterns.");
    return [];
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseRemotePatterns(),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
