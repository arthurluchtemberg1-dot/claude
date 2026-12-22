"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";

export interface Aba {
  id: string;
  rotulo: string;
  /** Número pequeno ao lado do rótulo. Zero não aparece. */
  contagem?: number;
  conteudo: ReactNode;
}

/** Abas com teclado (setas, Home, End). Controladas com `ativa`/`aoMudar` ou soltas com `inicial`. */
export function Abas({ abas, rotulo, inicial, ativa, aoMudar, className }: { abas: Aba[]; /** Nome do conjunto para leitores de tela. */ rotulo: string; inicial?: string; ativa?: string; aoMudar?: (id: string) => void; className?: string }) {
  const base = useId();
  const [interna, setInterna] = useState(inicial ?? abas[0]?.id ?? "");
  const atual = ativa ?? interna;
  const lista = useRef<HTMLDivElement>(null);

  function mudar(id: string) {
    setInterna(id);
    aoMudar?.(id);
  }
  function tecla(e: KeyboardEvent) {
    const i = abas.findIndex((a) => a.id === atual);
    const alvo = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault();
    const n = (alvo + abas.length) % abas.length;
    const aba = abas[n];
    if (!aba) return;
    mudar(aba.id);
    lista.current?.querySelectorAll<HTMLElement>('[role="tab"]')[n]?.focus();
  }

  return (
    <div className={className}>
      <div ref={lista} role="tablist" aria-label={rotulo} onKeyDown={tecla} className="rolagem-oculta -mx-1 flex gap-1 overflow-x-auto border-b-[1.5px] border-linha px-1 pt-1">
        {abas.map((a) => {
          const sim = a.id === atual;
          return (
            <button
              key={a.id}
              type="button"
              role="tab"
              id={`${base}-${a.id}`}
              aria-selected={sim}
              aria-controls={`${base}-${a.id}-p`}
              tabIndex={sim ? 0 : -1}
              onClick={() => mudar(a.id)}
              className={cx("relative -mb-[1.5px] flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap border-b-[3px] px-4 font-semibold transition-colors", sim ? "border-current" : "border-transparent text-suave hover:text-current")}
            >
              {a.rotulo}
              {!!a.contagem && <span className="rounded-full bg-areia px-2 py-0.5 text-[0.8125rem] leading-tight tabular-nums text-profundo">{a.contagem}</span>}
            </button>
          );
        })}
      </div>
      {abas.map((a) => (
        <div key={a.id} role="tabpanel" id={`${base}-${a.id}-p`} aria-labelledby={`${base}-${a.id}`} tabIndex={0} hidden={a.id !== atual} className="pt-7 focus-visible:outline-offset-8">
          {a.id === atual && a.conteudo}
        </div>
      ))}
    </div>
  );
}

export interface OpcaoFiltro {
  valor: string;
  rotulo: string;
  contagem?: number;
  /** Com href o filtro vira link (o endereço guarda a escolha). */
  href?: string;
}

/** Filtros em pílulas. Use href para filtrar pela URL ou aoMudar para filtrar na tela. */
export function Filtros({ opcoes, valor, aoMudar, rotulo, className }: { opcoes: OpcaoFiltro[]; valor: string; aoMudar?: (valor: string) => void; rotulo: string; className?: string }) {
  return (
    <div role="group" aria-label={rotulo} className={cx("rolagem-oculta -mx-[clamp(1.125rem,4.5vw,3rem)] flex gap-2 overflow-x-auto px-[clamp(1.125rem,4.5vw,3rem)] py-1.5 lg:mx-0 lg:flex-wrap lg:px-0", className)}>
      {opcoes.map((o) => {
        const sim = o.valor === valor;
        const classes = cx("inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4.5 text-[0.9375rem] font-semibold transition-colors", sim ? "bg-marrom text-creme" : "bg-bege/70 text-profundo hover:bg-areia");
        const miolo = (
          <>
            {o.rotulo}
            {!!o.contagem && <span className={cx("text-[0.8125rem] tabular-nums", sim ? "text-areia" : "text-[#5d4634]")}>{o.contagem}</span>}
          </>
        );
        return o.href ? (
          <Link key={o.valor} href={o.href} scroll={false} aria-current={sim ? "true" : undefined} className={classes}>
            {miolo}
          </Link>
        ) : (
          <button key={o.valor} type="button" aria-pressed={sim} onClick={() => aoMudar?.(o.valor)} className={classes}>
            {miolo}
          </button>
        );
      })}
    </div>
  );
}
