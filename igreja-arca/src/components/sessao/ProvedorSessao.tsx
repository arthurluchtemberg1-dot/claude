"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Papel } from "@/lib/dominio";

/** O mínimo sobre quem está usando o app. A autorização de verdade é sempre no servidor. */
export interface Sessao {
  nome: string;
  papel: Papel;
  /** URL pronta da foto, ou null. */
  foto: string | null;
}

const Contexto = createContext<Sessao | null>(null);

/** null = visitante sem conta. */
export function useSessao(): Sessao | null {
  return useContext(Contexto);
}

export function ProvedorSessao({ sessao, children }: { sessao: Sessao | null; children: ReactNode }) {
  return <Contexto value={sessao}>{children}</Contexto>;
}
