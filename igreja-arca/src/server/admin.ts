import "server-only";
import { z } from "zod";
import { padraoBusca, sqlNormalizado } from "@/lib/busca";
import { urlFoto } from "@/lib/caminho";
import { q, tx, um } from "@/lib/db";
import { nivel, PAPEIS, ROTULO_PAPEL, type Papel } from "@/lib/dominio";
import { exigirPapelDe, type Ator } from "./auth";
import { proximoCulto } from "./cultos";
import { erros, validar, v } from "./erros";
import { notificar } from "./notificacoes";
import { apagarUsuario, garantirOutroAdmin } from "./perfil";

/** Contas criadas pelo seed de demonstração. */
export const SUFIXO_DEMO = "@igrejaarca.exemplo";

// ---------- Números da casa ----------

export interface NumerosDaCasa {
  /** Contas ativas com papel de membro em diante. */
  membros: number;
  /** Todas as contas ativas. */
  contas: number;
  novosNaSemana: number;
  proximoCulto: { cultoId: string; nome: string; data: string; inicio: Date; confirmacoes: number; totalEsperado: number; totalCriancas: number } | null;
  testemunhosPendentes: number;
  comentariosPendentes: number;
  pedidosAtivos: number;
  pedidosUrgentes: number;
  candidaturasAbertas: number;
  interessadosBatismo: number;
  interessadosMembresia: number;
  /** Decisões e conversas ainda não concluídas. */
  outrasSolicitacoes: number;
  pedidosDeSenha: number;
  tarefasAbertas: number;
  /** Quanto do que está na tela é conteúdo de exemplo. */
  exemplos: ContagemExemplos;
}
export interface ContagemExemplos {
  avisos: number;
  testemunhos: number;
  pedidos: number;
  pessoas: number;
  contasDemo: number;
  total: number;
}

export async function contarExemplos(ator: Ator | null): Promise<ContagemExemplos> {
  exigirPapelDe(ator, "admin");
  const c = await um<Omit<ContagemExemplos, "total">>(
    `select (select count(*)::int from avisos where exemplo) as avisos, (select count(*)::int from testemunhos where exemplo) as testemunhos,
       (select count(*)::int from pedidos_oracao where exemplo) as pedidos, (select count(*)::int from usuarios where exemplo) as pessoas,
       (select count(*)::int from usuarios where email like $1) as "contasDemo"`,
    [`%${SUFIXO_DEMO}`],
  );
  const r = c ?? { avisos: 0, testemunhos: 0, pedidos: 0, pessoas: 0, contasDemo: 0 };
  return { ...r, total: r.avisos + r.testemunhos + r.pedidos + r.pessoas };
}

export async function numerosDaCasa(ator: Ator | null, agora: Date = new Date()): Promise<NumerosDaCasa> {
  const eu = exigirPapelDe(ator, "admin");
  const n = await um<Omit<NumerosDaCasa, "proximoCulto" | "exemplos">>(
    `select
      (select count(*)::int from usuarios where ativo and papel <> 'visitante') as membros,
      (select count(*)::int from usuarios where ativo) as contas,
      (select count(*)::int from usuarios where ativo and criado_em > $1) as "novosNaSemana",
      (select count(*)::int from testemunhos where status = 'pendente') as "testemunhosPendentes",
      (select count(*)::int from comentarios_oracao where status = 'pendente') as "comentariosPendentes",
      (select count(*)::int from pedidos_oracao where status = 'ativo') as "pedidosAtivos",
      (select count(*)::int from pedidos_oracao where status = 'ativo' and urgente) as "pedidosUrgentes",
      (select count(*)::int from candidaturas where status in ('recebida','em_conversa')) as "candidaturasAbertas",
      (select count(*)::int from solicitacoes_pastorais where tipo = 'batismo' and status <> 'concluido') as "interessadosBatismo",
      (select count(*)::int from solicitacoes_pastorais where tipo = 'membresia' and status <> 'concluido') as "interessadosMembresia",
      (select count(*)::int from solicitacoes_pastorais where tipo in ('decisao','conversa') and status <> 'concluido') as "outrasSolicitacoes",
      (select count(*)::int from redefinicoes_senha where status = 'pendente' and criado_em > $2) as "pedidosDeSenha",
      (select count(*)::int from tarefas where concluida_em is null) as "tarefasAbertas"`,
    [new Date(agora.getTime() - 7 * 86_400_000), new Date(agora.getTime() - 14 * 86_400_000)],
  );
  if (!n) throw new Error("sem números");
  const c = await proximoCulto(null, agora);
  const p = c
    ? await um<{ n: number; pessoas: number; criancas: number }>(
        "select count(*)::int as n, (count(*) + coalesce(sum(acompanhantes),0))::int as pessoas, coalesce(sum(criancas),0)::int as criancas from presencas where culto_id = $1 and data = $2 and status = 'confirmada'",
        [c.id, c.proxima.data],
      )
    : null;
  return {
    ...n,
    proximoCulto: c ? { cultoId: c.id, nome: c.nome, data: c.proxima.data, inicio: c.proxima.inicio, confirmacoes: p?.n ?? 0, totalEsperado: p?.pessoas ?? 0, totalCriancas: p?.criancas ?? 0 } : null,
    exemplos: await contarExemplos(eu),
  };
}

