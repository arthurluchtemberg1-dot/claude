"use client";

import { ContagemRegressiva } from "@/components/ui/ContagemRegressiva";
import { formatarHora, quandoRelativo } from "@/lib/tempo";
import { useProximoEntre } from "./useProxima";
import type { CultoNaTela } from "./tipos";

/** Qual é o próximo culto e quanto falta, sempre recalculado no relógio da pessoa. */
export function ProximoCulto({ cultos, agora, formato = "blocos", className }: { cultos: CultoNaTela[]; agora: Date; formato?: "blocos" | "linha"; className?: string }) {
  const p = useProximoEntre(cultos, agora);
  if (!p) return null;
  const { culto, ocorrencia: oc, ms } = p;
  const quando = `${quandoRelativo(oc.data, new Date(ms))}, às ${formatarHora(culto.hora)}`;
  if (formato === "linha") {
    return (
      <p className={className}>
        <span className="font-semibold">
          {culto.nome}, {quando}
        </span>
        <span className="block text-suave">
          <ContagemRegressiva alvo={oc.inicio} fim={oc.fim} agora={agora} formato="linha" />
        </span>
      </p>
    );
  }
  return (
    <div className={className}>
      <p className="mb-4 text-cartao">
        {culto.nome}, {quando}
      </p>
      <ContagemRegressiva alvo={oc.inicio} fim={oc.fim} agora={agora} />
    </div>
  );
}
