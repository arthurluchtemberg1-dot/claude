import { erros } from "@/server/erros";
import { csvEvento, csvMembros, csvPresencas, csvSolicitacoes, csvVoluntarios, type ArquivoCsv } from "@/server/exportar";
import { baixar, responder } from "@/server/http";
import { exigirPapelDe } from "@/server/auth";
import { atorAtual } from "@/server/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** /api/admin/exportar/{presencas?culto&data | membros | voluntarios | solicitacoes?tipo | evento?id} */
export async function GET(req: Request, { params }: { params: Promise<{ lista: string }> }): Promise<Response> {
  return responder(async () => {
    const eu = exigirPapelDe(await atorAtual(), "admin");
    const { lista } = await params;
    const p = new URL(req.url).searchParams;
    let arquivo: ArquivoCsv;
    if (lista === "presencas") arquivo = await csvPresencas(eu, p.get("culto") ?? "", p.get("data") ?? "");
    else if (lista === "membros") arquivo = await csvMembros(eu);
    else if (lista === "voluntarios") arquivo = await csvVoluntarios(eu);
    else if (lista === "solicitacoes") arquivo = await csvSolicitacoes(eu, p.get("tipo"));
    else if (lista === "evento") arquivo = await csvEvento(eu, p.get("id") ?? "");
    else throw erros.naoEncontrado("Esta lista não existe.");
    return baixar(arquivo.nomeArquivo, arquivo.conteudo, "text/csv; charset=utf-8");
  });
}
