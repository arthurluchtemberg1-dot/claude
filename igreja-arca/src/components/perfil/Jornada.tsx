import { Check } from "lucide-react";
import { cx } from "@/components/ui/cx";
import type { EtapaJornada } from "@/server/perfil";

const TEXTOS: Record<EtapaJornada["etapa"], string> = {
  visitante: "Você chegou, e a porta estava aberta.",
  membro: "Esta casa é sua. A liderança confirma este passo com você.",
  voluntario: "Você ajuda a cuidar de quem chega.",
};
const ALTURAS = ["h-24 sm:h-36", "h-36 sm:h-52", "h-48 sm:h-68"] as const;

/** Três portas que crescem: visitante, membro, voluntário. */
export function Jornada({ etapas }: { etapas: EtapaJornada[] }) {
  return (
    <ol className="grid grid-cols-3 items-end gap-3 sm:gap-6">
      {etapas.map((e, i) => (
        <li key={e.etapa} aria-current={e.atual ? "step" : undefined} className="flex h-full flex-col">
          <div className="mt-auto">
            <span aria-hidden className={cx("flex items-end justify-center rounded-t-full rounded-b-2xl pb-4 sm:pb-7", ALTURAS[i], e.atual ? "bg-marrom text-creme" : e.alcancada ? "bg-areia text-marrom" : "border-2 border-dashed border-campo/60")}>
              {e.alcancada && <Check className="size-6 sm:size-8" strokeWidth={2.6} />}
            </span>
          </div>
          <div className="mt-3 sm:min-h-24">
            <h3 className="text-[min(1rem,4.3vw)] font-bold tracking-[-0.03em] text-marrom sm:text-secao">{e.titulo}</h3>
            {e.atual && <p className="text-[0.9375rem] font-semibold leading-snug">Você está aqui</p>}
            <p className="mt-1 text-[0.9375rem] leading-snug max-sm:hidden">{TEXTOS[e.etapa]}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
