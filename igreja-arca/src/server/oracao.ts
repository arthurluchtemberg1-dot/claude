import "server-only";
import { z } from "zod";
import { urlFoto } from "@/lib/caminho";
import { novoId, q, um, type Parametro } from "@/lib/db";
import { primeiroNome, temPapel, type FiltroPedido, type StatusModeracao, type StatusPedido } from "@/lib/dominio";
import { exigirAtor, exigirPapelDe, podeVerPrivados, type Ator } from "./auth";
import { erros, validar, v } from "./erros";
import { notificar, notificarPapel } from "./notificacoes";
import { NOME_ANONIMO } from "./testemunhos";

export interface PedidoOracao {
  id: string;
  texto: string;
  /** Já tratado: anônimo → "Alguém da família"; sem login → só o primeiro nome. */
  nome: string;
  /** Avatar do autor, só para quem está logado e se o pedido não for anônimo. */
  avatarUrl: string | null;
  privado: boolean;
  anonimo: boolean;
  urgente: boolean;
  status: StatusPedido;
  respostaTexto: string;
  respondidoEm: Date | null;
  /** Testemunho publicado que nasceu deste pedido, quando o vínculo não revela ninguém. */
  testemunhoId: string | null;
  oracoes: number;
  euOrei: boolean;
  /** Comentários aprovados. */
  comentarios: number;
  meu: boolean;
  exemplo: boolean;
  criadoEm: Date;
}
export interface ComentarioOracao {
  id: string;
  texto: string;
  nome: string;
  avatarUrl: string | null;
  /** Escrito por quem fez o pedido. */
  doAutor: boolean;
  meu: boolean;
  status: StatusModeracao;
  exemplo: boolean;
  criadoEm: Date;
}
export interface PedidoCompleto extends PedidoOracao {
  listaComentarios: ComentarioOracao[];
}
export interface PedidoAdmin extends PedidoOracao {
  autorId: string | null;
  autorNome: string;
  autorTelefone: string;
}

interface Linha {
  id: string;
  autor_id: string | null;
  nome_exibicao: string;
  autor_nome: string | null;
  autor_telefone: string | null;
  autor_foto: string | null;
  texto: string;
  privado: boolean;
  anonimo: boolean;
  urgente: boolean;
  status: StatusPedido;
  resposta_texto: string;
  respondido_em: Date | null;
  testemunho_id: string | null;
  testemunho_visivel: boolean;
  exemplo: boolean;
  criado_em: Date;
  oracoes: number;
  eu_orei: boolean;
  comentarios: number;
}
// O vínculo pedido→testemunho só sai quando os dois são assinados ou os dois anônimos:
// um deles assinado e o outro não entregaria quem pediu para não ser identificado.
const SQL = `select p.*, u.nome as autor_nome, u.telefone as autor_telefone, u.foto_id as autor_foto,
  (select count(*)::int from oracoes o where o.pedido_id = p.id) as oracoes,
  exists (select 1 from oracoes o where o.pedido_id = p.id and o.usuario_id = $1) as eu_orei,
  (select count(*)::int from comentarios_oracao c where c.pedido_id = p.id and c.status = 'aprovado') as comentarios,
  exists (select 1 from testemunhos t where t.id = p.testemunho_id and t.status = 'aprovado' and t.anonimo = p.anonimo and not p.privado) as testemunho_visivel
  from pedidos_oracao p left join usuarios u on u.id = p.autor_id`;

