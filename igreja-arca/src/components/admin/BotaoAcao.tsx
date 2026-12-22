"use client";

import type { ReactNode } from "react";
import { Botao, type BotaoProps } from "@/components/ui/Botao";
import { useConfirmar, type PedidoConfirmacao } from "@/components/ui/Confirmacao";
import { useAcao } from "@/components/ui/useAcao";
import type { Resultado } from "@/lib/dominio";

/** Botão que chama uma ação do servidor, com pergunta antes quando for preciso. */
export function BotaoAcao<E>({
  acao,
  entrada,
  confirmar: pergunta,
  aoSucesso,
  children,
  ...botao
}: Omit<BotaoProps, "onClick" | "carregando"> & { acao: (e: E) => Promise<Resultado<unknown>>; entrada: E; confirmar?: PedidoConfirmacao; aoSucesso?: () => void; children: ReactNode }) {
  const confirmar = useConfirmar();
  const { executar, enviando } = useAcao(acao, { aoSucesso });
  return (
    <Botao
      tamanho="pequeno"
      carregando={enviando}
      onClick={async () => {
        if (!pergunta || (await confirmar(pergunta))) executar(entrada);
      }}
      {...botao}
    >
      {children}
    </Botao>
  );
}
