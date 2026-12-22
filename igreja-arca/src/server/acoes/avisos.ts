"use server";

import type { Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { cancelarInteresse, confirmarInteresse, excluirAviso, fixarAviso, salvarAviso, type Aviso, type EntradaAviso } from "../avisos";

export async function acaoSalvarAviso(entrada: EntradaAviso): Promise<Resultado<Aviso>> {
  return executar((eu) => salvarAviso(eu, entrada), (a) => (a.publicado ? "Aviso publicado no mural da família." : "Rascunho guardado. Só a liderança vê."));
}

export async function acaoFixarAviso(entrada: { id: string; fixado: boolean }): Promise<Resultado> {
  return executar(async (eu) => {
    await fixarAviso(eu, entrada);
    return undefined;
  }, entrada.fixado ? "Aviso fixado no topo do mural." : "Aviso solto do topo do mural.");
}

export async function acaoExcluirAviso(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirAviso(eu, entrada);
    return undefined;
  }, "Aviso excluído.");
}

export async function acaoConfirmarInteresse(entrada: { avisoId: string; acompanhantes?: number }): Promise<Resultado<Aviso>> {
  return executar((eu) => confirmarInteresse(eu, entrada), "Que bom! Contamos com você neste encontro.");
}

export async function acaoCancelarInteresse(entrada: { avisoId: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await cancelarInteresse(eu, entrada);
    return undefined;
  }, "Tudo bem, desmarcamos. Se mudar de ideia, é só confirmar de novo.");
}
