import { notFound } from "next/navigation";
import { EquipeMinisterio } from "@/components/admin/EquipeMinisterio";
import { FormularioMinisterio } from "@/components/admin/FormularioMinisterio";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { listarUsuarios } from "@/server/admin";
import { exigirPapelNaPagina } from "@/server/sessao";
import { listarEquipe, obterMinisterio } from "@/server/servir";

export const metadata = { title: "Editar ministério" };

export default async function EditarMinisterio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const eu = await exigirPapelNaPagina("admin", `/admin/ministerios/${id}`);
  const m = await obterMinisterio(id);
  if (!m) notFound();
  const [equipe, { itens }] = await Promise.all([listarEquipe(eu, id), listarUsuarios(eu, { porPagina: 5000 })]);
  const pessoas = itens
    .filter((u) => u.ativo && !u.exemplo)
    .map((u) => ({ id: u.id, nome: u.nome, email: u.email }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  return (
    <Area>
      <CabecalhoAdmin titulo={m.nome} texto={m.ativo ? "O que você mudar aqui aparece nas páginas Servir e Organização." : "Este ministério está escondido do app."} />
      <div className="grid items-start gap-x-16 gap-y-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
        <FormularioMinisterio m={m} />
        <section id="equipe" aria-labelledby="equipe-titulo" className="arco-baixo scroll-mt-24 bg-bege/60 px-5 pb-7 pt-14 max-xl:order-first sm:px-8 xl:sticky xl:top-10">
          <h2 id="equipe-titulo" className="mb-4 text-center text-secao text-marrom">
            A equipe
          </h2>
          <EquipeMinisterio ministerioId={id} nome={m.nome} equipe={equipe} pessoas={pessoas} />
        </section>
      </div>
    </Area>
  );
}
