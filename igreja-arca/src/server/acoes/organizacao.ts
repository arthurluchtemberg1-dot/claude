"use server";

import type { Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { concluirTarefa, excluirTarefa, salvarTarefa, type EntradaTarefa } from "../organizacao";

export async function acaoSalvarTarefa(entrada: EntradaTarefa): Promise<Resultado<{ id: string }>> {
  return executar((eu) => salvarTarefa(eu, entrada), "Tarefa guardada.");
}

export async function acaoConcluirTarefa(entrada: { id: string; concluida: boolean }): Promise<Resultado> {
  return executar(async (eu) => {
    await concluirTarefa(eu, entrada);
    return undefined;
  }, entrada.concluida ? "Tarefa concluída. Obrigado por cuidar da casa." : "Tarefa reaberta.");
}

export async function acaoExcluirTarefa(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirTarefa(eu, entrada);
    return undefined;
  }, "Tarefa excluída.");
}
