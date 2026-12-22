"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, type BotaoProps } from "@/components/ui/Botao";
import { linkConta, type MotivoConta } from "./motivos";

export interface BotaoComContaProps extends BotaoProps {
  /** Frase acolhedora mostrada em /entrar. */
  motivo: MotivoConta;
  /** Para onde voltar depois de entrar. Padrão: a tela atual (com filtros). Aceita #âncora. */
  voltar?: string;
}

/** Botao que só age para quem tem conta. Visitante vai para /entrar e volta para cá. */
export function BotaoComConta({ motivo, voltar, onClick, ...resto }: BotaoComContaProps) {
  const sessao = useSessao();
  const caminho = usePathname();
  const router = useRouter();
  return (
    <Botao
      {...resto}
      onClick={(e) => {
        if (sessao) return onClick?.(e);
        e.preventDefault();
        router.push(linkConta("/entrar", voltar ?? caminho + window.location.search, motivo));
      }}
    />
  );
}

/** Função equivalente, para componentes que não usam Botao: `const comConta = useComConta("oracao"); onClick={comConta(() => ...)}` */
export function useComConta(motivo: MotivoConta, voltar?: string) {
  const sessao = useSessao();
  const caminho = usePathname();
  const router = useRouter();
  return (agir: () => void) => () => {
    if (sessao) agir();
    else router.push(linkConta("/entrar", voltar ?? caminho + window.location.search, motivo));
  };
}
