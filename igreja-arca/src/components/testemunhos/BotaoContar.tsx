"use client";

import { PenLine } from "lucide-react";
import { linkConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { LinkBotao, type VarianteBotao } from "@/components/ui/Botao";

/** Leva ao formulário. Visitante passa antes pelo login e cai direto na folha em branco. */
export function BotaoContar({ variante, children = "Contar meu testemunho", className }: { variante?: VarianteBotao; children?: string; className?: string }) {
  const sessao = useSessao();
  return (
    <LinkBotao href={sessao ? "/testemunhos/novo" : linkConta("/entrar", "/testemunhos/novo", "testemunho")} variante={variante} tamanho="grande" icone={PenLine} className={className}>
      {children}
    </LinkBotao>
  );
}
