"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { tempoRestante } from "@/lib/tempo";
import { cx } from "./cx";

function assinar(aoMudar: () => void) {
  const t = window.setInterval(aoMudar, 1000);
  document.addEventListener("visibilitychange", aoMudar);
  return () => {
    window.clearInterval(t);
    document.removeEventListener("visibilitychange", aoMudar);
  };
}
const segundoAtual = () => Math.floor(Date.now() / 1000) * 1000;

/** Relógio de 1 em 1 segundo que começa igual ao servidor (sem erro de hidratação). Devolve ms. */
export function useAgora(agoraServidor: Date | string): number {
  const inicial = new Date(agoraServidor).getTime();
  return useSyncExternalStore(assinar, segundoAtual, () => inicial);
}

export interface ContagemProps {
  /** Início do culto/encontro. */
  alvo: Date | string;
  /** Fim: enquanto estiver entre alvo e fim mostra "Está acontecendo agora". */
  fim?: Date | string;
  /** `new Date()` calculado no servidor, na mesma página. Obrigatório. */
  agora: Date | string;
  /** blocos: números grandes. linha: "Faltam 2 dias, 4h e 12min". */
  formato?: "blocos" | "linha";
  /** Chamado uma vez quando `fim` (ou `alvo`, sem fim) passa. Ex.: router.refresh(). */
  aoTerminar?: () => void;
  className?: string;
}

const plural = (n: number, um: string, muitos: string) => (n === 1 ? um : muitos);

export function ContagemRegressiva({ alvo, fim, agora, formato = "blocos", aoTerminar, className }: ContagemProps) {
  const ms = useAgora(agora);
  const inicio = new Date(alvo);
  const r = tempoRestante(inicio, new Date(ms));
  const acabou = ms >= new Date(fim ?? alvo).getTime();
  const avisado = useRef(false);

  useEffect(() => {
    if (acabou && !avisado.current) {
      avisado.current = true;
      aoTerminar?.();
    }
  }, [acabou, aoTerminar]);

  if (r.total === 0) {
    const aviso = acabou ? "Este encontro já terminou" : "Está acontecendo agora";
    // A linha costuma morar dentro de um <p>: ali outro <p> quebraria a hidratação.
    return formato === "linha" ? <span className={cx("font-semibold", className)}>{aviso}</span> : <p className={cx("text-secao", className)}>{aviso}</p>;
  }

  const falado = [r.dias && `${r.dias} ${plural(r.dias, "dia", "dias")}`, r.horas && `${r.horas} ${plural(r.horas, "hora", "horas")}`, `${r.minutos} ${plural(r.minutos, "minuto", "minutos")}`].filter(Boolean).join(", ");

  if (formato === "linha") {
    const texto =
      r.dias > 0
        ? `${plural(r.dias, "Falta", "Faltam")} ${r.dias} ${plural(r.dias, "dia", "dias")} e ${r.horas}h`
        : r.horas > 0
          ? `Faltam ${r.horas}h e ${r.minutos}min`
          : `Faltam ${r.minutos}min e ${r.segundos}s`;
    return <span className={cx("tabular-nums", className)}>{texto}</span>;
  }

  const partes = [
    { n: r.dias, rotulo: plural(r.dias, "dia", "dias") },
    { n: r.horas, rotulo: plural(r.horas, "hora", "horas") },
    { n: r.minutos, rotulo: "min" },
    { n: r.segundos, rotulo: "seg" },
  ];
  return (
    <div role="timer" aria-live="off" className={cx("@container", className)}>
      <span className="sr-only">Faltam {falado}.</span>
      <div aria-hidden className="grid max-w-md grid-cols-4">
        {partes.map((p, i) => (
          <div key={i} className={cx("flex flex-col", i > 0 && "border-l-[1.5px] border-linha pl-[clamp(0.5rem,4cqi,1.25rem)]")}>
            <span className="whitespace-nowrap text-[clamp(1.375rem,13cqi,3.25rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums">{String(p.n).padStart(2, "0")}</span>
            <span className="mt-1.5 whitespace-nowrap text-[min(0.9375rem,5.4cqi)] text-suave">{p.rotulo}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
