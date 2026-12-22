import { responder, SEM_CACHE } from "@/server/http";
import { contarNaoLidas } from "@/server/notificacoes";
import { atorAtual } from "@/server/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Contador do sininho, para atualizar sem recarregar a página. */
export async function GET(): Promise<Response> {
  return responder(async () => Response.json({ naoLidas: await contarNaoLidas(await atorAtual()) }, { headers: SEM_CACHE }));
}