function nomeVisivel(nome: string, ator: Ator | null): string {
  return ator ? nome : primeiroNome(nome);
}
function paraPedido(l: Linha, ator: Ator | null): PedidoOracao {
  const meu = !!ator && l.autor_id === ator.id;
  const nome = l.nome_exibicao || l.autor_nome || NOME_ANONIMO;
  return {
    id: l.id,
    texto: l.texto,
    nome: l.anonimo ? NOME_ANONIMO : nomeVisivel(nome, ator),
    avatarUrl: ator && !l.anonimo ? urlFoto(l.autor_foto) : null,
    privado: l.privado,
    anonimo: l.anonimo,
    urgente: l.urgente,
    status: l.status,
    respostaTexto: l.resposta_texto,
    respondidoEm: l.respondido_em ? new Date(l.respondido_em) : null,
    testemunhoId: l.testemunho_visivel || meu ? l.testemunho_id : null,
    oracoes: l.oracoes,
    euOrei: l.eu_orei,
    comentarios: l.comentarios,
    meu,
    exemplo: l.exemplo,
    criadoEm: new Date(l.criado_em),
  };
}

export interface FiltroPedidos {
  filtro?: FiltroPedido;
  limite?: number;
}

/** Mural público. Pedidos privados e arquivados NUNCA entram aqui, para ninguém. */
export async function listarPedidos(ator: Ator | null, f: FiltroPedidos = {}): Promise<PedidoOracao[]> {
  const onde = ["not p.privado"];
  if (f.filtro === "respondidos") onde.push("p.status = 'respondido'");
  else onde.push("p.status = 'ativo'");
  if (f.filtro === "urgentes") onde.push("p.urgente");
  const ordem = f.filtro === "respondidos" ? "p.respondido_em desc nulls last" : "p.urgente desc, p.criado_em desc";
  const linhas = await q<Linha>(`${SQL} where ${onde.join(" and ")} order by ${ordem} limit $2`, [ator?.id ?? "", Math.min(Math.max(f.limite ?? 40, 1), 200)]);
  return linhas.map((l) => paraPedido(l, ator));
}

/** Pedidos privados: só liderança e equipe de intercessão (de membro em diante). */
export async function listarPedidosPrivados(ator: Ator | null, incluirRespondidos = false): Promise<PedidoOracao[]> {
  if (!podeVerPrivados(exigirAtor(ator))) throw erros.semPermissao("Estes pedidos são guardados pela liderança e pela equipe de intercessão.");
  const linhas = await q<Linha>(
    `${SQL} where p.privado and p.status in ('ativo'${incluirRespondidos ? ",'respondido'" : ""}) order by p.urgente desc, p.criado_em desc limit 200`,
    [ator!.id],
  );
  return linhas.map((l) => paraPedido(l, ator));
}

export async function meusPedidos(ator: Ator | null): Promise<PedidoOracao[]> {
  const eu = exigirAtor(ator);
  return (await q<Linha>(`${SQL} where p.autor_id = $1 order by p.criado_em desc`, [eu.id])).map((l) => paraPedido(l, eu));
}

/** Porteiro único de acesso a um pedido. Sem permissão responde null, como se não existisse. */
async function pedidoVisivel(ator: Ator | null, id: string): Promise<Linha | null> {
  const l = await um<Linha>(`${SQL} where p.id = $2`, [ator?.id ?? "", id]);
  if (!l) return null;
  if (ator && l.autor_id === ator.id) return l;
  if (l.status === "arquivado") return temPapel(ator?.papel, "admin") ? l : null;
  if (l.privado) return podeVerPrivados(ator) ? l : null;
  return l;
}

