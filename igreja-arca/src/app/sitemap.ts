import type { MetadataRoute } from "next";
import { listarAvisos } from "@/server/avisos";
import { urlBase } from "@/server/sessao";
import { listarTestemunhos } from "@/server/testemunhos";

export const dynamic = "force-dynamic";

const TELAS = ["/", "/cultos", "/primeira-vez", "/testemunhos", "/oracao", "/avisos", "/servir", "/batismo", "/organizacao", "/instalar", "/privacidade"];

/** Telas públicas e o que a liderança publicou. Conteúdo de exemplo não vai para os buscadores. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [base, avisos, testemunhos] = await Promise.all([urlBase(), listarAvisos(null, { semEncerrados: true, limite: 100 }), listarTestemunhos(null, { porPagina: 48 })]);
  return [
    ...TELAS.map((t) => ({ url: `${base}${t === "/" ? "" : t}`, changeFrequency: "weekly" as const, priority: t === "/" ? 1 : 0.7 })),
    ...avisos.filter((a) => !a.exemplo).map((a) => ({ url: `${base}/avisos/${a.id}`, lastModified: a.criadoEm })),
    ...testemunhos.itens.filter((t) => !t.exemplo).map((t) => ({ url: `${base}/testemunhos/${t.id}`, lastModified: t.data })),
  ];
}
