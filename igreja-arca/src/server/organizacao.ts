import "server-only";
import { z } from "zod";
import { novoId, q, um } from "@/lib/db";
import { temPapel, type CategoriaAviso } from "@/lib/dominio";
import { analisarData, dataSP, instanteDe, ocorrenciaNaData, semanasDoMes, somarDias } from "@/lib/tempo";
import { exigirAtor, exigirPapelDe, type Ator } from "./auth";
import { listarCultos } from "./cultos";
import { erros, validar, v } from "./erros";
import { notificar } from "./notificacoes";

// ---------- Calendário mensal ----------

export interface ItemCalendario {
  tipo: "culto" | "evento";
  id: string;
  titulo: string;
  inicio: Date;
  link: string;
  categoria: CategoriaAviso | null;
}
export interface DiaCalendario {
  data: string;
  hoje: boolean;
  itens: ItemCalendario[];
}
export interface MesCalendario {
  ano: number;
  mes: number; // 1-12
  /** Semanas de domingo a sábado; null fora do mês. */
  semanas: (DiaCalendario | null)[][];
  anterior: { ano: number; mes: number };
  proximo: { ano: number; mes: number };
}

export async function calendarioDoMes(ano: number, mes: number, agora: Date = new Date()): Promise<MesCalendario> {
  const hoje = dataSP(agora);
  if (!Number.isInteger(ano) || !Number.isInteger(mes) || ano < 2020 || ano > 2100 || mes < 1 || mes > 12) {
    const a = analisarData(hoje)!;
    ano = a.ano;
    mes = a.mes;
  }
  const anterior = mes === 1 ? { ano: ano - 1, mes: 12 } : { ano, mes: mes - 1 };
  const proximo = mes === 12 ? { ano: ano + 1, mes: 1 } : { ano, mes: mes + 1 };
  const dia1 = (x: { ano: number; mes: number }) => `${x.ano}-${String(x.mes).padStart(2, "0")}-01`;
  const cultos = await listarCultos();
  const eventos = await q<{ id: string; titulo: string; categoria: CategoriaAviso; evento_em: Date }>(
    "select id, titulo, categoria, evento_em from avisos where publicado and evento_em >= $1 and evento_em < $2 order by evento_em",
    [instanteDe(dia1({ ano, mes }), "00:00"), instanteDe(dia1(proximo), "00:00")],
  );
  const semanas = semanasDoMes(ano, mes).map((semana) =>
    semana.map((data): DiaCalendario | null => {
      if (!data) return null;
      const itens: ItemCalendario[] = [];
      for (const c of cultos) {
        const oc = ocorrenciaNaData(c, data);
        if (oc) itens.push({ tipo: "culto", id: c.id, titulo: c.nome, inicio: oc.inicio, link: `/cultos#${c.id}`, categoria: null });
      }
      for (const e of eventos) {
        const inicio = new Date(e.evento_em);
        if (dataSP(inicio) === data) itens.push({ tipo: "evento", id: e.id, titulo: e.titulo, inicio, link: `/avisos/${e.id}`, categoria: e.categoria });
      }
      itens.sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
      return { data, hoje: data === hoje, itens };
    }),
  );
  return { ano, mes, semanas, anterior, proximo };
}

// ---------- Tarefas da semana ----------

export interface Tarefa {
  id: string;
  titulo: string;
  detalhe: string;
  responsavelId: string | null;
  responsavelNome: string;
  ministerioId: string | null;
  ministerioNome: string;
  prazo: string | null; // 'AAAA-MM-DD'
  atrasada: boolean;
  concluida: boolean;
  concluidaEm: Date | null;
  exemplo: boolean;
  criadoEm: Date;
}
interface LinhaTarefa {
  id: string;
  titulo: string;
  detalhe: string;
  responsavel_id: string | null;
  responsavel_nome: string;
  usuario_nome: string | null;
  ministerio_id: string | null;
  ministerio_nome: string | null;
  prazo: string | null;
  concluida_em: Date | null;
  exemplo: boolean;
  criado_em: Date;
}
const SQL = `select t.*, u.nome as usuario_nome, m.nome as ministerio_nome from tarefas t
  left join usuarios u on u.id = t.responsavel_id left join ministerios m on m.id = t.ministerio_id`;
function paraTarefa(l: LinhaTarefa, hoje: string): Tarefa {
  return {
    id: l.id,
    titulo: l.titulo,
    detalhe: l.detalhe,
    responsavelId: l.responsavel_id,
    responsavelNome: l.usuario_nome ?? l.responsavel_nome,
    ministerioId: l.ministerio_id,
    ministerioNome: l.ministerio_nome ?? "",
    prazo: l.prazo,
    atrasada: !l.concluida_em && !!l.prazo && l.prazo < hoje,
    concluida: !!l.concluida_em,
    concluidaEm: l.concluida_em ? new Date(l.concluida_em) : null,
    exemplo: l.exemplo,
    criadoEm: new Date(l.criado_em),
  };
}