export async function obterPedido(ator: Ator | null, id: string): Promise<PedidoCompleto | null> {
  const l = await pedidoVisivel(ator, id);
  if (!l) return null;
  const linhas = await q<{ id: string; autor_id: string; texto: string; status: StatusModeracao; exemplo: boolean; criado_em: Date; nome: string; foto_id: string | null }>(
    `select c.id, c.autor_id, c.texto, c.status, c.exemplo, c.criado_em, u.nome, u.foto_id from comentarios_oracao c join usuarios u on u.id = c.autor_id
     where c.pedido_id = $1 and (c.status = 'aprovado' or (c.autor_id = $2 and c.status = 'pendente')) order by c.criado_em limit 200`,
    [id, ator?.id ?? ""],
  );
  return {
    ...paraPedido(l, ator),
    listaComentarios: linhas.map((c) => {
      const doAutor = c.autor_id === l.autor_id;
      // Quem pediu anonimato não pode ser revelado pelo próprio comentário.
      const esconder = doAutor && l.anonimo;
      return {
        id: c.id,
        texto: c.texto,
        nome: esconder ? "Quem fez o pedido" : nomeVisivel(c.nome, ator),
        avatarUrl: ator && !esconder ? urlFoto(c.foto_id) : null,
        doAutor,
        meu: !!ator && c.autor_id === ator.id,
        status: c.status,
        exemplo: c.exemplo,
        criadoEm: new Date(c.criado_em),
      };
    }),
  };
}

const esquemaPedido = z.object({
  texto: v.texto("o seu pedido", 8, 1500),
  privado: z.boolean({ error: "Escolha quem pode ver o seu pedido." }),
  anonimo: z.boolean().optional().default(false),
  urgente: z.boolean().optional().default(false),
});
export type EntradaPedido = z.input<typeof esquemaPedido>;

export async function criarPedido(ator: Ator | null, entrada: unknown): Promise<{ id: string; privado: boolean }> {
  const eu = exigirAtor(ator);
  const d = validar(esquemaPedido, entrada);
  const n = await um<{ n: number }>("select count(*)::int as n from pedidos_oracao where autor_id = $1 and criado_em > $2", [eu.id, new Date(Date.now() - 86_400_000)]);
  if ((n?.n ?? 0) >= 12) throw erros.limite("Já recebemos vários pedidos seus hoje e estamos orando por eles. Se for urgente, fale direto com a liderança.");
  const id = novoId();
  await q("insert into pedidos_oracao (id, autor_id, nome_exibicao, texto, privado, anonimo, urgente) values ($1,$2,$3,$4,$5,$6,$7)", [
    id,
    eu.id,
    d.anonimo ? "" : eu.nome,
    d.texto,
    d.privado,
    d.anonimo,
    d.urgente,
  ]);
  if (d.privado || d.urgente) await avisarIntercessao(eu.id, id, d.privado, d.urgente);
  return { id, privado: d.privado };
}

/** Avisa liderança e intercessão sem repetir o conteúdo do pedido na notificação. */
async function avisarIntercessao(autorId: string, pedidoId: string, privado: boolean, urgente: boolean): Promise<void> {
  const aviso = {
    tipo: "oracao" as const,
    titulo: urgente ? "Pedido de oração urgente" : "Novo pedido de oração reservado",
    texto: privado ? "Alguém confiou um pedido à equipe de intercessão. Abra com carinho e em oração." : "Alguém da família precisa de oração agora.",
    link: privado ? "/oracao?ver=reservados" : "/oracao?filtro=urgentes",
    chave: `pedido:${pedidoId}`,
  };
  await notificarPapel("lider", aviso, { exceto: autorId });
  const equipe = await q<{ usuario_id: string }>("select mm.usuario_id from ministerio_membros mm join usuarios u on u.id = mm.usuario_id where mm.ministerio_id = 'intercessao' and mm.usuario_id <> $1 and u.ativo and u.papel <> 'visitante'", [autorId]);
  for (const m of equipe) await notificar({ ...aviso, usuarioId: m.usuario_id });
}

/** "Orei por você": registra uma vez por pessoa (tocar de novo não desfaz). */
export async function orarPor(ator: Ator | null, entrada: unknown): Promise<{ oracoes: number }> {
  const eu = exigirAtor(ator);
  const { id } = validar(z.object({ id: v.id }), entrada);
  const p = await pedidoVisivel(eu, id);
  if (!p || p.status === "arquivado") throw erros.naoEncontrado("Este pedido não está mais no mural.");
  const novo = await q("insert into oracoes (pedido_id, usuario_id) values ($1,$2) on conflict do nothing returning pedido_id", [id, eu.id]);
  const oracoes = p.oracoes + novo.length;
  if (novo.length && p.oracoes === 0 && p.autor_id && p.autor_id !== eu.id) {
    await notificar({ usuarioId: p.autor_id, tipo: "oracao", titulo: "A família já está orando por você", texto: "Alguém acabou de orar pelo seu pedido. Você não está só.", link: `/oracao?pedido=${id}`, chave: `orou:${id}` });
  }
  return { oracoes };
}

