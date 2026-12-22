"use client";

import { HandHeart } from "lucide-react";
import { useState } from "react";
import { useComConta } from "@/components/conta/BotaoComConta";
import { Botao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { useAcao } from "@/components/ui/useAcao";
import { acaoOrarPor } from "@/server/acoes/oracao";
import e from "./inicio.module.css";

export function BotaoOrei({ id, euOrei, nome }: { id: string; euOrei: boolean; nome: string }) {
  const [agora, setAgora] = useState(false);
  const comConta = useComConta("oracao");
  const { executar, enviando } = useAcao(acaoOrarPor, { aoSucesso: () => setAgora(true) });
  const orou = euOrei || agora;
  return (
    <span className="relative inline-flex">
      {agora && (
        <span aria-hidden>
          <span className={e.luz} />
          <span className={e.luz} />
        </span>
      )}
      <Botao variante={orou ? "suave" : "contorno"} tamanho="pequeno" carregando={enviando} aria-disabled={orou || undefined} onClick={orou ? undefined : comConta(() => executar({ id }))} className={cx("text-marrom", orou && "cursor-default!")}>
        <span className="flex items-center gap-2">
          <HandHeart aria-hidden className={cx("size-5", agora && e.maos)} strokeWidth={1.9} />
          {orou ? "Você orou" : "Orei por você"}
          <span className="sr-only">: pedido de {nome}</span>
        </span>
      </Botao>
    </span>
  );
}
