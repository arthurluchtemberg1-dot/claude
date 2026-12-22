"use server";

import type { PassoTrilha, StatusSolicitacao, Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { atualizarSolicitacao, enviarSolicitacao, marcarPasso, type EntradaSolicitacao, type PassoDaTrilha } from "../pastoral";

export async function acaoEnviarSolicitacao(entrada: EntradaSolicitacao): Promise<Resultado<{ id: string }>> {
  return executar((eu) => enviarSolicitacao(eu, entrada), "Recebemos o seu pedido com alegria. A liderança vai falar com você em breve.");
}

export async function acaoAtualizarSolicitacao(entrada: { id: string; status?: StatusSolicitacao; anotacao?: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await atualizarSolicitacao(eu, entrada);
    return undefined;
  }, "Acompanhamento atualizado.");
}

export async function acaoMarcarPasso(entrada: { passo: PassoTrilha; concluido: boolean }): Promise<Resultado<PassoDaTrilha[]>> {
  return executar((eu) => marcarPasso(eu, entrada), entrada.concluido ? "Mais um passo na família. Que alegria!" : "Passo desmarcado.");
}
