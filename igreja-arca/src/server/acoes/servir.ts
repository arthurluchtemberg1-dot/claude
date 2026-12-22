"use server";

import type { StatusCandidatura, Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import {
  adicionarNaEquipe,
  atualizarCandidatura,
  cancelarCandidatura,
  candidatar,
  escalar,
  removerDaEquipe,
  removerDaEscala,
  responderEscala,
  salvarMinisterio,
  type EntradaCandidatura,
  type EntradaMinisterio,
  type Ministerio,
} from "../servir";

export async function acaoCandidatar(entrada: EntradaCandidatura): Promise<Resultado<{ id: string }>> {
  return executar((eu) => candidatar(eu, entrada), "Recebemos a sua inscrição. Logo alguém da liderança fala com você.");
}

export async function acaoCancelarCandidatura(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await cancelarCandidatura(eu, entrada);
    return undefined;
  }, "Inscrição cancelada. Quando quiser, a porta está aberta.");
}

export async function acaoResponderEscala(entrada: { id: string; resposta: "confirmada" | "recusada" }): Promise<Resultado> {
  return executar(async (eu) => {
    await responderEscala(eu, entrada);
    return undefined;
  }, entrada.resposta === "confirmada" ? "Confirmado! Obrigado por cuidar da casa." : "Tudo bem, a liderança já foi avisada.");
}

export async function acaoEscalar(entrada: { cultoId: string; data: string; ministerioId: string; usuarioId: string; funcao?: string }): Promise<Resultado<{ id: string }>> {
  return executar((eu) => escalar(eu, entrada), "Pessoa escalada. Ela já recebeu o aviso para confirmar.");
}

export async function acaoRemoverDaEscala(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await removerDaEscala(eu, entrada);
    return undefined;
  }, "Escala atualizada.");
}

export async function acaoSalvarMinisterio(entrada: EntradaMinisterio): Promise<Resultado<Ministerio>> {
  return executar((eu) => salvarMinisterio(eu, entrada), "Ministério salvo.");
}

export async function acaoAdicionarNaEquipe(entrada: { ministerioId: string; usuarioId: string; funcao?: "voluntario" | "lider" }): Promise<Resultado> {
  return executar(async (eu) => {
    await adicionarNaEquipe(eu, entrada);
    return undefined;
  }, "Pessoa adicionada à equipe.");
}

export async function acaoRemoverDaEquipe(entrada: { ministerioId: string; usuarioId: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await removerDaEquipe(eu, entrada);
    return undefined;
  }, "Pessoa retirada da equipe.");
}

export async function acaoAtualizarCandidatura(entrada: { id: string; status: StatusCandidatura; recado?: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await atualizarCandidatura(eu, entrada);
    return undefined;
  }, entrada.status === "aprovada" ? "Aprovado! A pessoa já faz parte da equipe." : "Inscrição atualizada.");
}