/** Comentário curto de apoio. Entra em moderação (o da liderança já sai publicado). */
export async function comentarPedido(ator: Ator | null, entrada: unknown): Promise<{ status: StatusModeracao }> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ pedidoId: v.id, texto: v.texto("a sua mensagem", 2, 400) }), entrada);
  const p = await pedidoVisivel(eu, d.pedidoId);
  if (!p || p.status === "arquivado") throw erros.naoEncontrado("Este pedido não está mais no mural.");
  const n = await um<{ n: number }>("select count(*)::int as n from comentarios_oracao where autor_id = $1 and criado_em > $2", [eu.id, new Date(Date.now() - 3_600_000)]);
  if ((n?.n ?? 0) >= 20) throw erros.limite();
  const status: StatusModeracao = temPapel(eu.papel, "admin") ? "aprovado" : "pendente";
  await q("insert into comentarios_oracao (id, pedido_id, autor_id, texto, status, moderado_por, moderado_em) values ($1,$2,$3,$4,$5,$6,$7)", [
    novoId(),
    d.pedidoId,
    eu.id,
    d.texto,
    status,
    status === "aprovado" ? eu.id : null,
    status === "aprovado" ? new Date() : null,
  ]);
  if (status === "aprovado") await avisarComentario(p, eu.id);
  else await notificarPapel("admin", { tipo: "moderacao", titulo: "Comentário aguardando aprovação", texto: "Alguém deixou uma palavra de apoio em um pedido de oração.", link: "/admin/oracao" });
  return { status };
}
async function avisarComentario(p: { id: string; autor_id: string | null }, quemComentou: string): Promise<void> {
  if (!p.autor_id || p.autor_id === quemComentou) return;
  await notificar({ usuarioId: p.autor_id, tipo: "oracao", titulo: "Deixaram uma palavra de apoio pra você", texto: "Abra o seu pedido de oração para ler.", link: `/oracao?pedido=${p.id}` });
}

/** O autor marca "Deus respondeu". Quem orou recebe a boa notícia. */
export async function marcarRespondido(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ id: v.id, resposta: v.opcional(1500) }), entrada);
  const r = await q<{ privado: boolean }>(
    "update pedidos_oracao set status = 'respondido', resposta_texto = $3, respondido_em = coalesce(respondido_em, $4), atualizado_em = $4 where id = $1 and autor_id = $2 and status <> 'arquivado' returning privado",
    [d.id, eu.id, d.resposta, new Date()],
  );
  if (!r.length) throw erros.naoEncontrado("Não encontramos esse pedido de oração entre os seus.");
  const intercederam = await q<{ usuario_id: string }>("select usuario_id from oracoes where pedido_id = $1 and usuario_id <> $2", [d.id, eu.id]);
  for (const o of intercederam) {
    await notificar({
      usuarioId: o.usuario_id,
      tipo: "oracao",
      titulo: "Deus respondeu uma oração",
      texto: "Um pedido pelo qual você orou foi respondido. Glória a Deus!",
      link: r[0]?.privado ? "/oracao?ver=reservados" : `/oracao?pedido=${d.id}`,
      chave: `respondido:${d.id}`,
    });
  }
}

export async function excluirPedido(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const { id } = validar(z.object({ id: v.id }), entrada);
  const admin = temPapel(eu.papel, "admin");
  const r = await q("delete from pedidos_oracao where id = $1 and (autor_id = $2 or $3::boolean) returning id", [id, eu.id, admin]);
  if (!r.length) throw erros.naoEncontrado("Este pedido não existe mais.");
}

