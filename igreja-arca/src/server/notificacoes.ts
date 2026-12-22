import "server-only";
import { novoId, q, um, type Executor } from "@/lib/db";
import type { Papel, TipoNotificacao } from "@/lib/dominio";
import { PAPEIS } from "@/lib/dominio";
import { formatarHora, quandoRelativo } from "@/lib/tempo";
import type { Ator } from "./auth";
import { erros } from "./erros";

export interface NovaNotificacao {
  tipo: TipoNotificacao;
  titulo: string;
  texto?: string;
  link?: string;
  /** Chave de deduplicação: a mesma pessoa nunca recebe duas com a mesma chave. */
  chave?: string;
  /** Obrigatório quando o texto traz o nome de alguém: se a pessoa excluir a conta, a notificação sai junto. */
  sobreUsuarioId?: string;
  /** Obrigatório quando o texto traz o título de um testemunho: apagado o testemunho, a notificação sai junto. */
  testemunhoId?: string;
}

export interface Notificacao {
  id: string;
  tipo: TipoNotificacao;
  titulo: string;
  texto: string;
  link: string;
  lida: boolean;
  criadoEm: Date;
}

async function exec(e: Executor | undefined, sql: string, params: (string | Date | null)[]) {
  if (e) await e.q(sql, params);
  else await q(sql, params);
}

/** Cria uma notificação para uma pessoa. */
export async function notificar(n: NovaNotificacao & { usuarioId: string }, e?: Executor): Promise<void> {
  await exec(
    e,
    `insert into notificacoes (id, usuario_id, tipo, titulo, texto, link, chave, sobre_usuario_id, testemunho_id) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     on conflict (usuario_id, chave) do nothing`,
    [novoId(), n.usuarioId, n.tipo, n.titulo, n.texto ?? "", n.link ?? "", n.chave ?? null, n.sobreUsuarioId ?? null, n.testemunhoId ?? null],
  );
}

/** Notifica todas as pessoas ativas com papel igual ou superior a `minimo`. */
export async function notificarPapel(minimo: Papel, n: NovaNotificacao, opcoes: { exceto?: string } = {}, e?: Executor): Promise<void> {
  const papeis = PAPEIS.slice(PAPEIS.indexOf(minimo));
  await exec(
    e,
    `insert into notificacoes (id, usuario_id, tipo, titulo, texto, link, chave, sobre_usuario_id, testemunho_id)
     select md5(random()::text || u.id || clock_timestamp()::text), u.id, $1, $2, $3, $4, $5, $8, $9
     from usuarios u where u.ativo and not u.exemplo and u.papel = any(string_to_array($6, ',')) and u.id <> $7
     on conflict (usuario_id, chave) do nothing`,
    [n.tipo, n.titulo, n.texto ?? "", n.link ?? "", n.chave ?? null, papeis.join(","), opcoes.exceto ?? "", n.sobreUsuarioId ?? null, n.testemunhoId ?? null],
  );
}

/** Notifica toda a família (todas as contas ativas). */
export async function notificarTodos(n: NovaNotificacao, opcoes: { exceto?: string } = {}, e?: Executor): Promise<void> {
  await notificarPapel("visitante", n, opcoes, e);
}

/**
 * "Culto se aproximando": gerado sob demanda quando a pessoa abre o app.
 * Para cada presença confirmada nas próximas 24h, cria um lembrete (uma vez só).
 */
export async function gerarLembretesDeCulto(usuarioId: string, agora: Date = new Date()): Promise<void> {
  const ate = new Date(agora.getTime() + 24 * 3_600_000);
  const presencas = await q<{ id: string; culto_id: string; data: string; nome: string; hora: string; inicio_em: Date }>(
    `select p.id, p.culto_id, p.data, c.nome, c.hora, p.inicio_em from presencas p join cultos c on c.id = p.culto_id
     where p.usuario_id = $1 and p.status = 'confirmada' and p.inicio_em > $2 and p.inicio_em <= $3`,
    [usuarioId, agora, ate],
  );
  for (const p of presencas) {
    await notificar({
      usuarioId,
      tipo: "culto",
      titulo: `${p.nome} é ${quandoRelativo(p.data, agora)}, às ${formatarHora(p.hora)}`,
      texto: "Seu lugar está guardado. A casa fica mais bonita com você.",
      link: "/cultos",
      chave: `lembrete:${p.culto_id}:${p.data}`,
    });
  }
  const escalas = await q<{ culto_id: string; data: string; nome: string; hora: string; ministerio: string; ministerio_id: string }>(
    `select e.culto_id, e.data, c.nome, c.hora, m.nome as ministerio, m.id as ministerio_id from escalas e
     join cultos c on c.id = e.culto_id join ministerios m on m.id = e.ministerio_id
     where e.usuario_id = $1 and e.status <> 'recusada' and e.inicio_em > $2 and e.inicio_em <= $3`,
    [usuarioId, agora, ate],
  );
  for (const e of escalas) {
    await notificar({
      usuarioId,
      tipo: "escala",
      titulo: `Você serve ${quandoRelativo(e.data, agora)} no ${e.nome}`,
      texto: `${e.ministerio}, às ${formatarHora(e.hora)}. Obrigado por cuidar da casa.`,
      link: "/servir#escala",
      chave: `lembrete-escala:${e.culto_id}:${e.data}:${e.ministerio_id}`,
    });
  }
}

/** Lista as notificações da pessoa (gera antes os lembretes de culto pendentes). */
export async function listarNotificacoes(ator: Ator | null, limite = 60): Promise<Notificacao[]> {
  if (!ator) throw erros.naoAutenticado();
  await gerarLembretesDeCulto(ator.id);
  const linhas = await q<{ id: string; tipo: TipoNotificacao; titulo: string; texto: string; link: string; lida_em: Date | null; criado_em: Date }>(
    "select id, tipo, titulo, texto, link, lida_em, criado_em from notificacoes where usuario_id = $1 order by criado_em desc limit $2",
    [ator.id, Math.min(Math.max(limite, 1), 200)],
  );
  return linhas.map((l) => ({ id: l.id, tipo: l.tipo, titulo: l.titulo, texto: l.texto, link: l.link, lida: !!l.lida_em, criadoEm: new Date(l.criado_em) }));
}

/** Quantas não lidas (para o sininho do cabeçalho). Visitante: 0. */
export async function contarNaoLidas(ator: Ator | null): Promise<number> {
  if (!ator) return 0;
  await gerarLembretesDeCulto(ator.id);
  const r = await um<{ n: number }>("select count(*)::int as n from notificacoes where usuario_id = $1 and lida_em is null", [ator.id]);
  return r?.n ?? 0;
}

export async function marcarLida(ator: Ator | null, id: string): Promise<void> {
  if (!ator) throw erros.naoAutenticado();
  await q("update notificacoes set lida_em = $3 where id = $1 and usuario_id = $2 and lida_em is null", [id, ator.id, new Date()]);
}

export async function marcarTodasLidas(ator: Ator | null): Promise<void> {
  if (!ator) throw erros.naoAutenticado();
  await q("update notificacoes set lida_em = $2 where usuario_id = $1 and lida_em is null", [ator.id, new Date()]);
}

export async function excluirNotificacao(ator: Ator | null, id: string): Promise<void> {
  if (!ator) throw erros.naoAutenticado();
  await q("delete from notificacoes where id = $1 and usuario_id = $2", [id, ator.id]);
}
