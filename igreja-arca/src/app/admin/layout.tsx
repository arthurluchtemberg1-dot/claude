import type { ReactNode } from "react";
import { CascaAdmin } from "@/components/admin/CascaAdmin";
import { numerosDoPainel } from "@/components/admin/dados";
import { SessaoServidor } from "@/components/sessao/SessaoServidor";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Painel da liderança", robots: { index: false, follow: false } };

/** A porta do painel. Cada página confere o papel de novo antes de buscar qualquer dado. */
export default async function LayoutAdmin({ children }: { children: ReactNode }) {
  await exigirPapelNaPagina("admin", "/admin");
  const n = await numerosDoPainel();
  return (
    <SessaoServidor>
      <CascaAdmin
        pendencias={{
          testemunhos: n.testemunhosPendentes,
          comentarios: n.comentariosPendentes,
          candidaturas: n.candidaturasAbertas,
          solicitacoes: n.interessadosBatismo + n.interessadosMembresia + n.outrasSolicitacoes,
          senhas: n.pedidosDeSenha,
        }}
      >
        {children}
      </CascaAdmin>
    </SessaoServidor>
  );
}
