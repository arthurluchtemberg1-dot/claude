"use server";

import type { Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { atualizarPerfil, type EntradaPerfil, type MeusDados } from "../perfil";

export async function acaoAtualizarPerfil(entrada: EntradaPerfil): Promise<Resultado<MeusDados>> {
  return executar((eu) => atualizarPerfil(eu, entrada), "Perfil atualizado.");
}