/** Abertas (por prazo) e as concluídas dos últimos 14 dias. Liderança. */
export async function listarTarefas(ator: Ator | null, agora: Date = new Date()): Promise<{ abertas: Tarefa[]; concluidas: Tarefa[] }> {
  exigirPapelDe(ator, "lider");
  const linhas = await q<LinhaTarefa>(`${SQL} where t.concluida_em is null or t.concluida_em > $1 order by t.prazo nulls last, t.criado_em desc limit 300`, [new Date(agora.getTime() - 14 * 86_400_000)]);
  const todas = linhas.map((l) => paraTarefa(l, dataSP(agora)));
  return {
    abertas: todas.filter((t) => !t.concluida),
    concluidas: todas.filter((t) => t.concluida).sort((a, b) => (b.concluidaEm?.getTime() ?? 0) - (a.concluidaEm?.getTime() ?? 0)),
  };
}

/** Tarefas abertas que estão comigo (qualquer papel). */
export async function minhasTarefas(ator: Ator | null, agora: Date = new Date()): Promise<Tarefa[]> {
  const eu = exigirAtor(ator);
  return (await q<LinhaTarefa>(`${SQL} where t.responsavel_id = $1 and t.concluida_em is null order by t.prazo nulls last`, [eu.id])).map((l) => paraTarefa(l, dataSP(agora)));
}

/** Pessoas que podem receber tarefas (voluntários em diante). Sem telefone. */
export async function possiveisResponsaveis(ator: Ator | null): Promise<{ id: string; nome: string }[]> {
  exigirPapelDe(ator, "lider");
  return q<{ id: string; nome: string }>("select id, nome from usuarios where ativo and papel in ('voluntario','lider','admin') order by nome");
}

const esquemaTarefa = z.object({
  id: v.id.optional(),
  titulo: v.texto("a tarefa", 3, 140),
  detalhe: v.opcional(1000),
  responsavelId: v.id.nullable().optional().default(null),
  /** Para alguém que ainda não tem conta no app. */
  responsavelNome: v.opcional(100),
  ministerioId: v.id.nullable().optional().default(null),
  prazo: v.data.or(z.literal("")).nullable().optional().default(null),
});
export type EntradaTarefa = z.input<typeof esquemaTarefa>;

export async function salvarTarefa(ator: Ator | null, entrada: unknown): Promise<{ id: string }> {
  const eu = exigirPapelDe(ator, "lider");
  const d = validar(esquemaTarefa, entrada);
  if (d.prazo && !analisarData(d.prazo)) throw erros.invalido("Confira o prazo.", { prazo: "Esta data não existe." });
  if (d.responsavelId && !(await um("select 1 from usuarios where id = $1 and ativo and papel in ('voluntario','lider','admin')", [d.responsavelId]))) {
    throw erros.invalido("Escolha alguém da equipe como responsável.", { responsavelId: "Não encontramos esta pessoa na equipe." });
  }
  if (d.ministerioId && !(await um("select 1 from ministerios where id = $1", [d.ministerioId]))) throw erros.invalido("Este ministério não existe mais.");
  const id = d.id ?? novoId();
  const campos = [id, d.titulo, d.detalhe, d.responsavelId, d.responsavelNome, d.ministerioId, d.prazo || null];
  let antes: string | null = null;
  if (d.id) {
    const t = await um<{ responsavel_id: string | null }>("select responsavel_id from tarefas where id = $1", [d.id]);
    if (!t) throw erros.naoEncontrado("Esta tarefa não existe mais.");
    antes = t.responsavel_id;
    // Editada pela liderança, deixa de ser conteúdo de exemplo.
    await q("update tarefas set titulo=$2, detalhe=$3, responsavel_id=$4, responsavel_nome=$5, ministerio_id=$6, prazo=$7, exemplo=false where id=$1", campos);
  } else {
    await q("insert into tarefas (id, titulo, detalhe, responsavel_id, responsavel_nome, ministerio_id, prazo, criado_por) values ($1,$2,$3,$4,$5,$6,$7,$8)", [...campos, eu.id]);
  }
  if (d.responsavelId && d.responsavelId !== eu.id && d.responsavelId !== antes) {
    await notificar({ usuarioId: d.responsavelId, tipo: "servir", titulo: "Tem uma tarefa da casa com você", texto: d.titulo, link: "/perfil#tarefas", chave: `tarefa:${id}` });
  }
  return { id };
}

/** Conclui ou reabre. Liderança ou a própria pessoa responsável. */
export async function concluirTarefa(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ id: v.id, concluida: z.boolean() }), entrada);
  const r = await q(
    `update tarefas set concluida_em = case when $2::boolean then $3::timestamptz end, concluida_por = case when $2::boolean then $4::text end
     where id = $1 and (responsavel_id = $4::text or $5::boolean) returning id`,
    [d.id, d.concluida, new Date(), eu.id, temPapel(eu.papel, "lider")],
  );
  if (!r.length) throw erros.naoEncontrado("Esta tarefa não existe mais ou não está com você.");
}

export async function excluirTarefa(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "lider");
  const { id } = validar(z.object({ id: v.id }), entrada);
  if (!(await q("delete from tarefas where id = $1 returning id", [id])).length) throw erros.naoEncontrado("Esta tarefa não existe mais.");
}

/** Prazo sugerido para novas tarefas: o próximo sábado. */
export function prazoSugerido(agora: Date = new Date()): string {
  const hoje = dataSP(agora);
  const a = analisarData(hoje)!;
  const dow = new Date(Date.UTC(a.ano, a.mes - 1, a.dia)).getUTCDay();
  return somarDias(hoje, (6 - dow + 7) % 7);
}
