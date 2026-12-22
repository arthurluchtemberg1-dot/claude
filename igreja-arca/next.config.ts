import type { NextConfig } from "next";
import path from "node:path";

const raiz = path.resolve(__dirname);

// Nome desta build. O valor é embutido no código compilado: reiniciar ou ter várias instâncias não o muda.
const versaoDaBuild = Date.now().toString(36);

const nextConfig: NextConfig = {
  env: { ARCA_VERSAO: versaoDaBuild },
  // O projeto vive dentro de outro repositório: fixamos a raiz para o Next não subir de pasta.
  turbopack: { root: raiz },
  outputFileTracingRoot: raiz,
  // PGlite (WASM) e pg rodam só no servidor e não devem ser empacotados.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  // O SQL do esquema precisa ir junto no deploy (Vercel/Netlify).
  outputFileTracingIncludes: { "/**": ["./db/**/*"], "/sw.js": ["./src/components/pwa/sw.js"] },
  poweredByHeader: false,
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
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
