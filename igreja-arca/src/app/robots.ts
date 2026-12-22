import type { MetadataRoute } from "next";
import { urlBase } from "@/server/sessao";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = await urlBase();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/perfil", "/notificacoes", "/entrar", "/cadastro", "/recuperar-senha", "/redefinir-senha", "/offline"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
