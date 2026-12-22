"use client";

import Link from "next/link";
import { useProximoEntre } from "@/components/cultos/useProxima";
import { cx } from "@/components/ui/cx";
import { Secao } from "@/components/ui/Texto";
import { analisarHora, formatarDataCurta, formatarHora, nomeDiaSemana, proximaOcorrencia, quandoRelativo } from "@/lib/tempo";
import e from "./inicio.module.css";
import type { CultoDaSemana } from "./ProximoNaHome";

function ceuDaHora(hora: string): "madrugada" | "manha" | "tarde" | "noite" {
  const h = analisarHora(hora).hora;
  if (h >= 4 && h < 7) return "madrugada";
  if (h >= 7 && h < 15) return "manha";
  if (h >= 15 && h < 19) return "tarde";
  return "noite";
}

/** Os cultos como janelas da casa: cada uma mostra o céu da sua hora. */
export function Semana({ cultos, agora }: { cultos: CultoDaSemana[]; agora: Date }) {
  const p = useProximoEntre(cultos, agora);
  if (!p) return null;
  const relogio = new Date(p.ms);
  const daSemana = [...cultos].sort((a, b) => ((a.diaSemana + 6) % 7) - ((b.diaSemana + 6) % 7) || a.hora.localeCompare(b.hora));
  return (
    <Secao id="semana" titulo="A semana inteira tem casa aberta" texto="Antes do sol nascer, no meio da semana ou no domingo com todo mundo. Qual combina com você?">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-7 lg:grid-cols-4 lg:items-end">
        {daSemana.map((c, i) => {
          const oc = proximaOcorrencia(c, relogio);
          const ceu = ceuDaHora(c.hora);
          const noitesAntes = daSemana.slice(0, i).filter((x) => ceuDaHora(x.hora) === "noite").length;
          const proximo = c.id === p.culto.id;
          const relativo = quandoRelativo(oc.data, relogio);
          const data = relativo === "hoje" || relativo === "amanhã" ? relativo : formatarDataCurta(oc.data);
          const vou = c.presencas.some((x) => x.data === oc.data);
          return (
            <li key={c.id} className={cx("ao-rolar", i % 2 === 1 && "max-lg:mt-8 max-lg:-mb-8")}>
              <Link href={`/cultos#${c.id}`} className={cx(e.janela, "group block rounded-t-full rounded-b-2xl")}>
                <span aria-hidden className="arco-caixa block">
                  <span className={cx("arco block w-full [--pe-do-arco:1.25rem]", e.ceu, e[ceu], ceu === "noite" && noitesAntes % 2 === 1 && e.outra, i % 2 === 1 ? "aspect-[4/5] lg:aspect-[4/6]" : "aspect-[4/5] lg:aspect-[4/5]")}>
                    <span className={e.estrelas} />
                    <span className={e.astro} />
                  </span>
                </span>
                <span className="mt-5 block text-[clamp(2.25rem,1.3rem+3.6vw,3.75rem)] font-extrabold leading-[0.9] tracking-[-0.065em] text-marrom tabular-nums">{formatarHora(c.hora)}</span>
                <span className="mt-2.5 block font-bold leading-snug">{nomeDiaSemana(c.diaSemana)}</span>
                <span className="block leading-snug underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors group-hover:decoration-dourado">{c.nome}</span>
                <span className={cx("mt-1.5 block text-[0.9375rem] leading-snug", proximo || vou ? "font-semibold text-marrom" : "text-suave")}>
                  {vou ? "Você vai" : proximo ? (oc.emAndamento ? "Acontecendo agora" : "É o próximo") : "Próximo"}
                  {!oc.emAndamento && `: ${data}`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Secao>
  );
}
