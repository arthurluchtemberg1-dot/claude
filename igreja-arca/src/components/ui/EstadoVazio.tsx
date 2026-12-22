import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "./cx";

/** Quando ainda não há nada: diga o que cabe ali e ofereça o próximo passo. */
export function EstadoVazio({ icone: Icone, titulo, texto, acao, className }: { icone: LucideIcon; titulo: string; texto?: ReactNode; acao?: ReactNode; className?: string }) {
  return (
    <div className={cx("mx-auto flex max-w-lg flex-col items-center px-4 py-10 text-center", className)}>
      <span aria-hidden className="flex h-24 w-20 items-end justify-center rounded-t-full rounded-b-2xl bg-bege pb-5 text-marrom">
        <Icone className="size-8" strokeWidth={1.5} />
      </span>
      <p className="mt-6 text-secao text-marrom">{titulo}</p>
      {texto && <p className="mt-2.5 max-w-[42ch] text-suave">{texto}</p>}
      {acao && <div className="mt-6 flex flex-wrap justify-center gap-3">{acao}</div>}
    </div>
  );
}
