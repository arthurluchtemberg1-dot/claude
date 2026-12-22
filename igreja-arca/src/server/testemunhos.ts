import "server-only";
import { z } from "zod";
import { padraoBusca, sqlNormalizado } from "@/lib/busca";
import { urlFoto } from "@/lib/caminho";
import { novoId, q, tx, um, type Parametro } from "@/lib/db";
import { CATEGORIAS_TESTEMUNHO, STATUS_MODERACAO, temPapel, type CategoriaTestemunho, type StatusModeracao } from "@/lib/dominio";
import { exigirAtor, exigirPapelDe, type Ator } from "./auth";
import { erros, validar, v } from "./erros";
import { exigirFotoMinha } from "./fotos";
import { notificar, notificarPapel } from "./notificacoes";

export const NOME_ANONIMO = "Alguém da família";

/**
 * O que qualquer pessoa pode ver. NUNCA inclui autor, ligação com pedido de oração ou
 * qualquer id que revele quem escreveu um testemunho anônimo.
 */
export interface Testemunho {
  id: string;
  titulo: string;
  historia: string;
  categoria: CategoriaTestemunho;
  versiculo: string;
  versiculoRef: string;
  anonimo: boolean;
  /** Nome para exibir (já vem "Alguém da família" quando anônimo). */
  nome: string;
  fotoUrl: string | null;
  destaque: boolean;
  glorias: number;
  /** Já toquei em "Glória a Deus". */
  jaGlorifiquei: boolean;
  /** Fui eu que escrevi (só o próprio autor recebe true). */
  meu: boolean;
  status: StatusModeracao;
  exemplo: boolean;
  data: Date;
}

/** Versão do próprio autor, com o andamento da moderação. */
export interface MeuTestemunho extends Testemunho {
  motivoRecusa: string;
}

/** Versão do painel: só administradores. */
export interface TestemunhoAdmin extends Testemunho {
  autorId: string | null;
  autorNome: string;
  autorTelefone: string;
  motivoRecusa: string;
  vindoDePedido: boolean;
  enviadoEm: Date;
}

interface Linha {
  id: string;
  autor_id: string | null;
  nome_exibicao: string;
  autor_nome: string | null;
  autor_telefone: string | null;
  titulo: string;
  historia: string;
  categoria: CategoriaTestemunho;
  versiculo: string;
  versiculo_ref: string;
  anonimo: boolean;
  foto_id: string | null;
  status: StatusModeracao;
  motivo_recusa: string;
  destaque: boolean;
  pedido_id: string | null;
  exemplo: boolean;
  criado_em: Date;
  publicado_em: Date | null;
  glorias: number;
  ja: boolean;
}
const SQL = `select t.*, u.nome as autor_nome, u.telefone as autor_telefone,
  (select count(*)::int from testemunho_glorias g where g.testemunho_id = t.id) as glorias,
  exists (select 1 from testemunho_glorias g where g.testemunho_id = t.id and g.usuario_id = $1) as ja
  from testemunhos t left join usuarios u on u.id = t.autor_id`;

function paraPublico(l: Linha, ator: Ator | null): Testemunho {
  return {
    id: l.id,
    titulo: l.titulo,
    historia: l.historia,
    categoria: l.categoria,
    versiculo: l.versiculo,
    versiculoRef: l.versiculo_ref,
    anonimo: l.anonimo,
    nome: l.anonimo ? NOME_ANONIMO : l.nome_exibicao || l.autor_nome || NOME_ANONIMO,
    fotoUrl: urlFoto(l.foto_id),
    destaque: l.destaque,
    glorias: l.glorias,
    jaGlorifiquei: l.ja,
    meu: !!ator && l.autor_id === ator.id,
    status: l.status,
    exemplo: l.exemplo,
    data: new Date(l.publicado_em ?? l.criado_em),
  };
}

export interface FiltroTestemunhos {
  categoria?: CategoriaTestemunho | null;
  busca?: string;
  pagina?: number; // começa em 1
  porPagina?: number; // padrão 12, máx. 48
}
export interface PaginaTestemunhos {
  itens: Testemunho[];
  total: number;
  pagina: number;
  temMais: boolean;
}

