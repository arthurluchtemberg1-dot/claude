"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Botao } from "./Botao";
import { Modal } from "./Modal";

export interface PedidoConfirmacao {
  titulo: string;
  texto?: string;
  confirmar?: string;
  cancelar?: string;
  /** Usa o botão de ação destrutiva. */
  perigo?: boolean;
}

const Contexto = createContext<((p: PedidoConfirmacao) => Promise<boolean>) | null>(null);

/** `const confirmar = useConfirmar(); if (await confirmar({ titulo })) { ... }` */
export function useConfirmar() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useConfirmar precisa estar dentro de <Provedores>.");
  return c;
}

export function ProvedorConfirmacao({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<PedidoConfirmacao | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const responder = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setPedido(null);
  }, []);
  const perguntar = useCallback((p: PedidoConfirmacao) => {
    resolver.current?.(false);
    setPedido(p);
    return new Promise<boolean>((r) => {
      resolver.current = r;
    });
  }, []);

  return (
    <Contexto value={perguntar}>
      {children}
      <Modal
        aberto={!!pedido}
        aoFechar={() => responder(false)}
        titulo={pedido?.titulo ?? ""}
        texto={pedido?.texto}
        tamanho="pequeno"
        acoes={
          <>
            <Botao variante="contorno" onClick={() => responder(false)}>
              {pedido?.cancelar ?? "Voltar"}
            </Botao>
            <Botao variante={pedido?.perigo ? "perigo" : "primario"} onClick={() => responder(true)}>
              {pedido?.confirmar ?? "Confirmar"}
            </Botao>
          </>
        }
      />
    </Contexto>
  );
}
