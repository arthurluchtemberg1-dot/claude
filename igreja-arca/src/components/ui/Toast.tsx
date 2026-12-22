"use client";

import { Check, CircleAlert, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx";

interface Aviso {
  id: number;
  tipo: "sucesso" | "erro";
  texto: string;
}
export interface Toast {
  sucesso: (texto: string) => void;
  erro: (texto: string) => void;
}

const Contexto = createContext<Toast | null>(null);

export function useToast(): Toast {
  const c = useContext(Contexto);
  if (!c) throw new Error("useToast precisa estar dentro de <Provedores>.");
  return c;
}

export function ProvedorToast({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const proximo = useRef(1);
  const caixa = useRef<HTMLDivElement>(null);

  const tirar = useCallback((id: number) => setAvisos((l) => l.filter((a) => a.id !== id)), []);
  const toast = useMemo<Toast>(() => {
    const por = (tipo: Aviso["tipo"], texto: string) => {
      const id = proximo.current++;
      setAvisos((l) => [...l.slice(-2), { id, tipo, texto }]);
      // Tempo de leitura generoso; erros ficam mais.
      window.setTimeout(() => tirar(id), Math.max(tipo === "erro" ? 9000 : 6000, texto.length * 90));
    };
    return { sucesso: (t) => por("sucesso", t), erro: (t) => por("erro", t) };
  }, [tirar]);

  // Popover manual: fica na camada superior, inclusive por cima de um <dialog> aberto.
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof el.showPopover !== "function") return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (avisos.length) el.showPopover();
  }, [avisos]);

  return (
    <Contexto value={toast}>
      {children}
      <div
        ref={caixa}
        popover="manual"
        role="region"
        aria-label="Mensagens"
        className="caixa-toast pointer-events-none fixed inset-auto bottom-[calc(var(--altura-barra)+env(safe-area-inset-bottom,0px)+0.75rem)] left-1/2 m-0 w-[min(28rem,calc(100vw-1.5rem))] -translate-x-1/2 border-0 bg-transparent p-0 lg:bottom-8"
      >
        <div className="flex flex-col gap-2">
          {avisos.map((a) => (
            <div key={a.id} role={a.tipo === "erro" ? "alert" : "status"} className={cx("pointer-events-auto flex animate-surgir items-center gap-3 rounded-[1.25rem] py-2 pl-4 pr-2 shadow-alta", a.tipo === "erro" ? "tom-claro border-[1.5px] border-alerta bg-branco" : "tom-escuro border border-dourado/45 bg-profundo")}>
              <span aria-hidden className={cx("flex size-7 shrink-0 items-center justify-center rounded-full", a.tipo === "erro" ? "text-alerta" : "bg-dourado text-profundo")}>
                {a.tipo === "erro" ? <CircleAlert className="size-6" /> : <Check className="size-4" strokeWidth={3} />}
              </span>
              <p className="flex-1 py-1.5 font-medium leading-snug">{a.texto}</p>
              <button type="button" aria-label="Fechar mensagem" onClick={() => tirar(a.id)} className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-areia/25">
                <X aria-hidden className="size-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </Contexto>
  );
}
