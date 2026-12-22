"use client";

import { Check, EyeOff, Trash2, Undo2, X } from "lucide-react";
import { acaoArquivarPedido, acaoExcluirComentario, acaoExcluirPedido, acaoModerarComentario } from "@/server/acoes/oracao";
import type { StatusModeracao, StatusPedido } from "@/lib/dominio";
import { BotaoAcao } from "./BotaoAcao";

export function AcoesPedido({ id, status, privado }: { id: string; status: StatusPedido; privado: boolean }) {
  const fora = status === "arquivado";
  return (
    <>
      <BotaoAcao variante="contorno" icone={fora ? Undo2 : EyeOff} acao={acaoArquivarPedido} entrada={{ id, arquivado: !fora }} confirmar={fora ? undefined : { titulo: privado ? "Arquivar este pedido?" : "Tirar este pedido do mural?", texto: "Ninguém mais o vê além de quem escreveu e da liderança. Dá para devolver depois.", confirmar: privado ? "Arquivar" : "Tirar do mural" }}>
        {fora ? "Devolver" : privado ? "Arquivar" : "Tirar do mural"}
      </BotaoAcao>
      <BotaoAcao variante="perigo" icone={Trash2} acao={acaoExcluirPedido} entrada={{ id }} confirmar={{ titulo: "Apagar este pedido de oração?", texto: "O pedido, as orações e as palavras de apoio somem de vez. Não dá para desfazer.", confirmar: "Apagar pedido", perigo: true }}>
        Apagar
      </BotaoAcao>
    </>
  );
}

export function AcoesComentario({ id, status }: { id: string; status: StatusModeracao }) {
  return (
    <>
      {status !== "aprovado" && (
        <BotaoAcao icone={Check} acao={acaoModerarComentario} entrada={{ id, decisao: "aprovado" as const }}>
          Publicar
        </BotaoAcao>
      )}
      {status !== "recusado" && (
        <BotaoAcao variante="contorno" icone={X} acao={acaoModerarComentario} entrada={{ id, decisao: "recusado" as const }}>
          {status === "aprovado" ? "Tirar do pedido" : "Não publicar"}
        </BotaoAcao>
      )}
      {status !== "pendente" && (
        <BotaoAcao variante="perigo" icone={Trash2} acao={acaoExcluirComentario} entrada={{ id }} confirmar={{ titulo: "Apagar esta mensagem?", texto: "Ela some de vez. Não dá para desfazer.", confirmar: "Apagar", perigo: true }}>
          Apagar
        </BotaoAcao>
      )}
    </>
  );
}
