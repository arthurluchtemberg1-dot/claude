"use server";

import type { Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { excluirNotificacao, marcarLida, marcarTodasLidas } from "../notificacoes";

export async function acaoMarcarLida(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await marcarLida(eu, entrada.id);
    return undefined;
  }, undefined);
}

export async function acaoMarcarTodasLidas(): Promise<Resultado> {
  return executar(async (eu) => {
    await marcarTodasLidas(eu);
    return undefined;
  }, "Tudo lido.");
}

export async function acaoExcluirNotificacao(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirNotificacao(eu, entrada.id);
    return undefined;
  }, undefined);
}
