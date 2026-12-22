"use client";

import { ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/ui/cx";

/** Painel que abre abaixo de um botão (menu do topo no desktop). Fecha com Esc, clique fora e ao navegar. */
export function Suspenso({ gatilho, seta, classeBotao, classePainel, children }: { /** O texto daqui (visível ou sr-only) é o nome do botão. */ gatilho: ReactNode; seta?: boolean; classeBotao?: string; classePainel?: string; children: ReactNode }) {
  const caminho = usePathname();
  // Guardamos em que tela foi aberto: ao navegar, ele se fecha sozinho.
  const [abertoEm, setAbertoEm] = useState<string | null>(null);
  const aberto = abertoEm === caminho;
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: Event) => {
      if (!raiz.current?.contains(e.target as Node)) setAbertoEm(null);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAbertoEm(null);
      botao.current?.focus();
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("focusin", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="relative">
      <button ref={botao} type="button" aria-expanded={aberto} aria-controls={id} onClick={() => setAbertoEm(aberto ? null : caminho)} className={classeBotao}>
        {gatilho}
        {seta && <ChevronDown aria-hidden className={cx("size-4 transition-transform", aberto && "rotate-180")} />}
      </button>
      <div
        id={id}
        hidden={!aberto}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setAbertoEm(null);
        }}
        className={cx("tom-claro absolute right-0 top-[calc(100%+0.75rem)] w-80 animate-surgir rounded-cartao border border-bege bg-branco p-2.5 shadow-alta", classePainel)}
      >
        {children}
      </div>
    </div>
  );
}
