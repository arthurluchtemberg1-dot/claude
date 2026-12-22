"use client";

import { CalendarPlus, Check, X } from "lucide-react";
import { useState } from "react";
import { Botao, classesBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { Selo, TOM_STATUS } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { ROTULO_STATUS_ESCALA } from "@/lib/dominio";
import { formatarDataLonga, horaDoInstante } from "@/lib/tempo";
import { acaoResponderEscala } from "@/server/acoes/servir";
import type { ItemEscala } from "@/server/servir";
import { DataPorta } from "./DataPorta";

/** Uma escala minha, com a resposta. Serve em superfícies claras e escuras. */
export function LinhaEscala({ item, agora, claro }: { item: ItemEscala; /** Relógio do servidor. */ agora: Date; claro?: boolean }) {
  const [mudando, setMudando] = useState(false);
  const [escolha, setEscolha] = useState<"confirmada" | "recusada" | null>(null);
  const { executar, enviando } = useAcao(acaoResponderEscala, { aoSucesso: () => setMudando(false) });
  const comecou = item.inicio.getTime() <= agora.getTime();
  const responder = (resposta: "confirmada" | "recusada") => {
    setEscolha(resposta);
    executar({ id: item.id, resposta });
  };
  const perguntar = !comecou && (item.status === "pendente" || mudando);
  return (
    <div className="flex items-start gap-4 sm:gap-5">
      <DataPorta data={item.data} tom={claro ? "claro" : "bege"} />
      <div className="min-w-0 flex-1 pt-1">
        <h3 className="text-cartao">{item.ministerioNome}</h3>
        <p className="mt-0.5 text-suave">
          {item.cultoNome}, {formatarDataLonga(item.data)}, às {horaDoInstante(item.inicio)}
          {item.funcao && <span className="block">Sua função: {item.funcao}</span>}
        </p>
        {perguntar ? (
          <div className="mt-4">
            <p className="font-semibold">Você consegue estar com a gente?</p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              <Botao tamanho="pequeno" variante={claro ? "claro" : "primario"} icone={Check} disabled={enviando} carregando={enviando && escolha === "confirmada"} onClick={() => responder("confirmada")}>
                Pode contar comigo
              </Botao>
              <Botao tamanho="pequeno" variante="contorno" icone={X} disabled={enviando} carregando={enviando && escolha === "recusada"} onClick={() => responder("recusada")}>
                Não vou poder
              </Botao>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <Selo tom={claro ? "claro" : TOM_STATUS[item.status]}>{comecou ? "Acontecendo agora" : ROTULO_STATUS_ESCALA[item.status]}</Selo>
            {!comecou && (
              <button type="button" onClick={() => setMudando(true)} className={cx(classesBotao({ variante: "texto", tamanho: "pequeno" }))}>
                Mudar resposta
              </button>
            )}
            {!comecou && item.status === "confirmada" && (
              <a href={`/api/calendario/culto/${item.cultoId}?data=${item.data}`} download className={cx(classesBotao({ variante: "texto", tamanho: "pequeno" }))}>
                <CalendarPlus aria-hidden className="size-4.5" strokeWidth={1.9} />
                Pôr no calendário
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function MinhaEscala({ escalas, agora, claro }: { escalas: ItemEscala[]; agora: Date; claro?: boolean }) {
  return (
    <ul className="space-y-7">
      {escalas.map((e) => (
        <li key={e.id}>
          <LinhaEscala item={e} agora={agora} claro={claro} />
        </li>
      ))}
    </ul>
  );
}
