import { ClipboardList } from "lucide-react";
import type { Busca } from "@/components/admin/dados";
import { EquipeEscala } from "@/components/admin/MontarEscala";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { TiraDeCultos } from "@/components/admin/TiraDeCultos";
import { LinkBotao } from "@/components/ui/Botao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { formatarDataLonga, formatarHora } from "@/lib/tempo";
import { exigirPapelNaPagina } from "@/server/sessao";
import { listarEquipe, listarEscalas } from "@/server/servir";

export const metadata = { title: "Escalas" };

export default async function Escalas({ searchParams }: { searchParams: Busca }) {
  const eu = await exigirPapelNaPagina("admin", "/admin/escalas");
  const b = await searchParams;
  const escalas = await listarEscalas(eu, 4);
  const atual = escalas.find((e) => e.culto.id === b.culto && e.ocorrencia.data === b.data) ?? escalas.find((e) => e.culto.id === b.culto) ?? escalas[0];
  if (!atual) {
    return (
      <Area>
        <CabecalhoAdmin titulo="Escalas" />
        <EstadoVazio icone={ClipboardList} titulo="Nenhum culto está ativo" texto="Com os horários no lugar, dá para montar a escala de cada dia." acao={<LinkBotao href="/admin/configuracoes#cultos">Ver os horários</LinkBotao>} />
      </Area>
    );
  }
  const equipes = await Promise.all(
    atual.equipes.map(async (q) => {
      const equipe = await listarEquipe(eu, q.ministerio.id);
      return { ministerioId: q.ministerio.id, nome: q.ministerio.nome, pessoas: q.pessoas, tamanhoEquipe: equipe.length, livres: equipe.filter((p) => !q.pessoas.some((x) => x.usuarioId === p.usuarioId)).map((p) => ({ id: p.usuarioId, nome: p.nome })) };
    }),
  );
  const { culto, ocorrencia } = atual;
  const todos = equipes.flatMap((q) => q.pessoas);
  const conta = (s: string) => todos.filter((p) => p.status === s).length;
  const quando = `${culto.nome}, ${formatarDataLonga(ocorrencia.data)}, às ${formatarHora(culto.hora)}`;

  return (
    <Area>
      <CabecalhoAdmin titulo="Escalas" texto="Escolha o culto e coloque cada pessoa no seu lugar. Quem for escalado recebe o convite no app." />
      <TiraDeCultos
        base="/admin/escalas"
        cultoId={culto.id}
        data={ocorrencia.data}
        itens={escalas.map((e) => {
          const n = e.equipes.reduce((s, q) => s + q.total, 0);
          return { cultoId: e.culto.id, nome: e.culto.nome, hora: e.culto.hora, data: e.ocorrencia.data, resumo: n === 0 ? "Sem escala" : `${n} na escala` };
        })}
      />
      <div className="mb-6 mt-10">
        <h2 className="text-secao text-marrom">{culto.nome}</h2>
        <p className="mt-1.5 text-guia">
          {formatarDataLonga(ocorrencia.data)}, às {formatarHora(culto.hora)}
        </p>
        <p className="mt-1 text-suave">
          {todos.length === 0 ? "Ninguém na escala ainda." : [`${conta("confirmada")} ${conta("confirmada") === 1 ? "confirmou" : "confirmaram"}`, conta("pendente") ? `${conta("pendente")} sem responder` : "", conta("recusada") ? `${conta("recusada")} não ${conta("recusada") === 1 ? "vai" : "vão"} poder` : ""].filter(Boolean).join(", ")}
        </p>
      </div>
      {equipes.length === 0 ? (
        <EstadoVazio icone={ClipboardList} titulo="Nenhum ministério entra na escala" texto="Marque nos ministérios quais deles servem durante os cultos." acao={<LinkBotao href="/admin/ministerios">Ver os ministérios</LinkBotao>} />
      ) : (
        equipes.map((q) => <EquipeEscala key={`${q.ministerioId}-${culto.id}-${ocorrencia.data}`} equipe={q} cultoId={culto.id} data={ocorrencia.data} quando={quando} />)
      )}
    </Area>
  );
}
