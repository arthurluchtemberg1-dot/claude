"use server";

import type { Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { atualizarCulto, cancelarPresenca, confirmarPresenca, type Culto, type Presenca } from "../cultos";

export async function acaoConfirmarPresenca(entrada: { cultoId: string; data: string; acompanhantes?: number; criancas?: number }): Promise<Resultado<Presenca>> {
  return executar((eu) => confirmarPresenca(eu, entrada), "Presença confirmada. A casa já está te esperando.");
}

export async function acaoCancelarPresenca(entrada: { cultoId: string; data: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await cancelarPresenca(eu, entrada);
    return undefined;
  }, "Tudo bem, presença desmarcada. Sentiremos a sua falta, e o próximo culto te espera.");
}

export async function acaoAtualizarCulto(entrada: {
  id: string;
  nome: string;
  diaSemana: number;
  hora: string;
  duracaoMin: number;
  resumo?: string;
  descricao?: string;
  paraQuem?: string;
  ativo?: boolean;
}): Promise<Resultado<Culto>> {
  return executar((eu) => atualizarCulto(eu, entrada), "Culto atualizado. Quem já tinha confirmado foi avisado, se o dia ou o horário mudou.");
}
