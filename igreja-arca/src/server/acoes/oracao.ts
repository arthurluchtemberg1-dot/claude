"use server";

import type { StatusModeracao, Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import {
  arquivarPedido,
  comentarPedido,
  criarPedido,
  excluirComentario,
  excluirPedido,
  marcarRespondido,
  moderarComentario,
  orarPor,
  type EntradaPedido,
} from "../oracao";

export async function acaoCriarPedido(entrada: EntradaPedido): Promise<Resultado<{ id: string; privado: boolean }>> {
  return executar((eu) => criarPedido(eu, entrada), (d) => (d.privado ? "Seu pedido foi entregue só à liderança e à equipe de intercessão. Você não está só." : "Seu pedido está no mural. A família vai orar com você."));
}

export async function acaoOrarPor(entrada: { id: string }): Promise<Resultado<{ oracoes: number }>> {
  return executar((eu) => orarPor(eu, entrada), "Obrigado por orar. Isso faz diferença.");
}

export async function acaoComentarPedido(entrada: { pedidoId: string; texto: string }): Promise<Resultado<{ status: StatusModeracao }>> {
  return executar((eu) => comentarPedido(eu, entrada), (d) => (d.status === "aprovado" ? "Sua palavra foi publicada." : "Obrigado pelo carinho. Sua mensagem aparece assim que a liderança aprovar."));
}

export async function acaoMarcarRespondido(entrada: { id: string; resposta?: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await marcarRespondido(eu, entrada);
    return undefined;
  }, "Glória a Deus! Quem orou por você também vai receber essa notícia.");
}

export async function acaoExcluirPedido(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirPedido(eu, entrada);
    return undefined;
  }, "Pedido apagado.");
}

export async function acaoExcluirComentario(entrada: { id: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirComentario(eu, entrada);
    return undefined;
  }, "Comentário apagado.");
}

export async function acaoArquivarPedido(entrada: { id: string; arquivado: boolean }): Promise<Resultado> {
  return executar(async (eu) => {
    await arquivarPedido(eu, entrada);
    return undefined;
  }, entrada.arquivado ? "Pedido retirado do mural." : "Pedido de volta ao mural.");
}

export async function acaoModerarComentario(entrada: { id: string; decisao: "aprovado" | "recusado" }): Promise<Resultado> {
  return executar(async (eu) => {
    await moderarComentario(eu, entrada);
    return undefined;
  }, entrada.decisao === "aprovado" ? "Comentário publicado." : "Comentário não publicado.");
}