/** Mural público: só aprovados. A busca não encontra o nome de quem é anônimo. */
export async function listarTestemunhos(ator: Ator | null, f: FiltroTestemunhos = {}): Promise<PaginaTestemunhos> {
  const porPagina = Math.min(Math.max(Math.trunc(f.porPagina ?? 12) || 12, 1), 48);
  const pagina = Math.max(Math.trunc(f.pagina ?? 1) || 1, 1);
  const filtros: Parametro[] = [];
  const montar = (base: number) => {
    filtros.length = 0;
    const onde = ["t.status = 'aprovado'"];
    if (f.categoria && CATEGORIAS_TESTEMUNHO.includes(f.categoria)) {
      filtros.push(f.categoria);
      onde.push(`t.categoria = $${base + filtros.length}`);
    }
    if (f.busca?.trim()) {
      filtros.push(padraoBusca(f.busca));
      const campo = "t.titulo || ' ' || t.historia || ' ' || t.versiculo || ' ' || t.versiculo_ref || ' ' || case when t.anonimo then '' else t.nome_exibicao end";
      onde.push(`${sqlNormalizado(campo)} like $${base + filtros.length}`);
    }
    return onde.join(" and ");
  };
  const total = (await um<{ n: number }>(`select count(*)::int as n from testemunhos t where ${montar(0)}`, [...filtros]))?.n ?? 0;
  const onde = montar(1);
  const linhas = await q<Linha>(
    `${SQL} where ${onde} order by t.publicado_em desc nulls last, t.id limit ${porPagina} offset ${(pagina - 1) * porPagina}`,
    [ator?.id ?? "", ...filtros],
  );
  return { itens: linhas.map((l) => paraPublico(l, ator)), total, pagina, temMais: pagina * porPagina < total };
}

/** O testemunho em destaque escolhido pelo admin ou, sem escolha, o mais recente. */
export async function testemunhoEmDestaque(ator: Ator | null): Promise<Testemunho | null> {
  const l = await um<Linha>(`${SQL} where t.status = 'aprovado' order by t.destaque desc, t.publicado_em desc nulls last limit 1`, [ator?.id ?? ""]);
  return l ? paraPublico(l, ator) : null;
}

/** O que o mural tem hoje, para a tela não dizer que alguém viveu uma história fictícia. */
export async function estadoDoMural(): Promise<"vazio" | "exemplos" | "real"> {
  const r = await um<{ so: boolean | null }>("select bool_and(exemplo) as so from testemunhos where status = 'aprovado'");
  return r?.so == null ? "vazio" : r.so ? "exemplos" : "real";
}

/** Leitura completa. Não aprovado: só o próprio autor e o admin conseguem abrir. */
export async function obterTestemunho(ator: Ator | null, id: string): Promise<Testemunho | null> {
  const l = await um<Linha>(`${SQL} where t.id = $2`, [ator?.id ?? "", id]);
  if (!l) return null;
  const pode = l.status === "aprovado" || (!!ator && (l.autor_id === ator.id || temPapel(ator.papel, "admin")));
  return pode ? paraPublico(l, ator) : null;
}

export async function meusTestemunhos(ator: Ator | null): Promise<MeuTestemunho[]> {
  const eu = exigirAtor(ator);
  const linhas = await q<Linha>(`${SQL} where t.autor_id = $1 order by t.criado_em desc`, [eu.id]);
  return linhas.map((l) => ({ ...paraPublico(l, eu), motivoRecusa: l.motivo_recusa }));
}

const esquemaTestemunho = z.object({
  titulo: v.texto("o título", 4, 120),
  categoria: z.enum(CATEGORIAS_TESTEMUNHO, { error: "Escolha a categoria que mais combina com a sua história." }),
  historia: v.texto("a sua história", 40, 6000),
  versiculo: v.opcional(400),
  versiculoRef: v.opcional(60),
  anonimo: z.boolean().optional().default(false),
  fotoId: v.id.nullable().optional().default(null),
  /** Id de um pedido de oração MEU já marcado como "Deus respondeu". */
  pedidoId: v.id.nullable().optional().default(null),
});
export type EntradaTestemunho = z.input<typeof esquemaTestemunho>;

