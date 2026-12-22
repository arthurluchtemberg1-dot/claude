import { cx } from "@/components/ui/cx";
import { analisarData, diaSemanaDaData, DIAS_SEMANA_CURTOS, MESES_CURTOS } from "@/lib/tempo";

/** Data em forma de porta: dia da semana, número e mês. Decorativa: escreva a data por extenso ao lado. */
export function DataPorta({ data, tom = "bege" }: { data: string; tom?: "bege" | "claro" }) {
  const d = analisarData(data);
  if (!d) return null;
  return (
    <span aria-hidden className={cx("flex h-[5.75rem] w-[4.25rem] shrink-0 flex-col items-center justify-end rounded-t-full rounded-b-2xl pb-2 leading-none", tom === "claro" ? "bg-creme text-profundo" : "bg-bege text-marrom")}>
      <span className="text-[0.8125rem] font-semibold">{DIAS_SEMANA_CURTOS[diaSemanaDaData(data)]}</span>
      <span className="my-0.5 text-[1.75rem] font-extrabold tracking-[-0.04em]">{d.dia}</span>
      <span className="text-[0.8125rem] font-semibold">{MESES_CURTOS[d.mes - 1]}</span>
    </span>
  );
}
