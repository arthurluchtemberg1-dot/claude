import { baixar, responder } from "@/server/http";
import { exportarMeusDados } from "@/server/perfil";
import { atorAtual } from "@/server/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** LGPD: baixa uma cópia de tudo o que o app guarda sobre a pessoa. */
export async function GET(): Promise<Response> {
  return responder(async () => baixar("meus-dados-arca.json", JSON.stringify(await exportarMeusDados(await atorAtual()), null, 2), "application/json; charset=utf-8"));
}