export async function excluirComentario(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const { id } = validar(z.object({ id: v.id }), entrada);
  const r = await q("delete from comentarios_oracao where id = $1 and (autor_id = $2 or $3::boolean) returning id", [id, eu.id, temPapel(eu.papel, "admin")]);
  if (!r.length) throw erros.naoEncontrado("Este comentário não existe mais.");
}

// ---------- Moderação (admin) ----------

/** Todos os pedidos, com quem pediu (inclusive anônimos e privados). Só admin. */
export async function listarPedidosAdmin(ator: Ator | null, status?: StatusPedido | null): Promise<PedidoAdmin[]> {
  const eu = exigirPapelDe(ator, "admin");
  const linhas = await q<Linha>(`${SQL} where ($2 = '' or p.status = $2) order by p.criado_em desc limit 300`, [eu.id, status ?? ""]);
  return linhas.map((l) => ({ ...paraPedido(l, eu), autorId: l.autor_id, autorNome: l.autor_nome ?? l.nome_exibicao, autorTelefone: l.autor_telefone ?? "" }));
}

/** Tira um pedido do mural sem apagar (ou devolve). */
export async function arquivarPedido(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id, arquivado: z.boolean() }), entrada);
  const params: Parametro[] = [d.id, d.arquivado, new Date()];
  const r = await q(
    `update pedidos_oracao set status = case when $2::boolean then 'arquivado' when respondido_em is not null then 'respondido' else 'ativo' end, atualizado_em = $3
     where id = $1 returning id`,
    params,
  );
  if (!r.length) throw erros.naoEncontrado("Este pedido não existe mais.");
}

export interface ComentarioAdmin {
  id: string;
  texto: string;
  autorNome: string;
  pedidoId: string;
  pedidoTexto: string;
  pedidoPrivado: boolean;
  status: StatusModeracao;
  exemplo: boolean;
  criadoEm: Date;
}
export async function listarComentariosAdmin(ator: Ator | null, status: StatusModeracao = "pendente"): Promise<ComentarioAdmin[]> {
  exigirPapelDe(ator, "admin");
  const linhas = await q<{ id: string; texto: string; nome: string; pedido_id: string; pedido_texto: string; privado: boolean; status: StatusModeracao; exemplo: boolean; criado_em: Date }>(
    `select c.id, c.texto, u.nome, c.pedido_id, p.texto as pedido_texto, p.privado, c.status, c.exemplo, c.criado_em
     from comentarios_oracao c join usuarios u on u.id = c.autor_id join pedidos_oracao p on p.id = c.pedido_id
     where c.status = $1 order by c.criado_em desc limit 300`,
    [status],
  );
  return linhas.map((l) => ({ id: l.id, texto: l.texto, autorNome: l.nome, pedidoId: l.pedido_id, pedidoTexto: l.pedido_texto, pedidoPrivado: l.privado, status: l.status, exemplo: l.exemplo, criadoEm: new Date(l.criado_em) }));
}

export async function moderarComentario(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id, decisao: z.enum(["aprovado", "recusado"]) }), entrada);
  const r = await q<{ pedido_id: string; autor_id: string }>(
    "update comentarios_oracao set status = $2, moderado_por = $3, moderado_em = $4 where id = $1 and status <> $2 returning pedido_id, autor_id",
    [d.id, d.decisao, eu.id, new Date()],
  );
  const c = r[0];
  if (!c) throw erros.naoEncontrado("Este comentário já foi moderado ou não existe mais.");
  if (d.decisao !== "aprovado") return;
  const p = await um<{ id: string; autor_id: string | null }>("select id, autor_id from pedidos_oracao where id = $1", [c.pedido_id]);
  if (p) await avisarComentario(p, c.autor_id);
}
