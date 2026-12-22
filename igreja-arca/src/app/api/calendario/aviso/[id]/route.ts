import { icsDoAviso } from "@/server/avisos";
import { obterConfig } from "@/server/config";
import { baixar, responder } from "@/server/http";
import { atorAtual, urlBase } from "@/server/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return responder(async () => {
    const { id } = await params;
    const [eu, cfg, base] = await Promise.all([atorAtual(), obterConfig(), urlBase()]);
    const a = await icsDoAviso(eu, id, { endereco: cfg.endereco, url: `${base}/avisos/${encodeURIComponent(id)}` });
    return baixar(a.nomeArquivo, a.conteudo, "text/calendar; charset=utf-8");
  });
}
