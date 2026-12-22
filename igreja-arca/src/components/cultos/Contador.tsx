"use client";

import { Minus, Plus } from "lucide-react";
import { useId } from "react";

const CLASSE = "flex size-12 items-center justify-center rounded-full border-[1.5px] border-campo text-marrom transition-[background-color,transform] duration-200 ease-casa hover:bg-bege active:scale-95 disabled:opacity-35 disabled:hover:bg-transparent";

/** Quantidade com botões grandes de menos e mais, fácil para qualquer idade. */
export function Contador({ rotulo, ajuda, valor, maximo = 20, aoMudar, desativado }: { rotulo: string; ajuda?: string; valor: number; maximo?: number; aoMudar: (n: number) => void; desativado?: boolean }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p id={id} className="font-semibold leading-snug">
          {rotulo}
        </p>
        {ajuda && <p className="text-[0.9375rem] leading-snug text-suave">{ajuda}</p>}
      </div>
      <div className="flex shrink-0 items-center">
        <button type="button" aria-label={`Diminuir: ${rotulo}`} disabled={desativado || valor <= 0} onClick={() => aoMudar(valor - 1)} className={CLASSE}>
          <Minus aria-hidden className="size-5" strokeWidth={2} />
        </button>
        <output aria-live="polite" className="w-12 text-center text-2xl font-extrabold tracking-[-0.04em] tabular-nums text-marrom">
          {valor}
        </output>
        <button type="button" aria-label={`Aumentar: ${rotulo}`} disabled={desativado || valor >= maximo} onClick={() => aoMudar(valor + 1)} className={CLASSE}>
          <Plus aria-hidden className="size-5" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
