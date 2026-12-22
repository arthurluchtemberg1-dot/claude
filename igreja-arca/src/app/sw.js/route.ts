import fs from "node:fs/promises";
import path from "node:path";
import { TELAS_PUBLICAS } from "@/components/pwa/rotas";

// ARCA_VERSAO é embutida na build (next.config.ts): toda instância serve o mesmo arquivo, e só uma build nova
// muda a versão e avisa o aparelho da novidade.
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const molde = await fs.readFile(path.join(process.cwd(), "src", "components", "pwa", "sw.js"), "utf8");
  const js = molde.replace("= \"__VERSAO__\"", `= "${process.env.ARCA_VERSAO}"`).replace("= __TELAS__", `= ${JSON.stringify(TELAS_PUBLICAS.map((t) => [t.padrao.source, Boolean(t.item)]))}`);
  return new Response(js, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
}
