import { ListChecks } from "lucide-react";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { LinhaTarefa, NovaTarefa } from "@/components/admin/Tarefas";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { dataSP, diaSemanaDaData, somarDias } from "@/lib/tempo";
import { listarTarefas, possiveisResponsaveis, prazoSugerido, type Tarefa } from "@/server/organizacao";
import { exigirPapelNaPagina } from "@/server/sessao";
import { listarMinisterios } from "@/server/servir";

export const metadata = { title: "Tarefas da semana" };

export default async function Tarefas() {
  const eu = await exigirPapelNaPagina("admin", "/admin/tarefas");
  const [{ abertas, concluidas }, pessoas, ministerios] = await Promise.all([listarTarefas(eu), possiveisResponsaveis(eu), listarMinisterios()]);
  const opcoes = { pessoas, ministerios: ministerios.map((m) => ({ id: m.id, nome: m.nome })), prazoSugerido: prazoSugerido() };
  const hoje = dataSP(new Date());
  // A semana da casa termina no domingo.
  const domingo = somarDias(hoje, (7 - diaSemanaDaData(hoje)) % 7);
  const grupos: [string, Tarefa[]][] = [
    ["Passaram do prazo", abertas.filter((t) => t.atrasada)],
    ["Até domingo", abertas.filter((t) => !t.atrasada && t.prazo && t.prazo <= domingo)],
    ["Mais para a frente", abertas.filter((t) => t.prazo && t.prazo > domingo)],
    ["Sem data", abertas.filter((t) => !t.prazo)],
  ];
  return (
    <Area estreita>
      <CabecalhoAdmin titulo="Tarefas da semana" texto="O que falta para a casa ficar pronta. Quem recebe uma tarefa é avisado no app." acao={<NovaTarefa opcoes={opcoes} />} />
      {abertas.length === 0 && <EstadoVazio icone={ListChecks} titulo="Casa arrumada" texto="Nenhuma tarefa em aberto. Lembrou de algo para o próximo culto? Anote aqui." />}
      {grupos.map(
        ([titulo, lista]) =>
          lista.length > 0 && (
            <section key={titulo} className="mb-10">
              <h2 className="mb-3 text-cartao text-marrom">{titulo}</h2>
              <ul>
                {lista.map((t) => (
                  <LinhaTarefa key={t.id} tarefa={t} opcoes={opcoes} />
                ))}
              </ul>
            </section>
          ),
      )}
      {concluidas.length > 0 && (
        <details className="group mt-6 rounded-cartao bg-bege/60 px-5 py-2 sm:px-7">
          <summary className="flex min-h-12 items-center font-semibold text-marrom">Feitas nos últimos 14 dias ({concluidas.length})</summary>
          <ul className="pb-4 pt-2">
            {concluidas.map((t) => (
              <LinhaTarefa key={t.id} tarefa={t} opcoes={opcoes} />
            ))}
          </ul>
        </details>
      )}
    </Area>
  );
}
