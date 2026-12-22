import "server-only";
import type { CodigoErro } from "@/lib/dominio";
import { paraResultado } from "./erros";

const STATUS: Record<CodigoErro, number> = { nao_autenticado: 401, sem_permissao: 403, invalido: 400, nao_encontrado: 404, conflito: 409, limite: 429, interno: 500 };
export const SEM_CACHE = { "Cache-Control": "private, no-store" };

/** Executa a rota e transforma erros em JSON com o mesmo formato das server actions. */
export async function responder(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    const r = paraResultado(e);
    return Response.json(r, { status: STATUS[r.codigo], headers: SEM_CACHE });
  }
}

export function baixar(nomeArquivo: string, conteudo: string, tipo: string, cache: Record<string, string> = SEM_CACHE): Response {
  return new Response(conteudo, {
    headers: { ...cache, "Content-Type": tipo, "Content-Disposition": `attachment; filename="${nomeArquivo.replace(/[^\w.-]/g, "_")}"` },
  });
}
