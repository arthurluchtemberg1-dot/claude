import type { ReactNode } from "react";
import { urlFoto } from "@/lib/caminho";
import { atorAtual } from "@/server/sessao";
import { ProvedorSessao } from "./ProvedorSessao";

/** Lê a sessão no servidor e entrega a useSessao(). Já está em (site), (conta) e admin. */
export async function SessaoServidor({ children }: { children: ReactNode }) {
  const eu = await atorAtual();
  return <ProvedorSessao sessao={eu && { nome: eu.nome, papel: eu.papel, foto: urlFoto(eu.fotoId) }}>{children}</ProvedorSessao>;
}
