import { FormularioMinisterio } from "@/components/admin/FormularioMinisterio";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Criar ministério" };

export default async function NovoMinisterio() {
  await exigirPapelNaPagina("admin", "/admin/ministerios/novo");
  return (
    <Area>
      <CabecalhoAdmin titulo="Um novo lugar para servir" texto="Só o nome é obrigatório. O resto você completa quando quiser." />
      <FormularioMinisterio />
    </Area>
  );
}
