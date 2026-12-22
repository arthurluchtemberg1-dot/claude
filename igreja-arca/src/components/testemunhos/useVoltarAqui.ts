"use client";

import { usePathname, useRouter } from "next/navigation";
import { linkConta, type MotivoConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";

/**
 * Como useComConta, mas quem entra volta para o ponto exato da tela (filtros e âncora),
 * e não só para o começo da página.
 */
export function useVoltarAqui(motivo: MotivoConta, ancora: string) {
  const sessao = useSessao();
  const caminho = usePathname();
  const router = useRouter();
  return (agir: () => void) => () => {
    if (sessao) agir();
    else router.push(linkConta("/entrar", `${caminho}${window.location.search}#${ancora}`, motivo));
  };
}
