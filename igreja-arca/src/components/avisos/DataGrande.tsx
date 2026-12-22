import { cx } from "@/components/ui/cx";
import { DIAS_SEMANA_CURTOS, MESES_CURTOS, partesSP } from "@/lib/tempo";

/** O dia em destaque, como em um calendário de parede. A data por extenso fica no texto ao lado. */
export function DataGrande({ quando, className }: { quando: Date; className?: string }) {
  const p = partesSP(quando);
  return (
    <span aria-hidden className={cx("flex w-[4.75rem] shrink-0 flex-col items-center leading-none sm:w-24", className)}>
      <span className="text-[0.9375rem] font-semibold">{DIAS_SEMANA_CURTOS[p.diaSemana]}</span>
      <span className="mt-1 text-[3.25rem] font-extrabold tracking-[-0.06em] tabular-nums sm:text-[4.25rem]">{p.dia}</span>
      <span className="mt-1 text-[0.9375rem] font-semibold">{MESES_CURTOS[p.mes - 1]}</span>
    </span>
  );
}