// ---------- Usuários e papéis ----------

export interface UsuarioAdmin {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  papel: Papel;
  ativo: boolean;
  avatarUrl: string | null;
  nascimento: string;
  comoConheceu: string;
  /** O que a pessoa declarou no cadastro. */
  jaMembro: boolean;
  jaBatizado: boolean;
  ministerios: string[];
  ministeriosInteresse: string[];
  exemplo: boolean;
  contaDemo: boolean;
  /** Sou eu: a interface deve esconder troca de papel e desativação. */
  euMesmo: boolean;
  criadoEm: Date;
}
export interface FiltroUsuarios {
  busca?: string;
  papel?: Papel | null;
  pagina?: number;
  porPagina?: number; // padrão 50, máx. 5000 (exportação)
}

export async function listarUsuarios(ator: Ator | null, f: FiltroUsuarios = {}): Promise<{ itens: UsuarioAdmin[]; total: number; pagina: number; temMais: boolean }> {
  const eu = exigirPapelDe(ator, "admin");
  const porPagina = Math.min(Math.max(Math.trunc(f.porPagina ?? 50) || 50, 1), 5000);
  const pagina = Math.max(Math.trunc(f.pagina ?? 1) || 1, 1);
  const papel = f.papel && PAPEIS.includes(f.papel) ? f.papel : "";
  const onde = `($1 = '' or u.papel = $1) and ($2 = '' or ${sqlNormalizado("u.nome || ' ' || u.email || ' ' || u.telefone")} like $2)`;
  const params = [papel, f.busca?.trim() ? padraoBusca(f.busca) : ""];
  const total = (await um<{ n: number }>(`select count(*)::int as n from usuarios u where ${onde}`, params))?.n ?? 0;
  const linhas = await q<{ id: string; nome: string; email: string; telefone: string; papel: Papel; ativo: boolean; foto_id: string | null; nascimento: string | null; como_conheceu: string; ja_membro: boolean; ja_batizado: boolean; ministerios_interesse: string[]; ministerios: string[]; exemplo: boolean; criado_em: Date }>(
    `select u.id, u.nome, u.email, u.telefone, u.papel, u.ativo, u.foto_id, u.nascimento, u.como_conheceu, u.ja_membro, u.ja_batizado, u.exemplo, u.criado_em,
       coalesce((select jsonb_agg(m.nome order by m.ordem) from ministerios m where jsonb_exists(u.ministerios_interesse, m.id)), '[]'::jsonb) as ministerios_interesse,
       coalesce((select jsonb_agg(m.nome order by m.ordem) from ministerio_membros mm join ministerios m on m.id = mm.ministerio_id where mm.usuario_id = u.id), '[]'::jsonb) as ministerios
     from usuarios u where ${onde} order by u.criado_em desc, u.id limit ${porPagina} offset ${(pagina - 1) * porPagina}`,
    params,
  );
  return {
    total,
    pagina,
    temMais: pagina * porPagina < total,
    itens: linhas.map((l) => ({
      id: l.id,
      nome: l.nome,
      email: l.email,
      telefone: l.telefone,
      papel: l.papel,
      ativo: l.ativo,
      avatarUrl: urlFoto(l.foto_id),
      nascimento: l.nascimento ?? "",
      comoConheceu: l.como_conheceu,
      jaMembro: l.ja_membro,
      jaBatizado: l.ja_batizado,
      ministerios: l.ministerios,
      ministeriosInteresse: l.ministerios_interesse,
      exemplo: l.exemplo,
      contaDemo: l.email.endsWith(SUFIXO_DEMO),
      euMesmo: l.id === eu.id,
      criadoEm: new Date(l.criado_em),
    })),
  };
}

