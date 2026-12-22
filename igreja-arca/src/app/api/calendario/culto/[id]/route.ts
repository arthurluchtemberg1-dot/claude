import { obterConfig } from "@/server/config";
import { icsDoCulto, proximasDatasDoCulto } from "@/server/cultos";
import { baixar, responder } from "@/server/http";
import { urlBase } from "@/server/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Sem `data`, usa a próxima ocorrência do culto. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return responder(async () => {
    const { id } = await params;
    const data = new URL(req.url).searchParams.get("data") || (await proximasDatasDoCulto(id, 1))[0]?.data || "";
    const [cfg, base] = await Promise.all([obterConfig(), urlBase()]);
    const a = await icsDoCulto(id, data, { endereco: cfg.endereco, url: `${base}/cultos` });
    return baixar(a.nomeArquivo, a.conteudo, "text/calendar; charset=utf-8");
  });
}
