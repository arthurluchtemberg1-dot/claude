import { FormularioAviso } from "@/components/admin/avisos/FormularioAviso";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Escrever um aviso" };

export default async function NovoAviso() {
  await exigirPapelNaPagina("admin", "/admin/avisos/novo");
  return (
    <Area>
      <CabecalhoAdmin titulo="O que a família precisa saber?" />
      <FormularioAviso />
    </Area>
  );
}
