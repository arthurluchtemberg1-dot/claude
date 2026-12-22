import type { ReactNode } from "react";
import { SessaoServidor } from "@/components/sessao/SessaoServidor";
import { contarNaoLidas } from "@/server/notificacoes";
import { atorAtual } from "@/server/sessao";
import { BarraInferior } from "./BarraInferior";
import { Rodape } from "./Rodape";
import { Topo } from "./Topo";

/** Topo, conteúdo, rodapé e barra inferior das telas públicas e da pessoa. */
export async function Casca({ children }: { children: ReactNode }) {
  const naoLidas = await contarNaoLidas(await atorAtual());
  return (
    <SessaoServidor>
      <Topo naoLidas={naoLidas} />
      <main id="conteudo" tabIndex={-1} className="conteudo min-h-[70svh] outline-none">
        {children}
      </main>
      <Rodape />
      <BarraInferior />
    </SessaoServidor>
  );
}
