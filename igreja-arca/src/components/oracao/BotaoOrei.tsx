"use client";

import { Check, HandHeart } from "lucide-react";
import { useState } from "react";
import { useVoltarAqui } from "@/components/testemunhos/useVoltarAqui";
import { cx } from "@/components/ui/cx";
import { useAcao } from "@/components/ui/useAcao";
import { acaoOrarPor } from "@/server/acoes/oracao";
import estilo from "./orei.module.css";

function frase(n: number, eu: boolean, resposta: boolean): string {
  if (n === 0) return resposta ? "" : "Seja a primeira pessoa a orar";
  if (eu) return n === 1 ? "Você orou" : n === 2 ? "Você e mais 1 pessoa oraram" : `Você e mais ${n - 1} pessoas oraram`;
  return n === 1 ? "1 pessoa orou" : `${n} pessoas oraram`;
}

/** Uma oração por pessoa: depois de tocar, o botão guarda que você já orou. */
export function BotaoOrei({ id, oracoes, euOrei, meu, privado, respondido, ancora }: { id: string; oracoes: number; euOrei: boolean; /** O pedido é meu: mostra só quantos oraram. */ meu?: boolean; privado?: boolean; respondido?: boolean; ancora: string }) {
  const [local, setLocal] = useState<{ oracoes: number; euOrei: boolean } | null>(null);
  const { executar, enviando } = useAcao(acaoOrarPor, { mensagem: false, aoSucesso: (d) => setLocal({ oracoes: d.oracoes, euOrei: true }), aoErro: () => setLocal(null) });
  const comConta = useVoltarAqui("oracao", ancora);
  const e = local ?? { oracoes, euOrei };

  if (meu || respondido) {
    const texto = meu ? (e.oracoes === 0 ? privado ? "Seu pedido está com a intercessão" : "Seu pedido está diante da família" : e.oracoes === 1 ? "1 pessoa orou por você" : `${e.oracoes} pessoas oraram por você`) : frase(e.oracoes, e.euOrei, true);
    if (!texto) return null;
    return (
      <p className="inline-flex min-h-11 items-center gap-2.5 font-semibold">
        <HandHeart aria-hidden className="size-5 shrink-0" strokeWidth={1.8} />
        {texto}
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <button
        type="button"
        aria-pressed={e.euOrei}
        aria-disabled={e.euOrei || undefined}
        onClick={comConta(() => {
          if (e.euOrei || enviando) return;
          setLocal({ oracoes: e.oracoes + 1, euOrei: true });
          executar({ id });
        })}
        className={cx(
          estilo.botao,
          local?.euOrei && estilo.agora,
          "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 font-semibold leading-tight transition-[background-color,color,transform] duration-300 ease-casa",
          e.euOrei ? "cursor-default bg-areia text-profundo" : "bg-marrom text-creme hover:bg-profundo active:scale-[0.97] in-[.tom-escuro]:bg-creme in-[.tom-escuro]:text-profundo in-[.tom-escuro]:hover:bg-bege",
        )}
      >
        {e.euOrei ? <Check aria-hidden className="size-5 shrink-0" strokeWidth={2.4} /> : <HandHeart aria-hidden className="size-5 shrink-0" strokeWidth={1.8} />}
        {e.euOrei ? "Você já orou" : "Orei por você"}
      </button>
      <span aria-live="polite" className="text-[0.9375rem] text-suave">
        {frase(e.oracoes, e.euOrei, false)}
      </span>
    </div>
  );
}
