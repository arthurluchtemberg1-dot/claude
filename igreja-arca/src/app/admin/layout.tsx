import type { ReactNode } from "react";
import { SessaoServidor } from "@/components/sessao/SessaoServidor";
import { exigirPapelNaPagina } from "@/server/sessao";

/** PROVISÓRIO (agente D): cada página do painel também precisa conferir o papel. */
export default async function LayoutAdmin({ children }: { children: ReactNode }) {
  await exigirPapelNaPagina("admin", "/admin");
  return (
    <SessaoServidor>
      <main id="conteudo" tabIndex={-1} className="min-h-dvh outline-none">
        {children}
      </main>
    </SessaoServidor>
  );
}