/** Só admin muda papéis; ninguém muda o próprio; sempre sobra um admin. */
export async function alterarPapel(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ usuarioId: v.id, papel: z.enum(PAPEIS, { error: "Escolha um papel." }) }), entrada);
  if (d.usuarioId === eu.id) throw erros.semPermissao("Ninguém muda o próprio papel. Peça a outro administrador.");
  await tx(async (e) => {
    if (d.papel !== "admin") await garantirOutroAdmin(e, d.usuarioId);
    const u = (await e.q<{ papel: Papel; exemplo: boolean }>("select papel, exemplo from usuarios where id = $1 for update", [d.usuarioId]))[0];
    if (!u) throw erros.naoEncontrado("Não encontramos esta pessoa.");
    if (u.exemplo && nivel(d.papel) >= nivel("lider")) throw erros.invalido("Esta é uma pessoa de exemplo e não pode assumir a liderança.");
    if (u.papel === d.papel) return;
    await e.q("update usuarios set papel = $2, ja_membro = ja_membro or $2 <> 'visitante', atualizado_em = $3 where id = $1", [d.usuarioId, d.papel, new Date()]);
    if (nivel(d.papel) > nivel(u.papel)) {
      await notificar({ usuarioId: d.usuarioId, tipo: "conta", titulo: `Seu novo papel na Arca: ${ROTULO_PAPEL[d.papel]}`, texto: "Um novo passo na família. Obrigado por caminhar com a gente.", link: "/perfil" }, e);
    }
  });
}

/** Suspende ou devolve o acesso. Suspender derruba as sessões abertas. */
export async function alterarAtivo(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ usuarioId: v.id, ativo: z.boolean() }), entrada);
  if (d.usuarioId === eu.id) throw erros.semPermissao("Você não pode suspender a própria conta.");
  await tx(async (e) => {
    if (!d.ativo) await garantirOutroAdmin(e, d.usuarioId);
    const r = await e.q("update usuarios set ativo = $2, atualizado_em = $3 where id = $1 returning id", [d.usuarioId, d.ativo, new Date()]);
    if (!r.length) throw erros.naoEncontrado("Não encontramos esta pessoa.");
    if (!d.ativo) await e.q("delete from sessoes where usuario_id = $1", [d.usuarioId]);
  });
}

/** LGPD: apaga a conta de alguém que pediu isso à liderança. */
export async function excluirUsuario(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ usuarioId: v.id }), entrada);
  if (d.usuarioId === eu.id) throw erros.invalido("Para apagar a sua própria conta, use a página de perfil.");
  await tx(async (e) => {
    await garantirOutroAdmin(e, d.usuarioId);
    if (!(await e.q("select 1 from usuarios where id = $1", [d.usuarioId])).length) throw erros.naoEncontrado("Não encontramos esta pessoa.");
    await apagarUsuario(e, d.usuarioId);
  });
}

// ---------- Conteúdo de exemplo ----------

/**
 * Remove tudo o que veio do seed de demonstração (avisos, testemunhos, pedidos e pessoas
 * fictícias). Com `incluirContasDemo`, apaga também as contas @igrejaarca.exemplo, menos a de
 * quem está executando.
 */
export async function removerExemplos(ator: Ator | null, entrada: unknown): Promise<{ removidos: number }> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ incluirContasDemo: z.boolean().optional().default(false) }), entrada ?? {});
  return tx(async (e) => {
    let removidos = 0;
    for (const tabela of ["avisos", "testemunhos", "comentarios_oracao", "pedidos_oracao", "tarefas"]) {
      removidos += (await e.q(`delete from ${tabela} where exemplo returning id`)).length;
    }
    const pessoas = await e.q<{ id: string }>("select id from usuarios where (exemplo or ($1::boolean and email like $2)) and id <> $3", [d.incluirContasDemo, `%${SUFIXO_DEMO}`, eu.id]);
    for (const p of pessoas) await apagarUsuario(e, p.id);
    // Lembretes que apontavam para avisos e testemunhos que não existem mais.
    await e.q("delete from notificacoes n where n.link like '/avisos/%' and not exists (select 1 from avisos a where n.link = '/avisos/' || a.id)");
    await e.q("delete from notificacoes n where n.link like '/testemunhos/%' and not exists (select 1 from testemunhos t where n.link = '/testemunhos/' || t.id)");
    return { removidos: removidos + pessoas.length };
  });
}
