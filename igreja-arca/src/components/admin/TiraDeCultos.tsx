"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { cx } from "@/components/ui/cx";
import { analisarData, dataSP, DIAS_SEMANA_CURTOS, diaSemanaDaData, formatarDataLonga, formatarHora, MESES_CURTOS, somarDias } from "@/lib/tempo";

export interface CultoNaTira {
  cultoId: string;
  nome: string;
  hora: string;
  data: string;
  /** Número grande embaixo do nome, ex.: "12 pessoas". */
  resumo: string;
}

/** Os próximos cultos como portas: escolha uma e a tela mostra aquele dia. */
export function TiraDeCultos({ itens, cultoId, data, base }: { itens: CultoNaTira[]; cultoId: string; data: string; base: string }) {
  const nav = useRef<HTMLElement>(null);
  // Quem chega por um link vê logo a porta escolhida, mesmo que ela esteja fora da tela.
  useEffect(() => {
    const n = nav.current;
    const alvo = n?.querySelector<HTMLElement>('[aria-current="true"]')?.closest("li");
    if (n && alvo) n.scrollLeft = alvo.offsetLeft - n.clientWidth / 2 + alvo.offsetWidth / 2;
  }, [cultoId, data]);
  return (
    <nav ref={nav} aria-label="Escolha o culto" className="rolagem-oculta relative -mx-[clamp(1.125rem,4.5vw,3rem)] overflow-x-auto px-[clamp(1.125rem,4.5vw,3rem)] py-1.5">
      <ul className="flex gap-3">
        {itens.map((i) => {
          const sim = i.cultoId === cultoId && i.data === data;
          const d = analisarData(i.data);
          return (
            <li key={`${i.cultoId}-${i.data}`} className="arco-caixa w-32 shrink-0 fonte-maior:w-36">
              <Link href={`${base}?culto=${i.cultoId}&data=${i.data}`} scroll={false} aria-current={sim ? "true" : undefined} className={cx("arco flex h-full flex-col items-center px-3 pb-4 pt-7 text-center leading-tight transition-colors", sim ? "tom-escuro bg-marrom" : "bg-bege/75 hover:bg-areia")}>
                <span className="text-[0.875rem] font-semibold">{DIAS_SEMANA_CURTOS[diaSemanaDaData(i.data)]}</span>
                <span className="mt-0.5 text-[2.5rem] font-extrabold leading-none tracking-[-0.05em] tabular-nums">{d?.dia}</span>
                <span className="text-[0.875rem]">{d && MESES_CURTOS[d.mes - 1]}</span>
                <span className="mt-2.5 text-[0.875rem] font-semibold">
                  {i.nome}, {formatarHora(i.hora)}
                </span>
                <span className={cx("mt-auto pt-2 text-[0.875rem]", sim ? "text-areia" : "text-marrom")}>{i.resumo}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Uma semana para trás ou para a frente no mesmo culto. */
export function TrocarSemana({ cultoId, data, base, minimo, agora }: { cultoId: string; data: string; base: string; /** Não volta antes desta data. */ minimo?: string; agora: Date }) {
  const antes = somarDias(data, -7);
  const depois = somarDias(data, 7);
  const classe = "inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-campo px-4 text-[0.9375rem] font-semibold transition-colors hover:bg-bege";
  const limite = somarDias(dataSP(agora), 60);
  return (
    <div className="flex flex-wrap gap-2">
      {(!minimo || antes >= minimo) && (
        <Link href={`${base}?culto=${cultoId}&data=${antes}`} scroll={false} className={classe}>
          <ChevronLeft aria-hidden className="size-5" /> Semana anterior
          <span className="sr-only">, {formatarDataLonga(antes)}</span>
        </Link>
      )}
      {depois <= limite && (
        <Link href={`${base}?culto=${cultoId}&data=${depois}`} scroll={false} className={classe}>
          Próxima semana <ChevronRight aria-hidden className="size-5" />
          <span className="sr-only">, {formatarDataLonga(depois)}</span>
        </Link>
      )}
    </div>
  );
}
