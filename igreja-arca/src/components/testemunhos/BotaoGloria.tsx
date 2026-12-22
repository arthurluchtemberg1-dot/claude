"use client";

import { Hand } from "lucide-react";
import { useState } from "react";
import { cx } from "@/components/ui/cx";
import { useAcao } from "@/components/ui/useAcao";
import { acaoGloria } from "@/server/acoes/testemunhos";
import estilo from "./gloria.module.css";
import { useVoltarAqui } from "./useVoltarAqui";

/** "Glória a Deus" com contador. Tocar de novo desfaz. */
export function BotaoGloria({ id, glorias, jaGlorifiquei, grande, ancora, className }: { id: string; glorias: number; jaGlorifiquei: boolean; grande?: boolean; /** Para onde voltar na tela depois do login. */ ancora: string; className?: string }) {
  const [local, setLocal] = useState<{ glorias: number; jaGlorifiquei: boolean } | null>(null);
  const [acesa, setAcesa] = useState(false);
  const { executar, enviando } = useAcao(acaoGloria, { mensagem: false, aoSucesso: setLocal, aoErro: () => setLocal(null) });
  const comConta = useVoltarAqui("gloria", ancora);
  const e = local ?? { glorias, jaGlorifiquei };

  const tocar = comConta(() => {
    if (enviando) return;
    const ja = !e.jaGlorifiquei;
    setLocal({ jaGlorifiquei: ja, glorias: Math.max(0, e.glorias + (ja ? 1 : -1)) });
    setAcesa(ja);
    executar({ id });
  });

  return (
    <button
      type="button"
      aria-pressed={e.jaGlorifiquei}
      onClick={tocar}
      className={cx(
        estilo.botao,
        acesa && estilo.acesa,
        "inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] font-semibold leading-tight transition-[background-color,color,border-color,transform] duration-200 ease-casa active:scale-[0.97]",
        grande ? "min-h-14 px-6 text-[1.0625rem]" : "min-h-11 px-4 text-[0.9375rem]",
        e.jaGlorifiquei ? "border-areia bg-areia text-profundo" : "border-current bg-transparent hover:bg-areia/25",
        className,
      )}
    >
      <Hand aria-hidden className={cx(estilo.mao, grande ? "size-6" : "size-5", "shrink-0")} strokeWidth={1.8} fill={e.jaGlorifiquei ? "var(--color-creme)" : "none"} />
      Glória a Deus
      {e.glorias > 0 && (
        <span className="tabular-nums">
          {e.glorias}
          <span className="sr-only">{e.glorias === 1 ? " pessoa celebrou" : " pessoas celebraram"}</span>
        </span>
      )}
    </button>
  );
}
