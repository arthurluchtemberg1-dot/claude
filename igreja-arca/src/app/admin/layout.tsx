import type { ReactNode } from "react";
import { CascaAdmin } from "@/components/admin/CascaAdmin";
import { filaDoPainel } from "@/components/admin/dados";
import { pendenciasDaFila } from "@/components/admin/fila";
import { SessaoServidor } from "@/components/sessao/SessaoServidor";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Painel da liderança", robots: { index: false, follow: false } };

/** A porta do painel. Cada página confere o papel de novo antes de buscar qualquer dado. */
export default async function LayoutAdmin({ children }: { children: ReactNode }) {
  await exigirPapelNaPagina("admin", "/admin");
  const pendencias = pendenciasDaFila(await filaDoPainel());
  return (
    <SessaoServidor>
      <CascaAdmin pendencias={pendencias}>
        {children}
      </CascaAdmin>
    </SessaoServidor>
  );
}