/** Envia para moderação. Só aparece no mural depois que o admin aprovar. */
export async function enviarTestemunho(ator: Ator | null, entrada: unknown): Promise<{ id: string }> {
  const eu = exigirAtor(ator);
  const d = validar(esquemaTestemunho, entrada);
  const recentes = await um<{ n: number }>("select count(*)::int as n from testemunhos where autor_id = $1 and criado_em > $2", [eu.id, new Date(Date.now() - 86_400_000)]);
  if ((recentes?.n ?? 0) >= 6) throw erros.limite("Que bom que Deus tem feito tanto! Já recebemos vários relatos seus hoje. Conte o próximo amanhã, combinado?");
  if (d.fotoId) await exigirFotoMinha(eu, d.fotoId, "testemunho");
  const id = novoId();
  await tx(async (e) => {
    if (d.pedidoId) {
      const p = (await e.q<{ status: string; testemunho_id: string | null }>("select status, testemunho_id from pedidos_oracao where id = $1 and autor_id = $2 for update", [d.pedidoId, eu.id]))[0];
      if (!p) throw erros.naoEncontrado("Não encontramos esse pedido de oração entre os seus.");
      if (p.status !== "respondido") throw erros.invalido("Primeiro marque o pedido como “Deus respondeu”, depois conte o testemunho.");
      if (p.testemunho_id && (await e.q("select 1 from testemunhos where id = $1 and status <> 'recusado'", [p.testemunho_id])).length) {
        throw erros.conflito("Este pedido já virou testemunho. Glória a Deus!");
      }
    }
    await e.q(
      `insert into testemunhos (id, autor_id, nome_exibicao, titulo, historia, categoria, versiculo, versiculo_ref, anonimo, foto_id, pedido_id)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [id, eu.id, d.anonimo ? "" : eu.nome, d.titulo, d.historia, d.categoria, d.versiculo, d.versiculoRef, d.anonimo, d.fotoId, d.pedidoId],
    );
    if (d.pedidoId) await e.q("update pedidos_oracao set testemunho_id = $2 where id = $1", [d.pedidoId, id]);
  });
  await notificarPapel("admin", { tipo: "moderacao", titulo: "Tem testemunho novo esperando por você", texto: `“${d.titulo}” aguarda aprovação.`, link: "/admin/testemunhos", testemunhoId: id }, { exceto: eu.id });
  return { id };
}

/** Ponto de partida para transformar um pedido respondido em testemunho. */
export async function rascunhoDoPedido(ator: Ator | null, pedidoId: string): Promise<EntradaTestemunho | null> {
  const eu = exigirAtor(ator);
  const p = await um<{ texto: string; resposta_texto: string; anonimo: boolean; privado: boolean; status: string }>(
    "select texto, resposta_texto, anonimo, privado, status from pedidos_oracao where id = $1 and autor_id = $2",
    [pedidoId, eu.id],
  );
  if (!p || p.status !== "respondido") return null;
  return {
    titulo: "",
    categoria: "resposta_oracao",
    historia: `Eu tinha pedido oração por isto: “${p.texto}”${p.resposta_texto ? `\n\n${p.resposta_texto}` : ""}\n\n`,
    versiculo: "",
    versiculoRef: "",
    anonimo: p.anonimo || p.privado,
    fotoId: null,
    pedidoId,
  };
}

/** Liga/desliga o meu "Glória a Deus". */
export async function alternarGloria(ator: Ator | null, entrada: unknown): Promise<{ glorias: number; jaGlorifiquei: boolean }> {
  const eu = exigirAtor(ator);
  const { id } = validar(z.object({ id: v.id }), entrada);
  const t = await um("select 1 from testemunhos where id = $1 and status = 'aprovado'", [id]);
  if (!t) throw erros.naoEncontrado("Este testemunho não está mais no mural.");
  const novo = await q("insert into testemunho_glorias (testemunho_id, usuario_id) values ($1,$2) on conflict do nothing returning testemunho_id", [id, eu.id]);
  if (!novo.length) await q("delete from testemunho_glorias where testemunho_id = $1 and usuario_id = $2", [id, eu.id]);
  const n = await um<{ n: number }>("select count(*)::int as n from testemunho_glorias where testemunho_id = $1", [id]);
  return { glorias: n?.n ?? 0, jaGlorifiquei: novo.length > 0 };
}

/** O autor (ou o admin) apaga de vez, com foto e tudo. */
export async function excluirTestemunho(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const { id } = validar(z.object({ id: v.id }), entrada);
  const t = await um<{ autor_id: string | null; foto_id: string | null }>("select autor_id, foto_id from testemunhos where id = $1", [id]);
  if (!t || (t.autor_id !== eu.id && !temPapel(eu.papel, "admin"))) throw erros.naoEncontrado("Este testemunho não existe mais.");
  await tx(async (e) => {
    await e.q("update pedidos_oracao set testemunho_id = null where testemunho_id = $1", [id]);
    await e.q("delete from testemunhos where id = $1", [id]);
    if (t.foto_id) await e.q("delete from fotos where id = $1", [t.foto_id]);
  });
}

// ---------- Moderação (admin) ----------

export async function listarTestemunhosAdmin(ator: Ator | null, status?: StatusModeracao | null): Promise<TestemunhoAdmin[]> {
  const eu = exigirPapelDe(ator, "admin");
  const filtro = status && STATUS_MODERACAO.includes(status) ? status : "";
  const linhas = await q<Linha>(`${SQL} where ($2 = '' or t.status = $2) order by (t.status = 'pendente') desc, t.criado_em desc limit 300`, [eu.id, filtro]);
  return linhas.map((l) => ({
    ...paraPublico(l, eu),
    autorId: l.autor_id,
    autorNome: l.autor_nome ?? l.nome_exibicao,
    autorTelefone: l.autor_telefone ?? "",
    motivoRecusa: l.motivo_recusa,
    vindoDePedido: !!l.pedido_id,
    enviadoEm: new Date(l.criado_em),
  }));
}

export async function moderarTestemunho(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id, decisao: z.enum(["aprovado", "recusado"]), motivo: v.opcional(500) }), entrada);
  const agora = new Date();
  const r = await q<{ autor_id: string | null; titulo: string }>(
    `update testemunhos set status = $2, motivo_recusa = $3, moderado_por = $4, moderado_em = $5,
       publicado_em = case when $2 = 'aprovado' then coalesce(publicado_em, $5) else publicado_em end,
       destaque = case when $2 = 'aprovado' then destaque else false end, atualizado_em = $5
     where id = $1 and status <> $2 returning autor_id, titulo`,
    [d.id, d.decisao, d.decisao === "recusado" ? d.motivo : "", eu.id, agora],
  );
  const t = r[0];
  if (!t) {
    if (await um("select 1 from testemunhos where id = $1", [d.id])) throw erros.conflito("Este testemunho já estava assim. Outra pessoa pode ter moderado antes.");
    throw erros.naoEncontrado("Este testemunho não existe mais.");
  }
  if (!t.autor_id) return;
  await notificar(
    d.decisao === "aprovado"
      ? {
          usuarioId: t.autor_id,
          tipo: "testemunho",
          titulo: "O seu testemunho está no mural",
          texto: `“${t.titulo}” já pode ser lido pela família. Obrigado por contar o que Deus fez.`,
          link: `/testemunhos/${d.id}`,
          testemunhoId: d.id,
        }
      : {
          usuarioId: t.autor_id,
          tipo: "testemunho",
          titulo: "Vamos conversar sobre o seu testemunho?",
          texto: d.motivo ? `“${t.titulo}” ainda não foi publicado. Recado da liderança: ${d.motivo}` : `“${t.titulo}” ainda não foi publicado. Procure a liderança, a gente quer te ouvir.`,
          link: "/perfil",
          testemunhoId: d.id,
        },
  );
}

/** Marca (ou desmarca) o destaque da home. Só um fica em destaque por vez. */
export async function destacarTestemunho(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id, destaque: z.boolean() }), entrada);
  await tx(async (e) => {
    const t = (await e.q<{ status: string }>("select status from testemunhos where id = $1", [d.id]))[0];
    if (!t) throw erros.naoEncontrado("Este testemunho não existe mais.");
    if (d.destaque && t.status !== "aprovado") throw erros.invalido("Aprove o testemunho antes de colocar em destaque.");
    if (d.destaque) await e.q("update testemunhos set destaque = false where destaque");
    await e.q("update testemunhos set destaque = $2 where id = $1", [d.id, d.destaque]);
  });
}

/** O admin pode corrigir texto e categoria. Um exemplo corrigido continua sendo exemplo: a história segue fictícia. */
export async function editarTestemunho(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "admin");
  const d = validar(esquemaTestemunho.pick({ titulo: true, categoria: true, historia: true, versiculo: true, versiculoRef: true }).extend({ id: v.id }), entrada);
  const r = await q("update testemunhos set titulo=$2, categoria=$3, historia=$4, versiculo=$5, versiculo_ref=$6, atualizado_em=$7 where id=$1 returning id", [
    d.id,
    d.titulo,
    d.categoria,
    d.historia,
    d.versiculo,
    d.versiculoRef,
    new Date(),
  ]);
  if (!r.length) throw erros.naoEncontrado("Este testemunho não existe mais.");
}
