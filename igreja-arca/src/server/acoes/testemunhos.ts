"use server";

import type { Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import {
  alternarGloria,
  destacarTestemunho,
  editarTestemunho,
  enviarTestemunho,
  excluirTestemunho,
  moderarTestemunho,
  type EntradaTestemunho,
} from "../testemunhos";

export async function acaoEnviarTestemunho(entrada: EntradaTestemunho): Promise<Resultado<{ id: string }>> {
  return executar((eu) => enviarTestemunho(eu, entrada), "Recebemos o seu testemunho com alegria. A liderança vai ler com carinho e, assim que for aprovado, ele aparece no mural.");
}

export async function acaoGloria(entrada: { id: string }): Promise<Resultado<{ glorias: number; jaGlorifiquei: boolean }>> {
  return executar((eu) => alternarGloria(eu, entrada), (d) => (d.jaGlorifiquei ? "Glória a Deus!" : ""));
}

export async function acaoExcluirTestemunho(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirTestemunho(eu, entrada);
    return undefined;
  }, "Testemunho apagado.");
}

export async function acaoModerarTestemunho(entrada: { id: string; decisao: "aprovado" | "recusado"; motivo?: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await moderarTestemunho(eu, entrada);
    return undefined;
  }, entrada.decisao === "aprovado" ? "Testemunho publicado no mural." : "Testemunho não publicado. A pessoa foi avisada com carinho.");
}

export async function acaoDestacarTestemunho(entrada: { id: string; destaque: boolean }): Promise<Resultado> {
  return executar(async (eu) => {
    await destacarTestemunho(eu, entrada);
    return undefined;
  }, entrada.destaque ? "Agora este testemunho está em destaque no início." : "Destaque retirado.");
}

export async function acaoEditarTestemunho(entrada: Pick<EntradaTestemunho, "titulo" | "categoria" | "historia" | "versiculo" | "versiculoRef"> & { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await editarTestemunho(eu, entrada);
    return undefined;
  }, "Testemunho atualizado.");
}
