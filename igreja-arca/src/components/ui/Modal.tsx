"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { BotaoIcone } from "./Botao";
import { cx } from "./cx";

export interface ModalProps {
  aberto: boolean;
  aoFechar: () => void;
  titulo: ReactNode;
  /** Frase curta abaixo do título. */
  texto?: ReactNode;
  tamanho?: "pequeno" | "medio" | "grande";
  /** Impede fechar por Esc/fundo (ex.: enquanto envia). */
  travado?: boolean;
  /** Botões fixos no rodapé. */
  acoes?: ReactNode;
  children?: ReactNode;
}

const LARGURAS = { pequeno: "sm:max-w-md", medio: "sm:max-w-xl", grande: "sm:max-w-3xl" } as const;

/** Usa <dialog> nativo: prende o foco, fecha com Esc e devolve o foco a quem abriu. */
export function Modal({ aberto, aoFechar, titulo, texto, tamanho = "medio", travado, acoes, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d || !aberto) return;
    const antes = document.activeElement;
    if (!d.open) d.showModal();
    return () => {
      d.close();
      if (antes instanceof HTMLElement && antes.isConnected) antes.focus();
    };
  }, [aberto]);

  if (!aberto) return null;
  return (
    <dialog
      ref={ref}
      className={cx("janela", LARGURAS[tamanho])}
      aria-labelledby={`${id}-t`}
      aria-describedby={texto ? `${id}-d` : undefined}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (!travado) aoFechar();
      }}
      onMouseDown={(e) => {
        // Só o fundo é o próprio <dialog>; o miolo é filho dele.
        if (e.target === e.currentTarget && !travado) aoFechar();
      }}
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="relative px-14 pb-2 pt-10 text-center sm:px-16 sm:pt-12">
          <h2 id={`${id}-t`} tabIndex={-1} autoFocus className="mx-auto max-w-[24ch] text-secao text-marrom outline-none">
            {titulo}
          </h2>
          {texto && (
            <p id={`${id}-d`} className="mx-auto mt-2.5 max-w-[44ch] text-suave">
              {texto}
            </p>
          )}
          {!travado && <BotaoIcone icone={X} rotulo="Fechar" onClick={aoFechar} className="absolute! right-3 top-7 text-marrom sm:right-4" />}
        </div>
        {children && <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4 sm:px-9">{children}</div>}
        {acoes && <div className="flex flex-col-reverse gap-2.5 px-6 pt-3 sm:flex-row sm:justify-center sm:px-9">{acoes}</div>}
        <div className="shrink-0 pb-seguro">
          <div className="h-6 sm:h-8" />
        </div>
      </div>
    </dialog>
  );
}
