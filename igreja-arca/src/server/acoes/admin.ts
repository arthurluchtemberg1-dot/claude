"use server";

import type { Papel, Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { alterarAtivo, alterarPapel, excluirUsuario, removerExemplos } from "../admin";
import { abrirRedefinicaoPara, gerarLinkRedefinicao } from "../auth";
import { atualizarConfig, type Configuracoes } from "../config";
import { urlBase } from "../sessao";

export interface LinkRedefinicao {
  /** Link completo, mostrado uma única vez. Vale por 1 hora. */
  link: string;
  expiraEm: Date;
  nome: string;
  telefone: string;
}

export async function acaoAlterarPapel(entrada: { usuarioId: string; papel: Papel }): Promise<Resultado> {
  return executar(async (eu) => {
    await alterarPapel(eu, entrada);
    return undefined;
  }, "Papel atualizado.");
}

export async function acaoAlterarAtivo(entrada: { usuarioId: string; ativo: boolean }): Promise<Resultado> {
  return executar(async (eu) => {
    await alterarAtivo(eu, entrada);
    return undefined;
  }, entrada.ativo ? "Acesso devolvido." : "Acesso suspenso.");
}

export async function acaoExcluirUsuario(entrada: { usuarioId: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirUsuario(eu, entrada);
    return undefined;
  }, "Conta e dados apagados.");
}

export async function acaoRemoverExemplos(entrada: { incluirContasDemo?: boolean }): Promise<Resultado<{ removidos: number }>> {
  return executar((eu) => removerExemplos(eu, entrada), "Conteúdo de exemplo removido. Agora o app é todo da família Arca.");
}

export async function acaoAtualizarConfig(entrada: Partial<Configuracoes>): Promise<Resultado<Configuracoes>> {
  return executar((eu) => atualizarConfig(eu, entrada), "Configurações salvas.");
}
async function comLink(r: { caminho: string; expiraEm: Date; nome: string; telefone: string }): Promise<LinkRedefinicao> {
  return { link: `${await urlBase()}${r.caminho}`, expiraEm: r.expiraEm, nome: r.nome, telefone: r.telefone };
}

/** Gera o link de um pedido que está na lista. */
export async function acaoGerarLinkRedefinicao(entrada: { pedidoId: string }): Promise<Resultado<LinkRedefinicao>> {
  return executar(async (eu) => comLink(await gerarLinkRedefinicao(eu, entrada.pedidoId)), "Link pronto. Envie pelo WhatsApp: ele vale por 1 hora e só funciona uma vez.");
}

/** Abre e gera o link para alguém que pediu ajuda pessoalmente. */
export async function acaoAbrirRedefinicaoPara(entrada: { usuarioId: string }): Promise<Resultado<LinkRedefinicao>> {
  return executar(async (eu) => comLink(await abrirRedefinicaoPara(eu, entrada.usuarioId)), "Link pronto. Envie pelo WhatsApp: ele vale por 1 hora e só funciona uma vez.");
}
