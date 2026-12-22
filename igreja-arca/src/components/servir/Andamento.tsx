import { Check } from "lucide-react";
import { cx } from "@/components/ui/cx";

/** O caminho de um pedido em pequenas portas: as que já passaram ficam cheias, a atual fica aberta. */
export function Andamento({ etapas, atual, rotulo, className }: { etapas: readonly string[]; /** Índice da etapa em que o pedido está. */ atual: number; rotulo: string; className?: string }) {
  const ultima = etapas.length - 1;
  return (
    <ol aria-label={rotulo} className={cx("grid auto-cols-fr grid-flow-col", className)}>
      {etapas.map((etapa, i) => {
        const feita = i < atual || (i === atual && i === ultima);
        const aqui = i === atual;
        return (
          <li key={etapa} aria-current={aqui ? "step" : undefined} className="relative flex flex-col items-start pr-2">
            {i < ultima && <span aria-hidden className={cx("absolute bottom-[calc(100%-2.5rem)] left-8 right-0 h-0 border-b-[1.5px]", i < atual ? "border-current" : "border-dashed border-dourado")} />}
            <span
              aria-hidden
              className={cx(
                "flex h-10 w-8 items-center justify-center rounded-t-full border-[1.5px] border-current",
                feita && "border-marrom bg-marrom text-creme",
                aqui && !feita && "bg-areia text-profundo",
                !feita && !aqui && "border-dourado/70",
              )}
            >
              {feita ? <Check className="size-4" strokeWidth={3} /> : aqui ? <span className="size-2 rounded-full bg-profundo" /> : null}
            </span>
            <span className={cx("mt-2 text-[0.9375rem] leading-tight", aqui ? "font-bold" : "text-suave")}>
              {etapa}
              {feita && !aqui && <span className="sr-only"> (feito)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
