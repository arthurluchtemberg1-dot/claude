"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** No celular os filtros rolam de lado: traz o escolhido para a vista quando a página abre já filtrada. */
export function MostrarAtivo({ children, className }: { children: ReactNode; className?: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ativo = caixa.current?.querySelector<HTMLElement>('[aria-current="true"]');
    const trilho = ativo?.parentElement;
    if (!ativo || !trilho || trilho.scrollWidth <= trilho.clientWidth) return;
    trilho.scrollLeft += ativo.getBoundingClientRect().left - trilho.getBoundingClientRect().left - 24;
  }, []);
  return (
    <div ref={caixa} className={className}>
      {children}
    </div>
  );
}
