import "server-only";
import { z } from "zod";
import { urlFoto } from "@/lib/caminho";
import { ehDuplicado, novoId, q, tx, um } from "@/lib/db";
import { STATUS_CANDIDATURA, temPapel, type Papel, type StatusCandidatura, type StatusEscala } from "@/lib/dominio";
import { dataSP, formatarDataLonga, formatarHora, ocorrenciaNaData, proximasOcorrencias, type Ocorrencia } from "@/lib/tempo";
import { exigirAtor, exigirPapelDe, type Ator } from "./auth";
import { listarCultos, obterCulto, type Culto } from "./cultos";
import { erros, validar, v } from "./erros";
import { notificar, notificarPapel } from "./notificacoes";

// ---------- Ministérios ----------

export interface Ministerio {
  id: string;
  nome: string;
  resumo: string;
  oQueFaz: string;
  quandoServe: string;
  perfil: string;
  vagasAbertas: boolean;
  vagasTexto: string;
  /** "Liderança do ministério" até o admin preencher. */
  liderNome: string;
  /** Chave de `fotos` em src/lib/fotos.ts, ou "". */
  fotoChave: string;
  /** Nome de ícone Lucide em kebab-case, ex. "hand-heart". */
  icone: string;
  naEscala: boolean;
  ordem: number;
  ativo: boolean;
}
interface LinhaMinisterio {
  id: string;
  nome: string;
  resumo: string;
  o_que_faz: string;
  quando_serve: string;
  perfil: string;
  vagas_abertas: boolean;
  vagas_texto: string;
  lider_nome: string;
  foto_chave: string;
  icone: string;
  na_escala: boolean;
  ordem: number;
  ativo: boolean;
}
function paraMinisterio(l: LinhaMinisterio): Ministerio {
  return {
    id: l.id,
    nome: l.nome,
    resumo: l.resumo,
    oQueFaz: l.o_que_faz,
    quandoServe: l.quando_serve,
    perfil: l.perfil,
    vagasAbertas: l.vagas_abertas,
    vagasTexto: l.vagas_texto,
    liderNome: l.lider_nome,
    fotoChave: l.foto_chave,
    icone: l.icone,
    naEscala: l.na_escala,
    ordem: l.ordem,
    ativo: l.ativo,
  };
}

export async function listarMinisterios(opcoes: { incluirInativos?: boolean } = {}): Promise<Ministerio[]> {
  return (await q<LinhaMinisterio>(`select * from ministerios ${opcoes.incluirInativos ? "" : "where ativo"} order by ordem, nome`)).map(paraMinisterio);
}
export async function obterMinisterio(id: string): Promise<Ministerio | null> {
  const l = await um<LinhaMinisterio>("select * from ministerios where id = $1", [id]);
  return l ? paraMinisterio(l) : null;
}

const esquemaMinisterio = z.object({
  id: v.id.optional(),
  nome: v.texto("o nome do ministério", 3, 80),
  resumo: v.opcional(240),
  oQueFaz: v.opcional(1500),
  quandoServe: v.opcional(300),
  perfil: v.opcional(600),
  vagasAbertas: z.boolean().optional().default(true),
  vagasTexto: v.opcional(200),
  liderNome: v.opcional(120),
  fotoChave: z.string().regex(/^[A-Za-z0-9-]{0,40}$/, "Imagem inválida.").optional().default(""),
  icone: z.string().regex(/^[a-z0-9-]{0,40}$/, "Ícone inválido.").optional().default(""),
  naEscala: z.boolean().optional().default(true),
  ativo: z.boolean().optional().default(true),
});
export type EntradaMinisterio = z.input<typeof esquemaMinisterio>;

/** Cria (sem id) ou edita (com id) um ministério. Só admin. */
export async function salvarMinisterio(ator: Ator | null, entrada: unknown): Promise<Ministerio> {
  exigirPapelDe(ator, "admin");
  const d = validar(esquemaMinisterio, entrada);
  const id = d.id ?? novoId();
  const campos = [id, d.nome, d.resumo, d.oQueFaz, d.quandoServe, d.perfil, d.vagasAbertas, d.vagasTexto, d.liderNome || "Liderança do ministério", d.fotoChave, d.icone, d.naEscala, d.ativo, new Date()];
  if (d.id) {
    const r = await q(
      `update ministerios set nome=$2, resumo=$3, o_que_faz=$4, quando_serve=$5, perfil=$6, vagas_abertas=$7, vagas_texto=$8, lider_nome=$9,
         foto_chave=$10, icone=$11, na_escala=$12, ativo=$13, atualizado_em=$14 where id=$1 returning id`,
      campos,
    );
    if (!r.length) throw erros.naoEncontrado("Este ministério não existe mais.");
  } else {
    await q(
      `insert into ministerios (id, nome, resumo, o_que_faz, quando_serve, perfil, vagas_abertas, vagas_texto, lider_nome, foto_chave, icone, na_escala, ativo, atualizado_em, ordem)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,(select coalesce(max(ordem),0)+1 from ministerios))`,
      campos,
    );
  }
  const m = await obterMinisterio(id);
  if (!m) throw new Error("ministério não gravado");
  return m;
}

export interface PessoaMinisterio {
  usuarioId: string;
  nome: string;
  avatarUrl: string | null;
  funcao: "voluntario" | "lider";
  exemplo: boolean;
}
/** Equipe de um ministério (sem telefone). Liderança. */
export async function listarEquipe(ator: Ator | null, ministerioId: string): Promise<PessoaMinisterio[]> {
  exigirPapelDe(ator, "lider");
  const linhas = await q<{ id: string; nome: string; foto_id: string | null; funcao: "voluntario" | "lider"; exemplo: boolean }>(
    `select u.id, u.nome, u.foto_id, mm.funcao, u.exemplo from ministerio_membros mm join usuarios u on u.id = mm.usuario_id
     where mm.ministerio_id = $1 and u.ativo order by u.nome`,
    [ministerioId],
  );
  return linhas.map((l) => ({ usuarioId: l.id, nome: l.nome, avatarUrl: urlFoto(l.foto_id), funcao: l.funcao, exemplo: l.exemplo }));
}

/** Equipes de que a própria pessoa faz parte (inclusive quando a liderança a colocou direto, sem inscrição). */
export async function minhasEquipes(ator: Ator | null): Promise<{ ministerioId: string; ministerioNome: string; funcao: "voluntario" | "lider" }[]> {
  const eu = exigirAtor(ator);
  const linhas = await q<{ id: string; nome: string; funcao: "voluntario" | "lider" }>(
    "select m.id, m.nome, mm.funcao from ministerio_membros mm join ministerios m on m.id = mm.ministerio_id where mm.usuario_id = $1 and m.ativo order by m.ordem, m.nome",
    [eu.id],
  );
  return linhas.map((l) => ({ ministerioId: l.id, ministerioNome: l.nome, funcao: l.funcao }));
}

const PROMOVER = "update usuarios set papel = 'voluntario', atualizado_em = now() where id = $1 and papel in ('visitante','membro')";

/** Admin coloca alguém direto na equipe (sem candidatura). */
export async function adicionarNaEquipe(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "admin");
  const d = validar(z.object({ ministerioId: v.id, usuarioId: v.id, funcao: z.enum(["voluntario", "lider"]).optional().default("voluntario") }), entrada);
  const m = await obterMinisterio(d.ministerioId);
  if (!m) throw erros.naoEncontrado("Este ministério não existe mais.");
  if (!(await um("select 1 from usuarios where id = $1 and ativo", [d.usuarioId]))) throw erros.naoEncontrado("Não encontramos esta pessoa.");
  await tx(async (e) => {
    await e.q("insert into ministerio_membros (ministerio_id, usuario_id, funcao) values ($1,$2,$3) on conflict (ministerio_id, usuario_id) do update set funcao = excluded.funcao", [d.ministerioId, d.usuarioId, d.funcao]);
    await e.q(PROMOVER, [d.usuarioId]);
    await notificar({ usuarioId: d.usuarioId, tipo: "servir", titulo: `Você faz parte da equipe: ${m.nome}`, texto: "Obrigado por servir a casa. Suas escalas vão aparecer aqui no app.", link: "/servir#escala", chave: `equipe:${m.id}` }, e);
  });
}

export async function removerDaEquipe(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "admin");
  const d = validar(z.object({ ministerioId: v.id, usuarioId: v.id }), entrada);
  await tx(async (e) => {
    await e.q("delete from ministerio_membros where ministerio_id = $1 and usuario_id = $2", [d.ministerioId, d.usuarioId]);
    await e.q("delete from escalas where ministerio_id = $1 and usuario_id = $2 and inicio_em > $3", [d.ministerioId, d.usuarioId, new Date()]);
    await e.q("delete from notificacoes where usuario_id = $1 and chave = $2", [d.usuarioId, `equipe:${d.ministerioId}`]);
  });
}

// ---------- Candidaturas ----------

export interface Candidatura {
  id: string;
  ministerioId: string;
  ministerioNome: string;
  /** Ids de culto e/ou textos livres ("Sábado à tarde"). `disponibilidadeTexto` já vem pronto para exibir. */
  disponibilidade: string[];
  disponibilidadeTexto: string;
  experiencia: string;
  motivo: string;
  telefone: string;
  status: StatusCandidatura;
  recadoLideranca: string;
  criadoEm: Date;
  atualizadoEm: Date;
}
export interface CandidaturaAdmin extends Candidatura {
  usuarioId: string;
  nome: string;
  email: string;
  papel: Papel;
}
interface LinhaCandidatura {
  id: string;
  usuario_id: string;
  nome: string;
  email: string;
  papel: Papel;
  ministerio_id: string;
  ministerio_nome: string;
  disponibilidade: string[];
  experiencia: string;
  motivo: string;
  telefone: string;
  status: StatusCandidatura;
  recado_lideranca: string;
  criado_em: Date;
  atualizado_em: Date;
}
const SQL_CAND = `select c.*, u.nome, u.email, u.papel, m.nome as ministerio_nome from candidaturas c
  join usuarios u on u.id = c.usuario_id join ministerios m on m.id = c.ministerio_id`;
function paraCandidatura(l: LinhaCandidatura, cultos: Culto[]): Candidatura {
  const itens = Array.isArray(l.disponibilidade) ? l.disponibilidade : [];
  return {
    id: l.id,
    ministerioId: l.ministerio_id,
    ministerioNome: l.ministerio_nome,
    disponibilidade: itens,
    disponibilidadeTexto: itens.map((i) => cultos.find((c) => c.id === i)?.nome ?? i).join(", "),
    experiencia: l.experiencia,
    motivo: l.motivo,
    telefone: l.telefone,
    status: l.status,
    recadoLideranca: l.recado_lideranca,
    criadoEm: new Date(l.criado_em),
    atualizadoEm: new Date(l.atualizado_em),
  };
}

const esquemaCandidatura = z.object({
  ministerioId: v.id,
  disponibilidade: z.array(z.string().trim().min(1).max(80)).min(1, "Marque pelo menos um dia em que você pode servir.").max(12),
  experiencia: v.opcional(800),
  motivo: v.texto("por que você quer servir", 10, 1000),
  telefone: v.telefone,
});
export type EntradaCandidatura = z.input<typeof esquemaCandidatura>;

export async function candidatar(ator: Ator | null, entrada: unknown): Promise<{ id: string }> {
  const eu = exigirAtor(ator);
  const d = validar(esquemaCandidatura, entrada);
  const m = await obterMinisterio(d.ministerioId);
  if (!m || !m.ativo) throw erros.naoEncontrado("Este ministério não está recebendo inscrições.");
  if (!m.vagasAbertas) throw erros.invalido(`${m.nome} está com a equipe completa agora. Que tal conhecer outro ministério?`);
  if (await um("select 1 from ministerio_membros where ministerio_id = $1 and usuario_id = $2", [m.id, eu.id])) throw erros.conflito(`Você já faz parte da equipe: ${m.nome}.`);
  const jaRecebida = () => erros.conflito("Já recebemos a sua inscrição para este ministério. Acompanhe por aqui, logo alguém fala com você.");
  if (await um("select 1 from candidaturas where usuario_id = $1 and ministerio_id = $2 and status in ('recebida','em_conversa')", [eu.id, m.id])) {
    throw jaRecebida();
  }
  const id = novoId();
  // Dois toques no botão ao mesmo tempo: o índice de inscrição aberta deixa passar só uma.
  const nova = await q(
    `insert into candidaturas (id, usuario_id, ministerio_id, disponibilidade, experiencia, motivo, telefone) values ($1,$2,$3,$4::jsonb,$5,$6,$7)
     on conflict (usuario_id, ministerio_id) where status in ('recebida','em_conversa') and not repetida do nothing returning id`,
    [id, eu.id, m.id, JSON.stringify(d.disponibilidade), d.experiencia, d.motivo, d.telefone],
  );
  if (!nova.length) throw jaRecebida();
  await notificarPapel("admin", { tipo: "servir", titulo: `${eu.nome} quer servir`, texto: `Nova inscrição para ${m.nome}.`, link: "/admin/voluntarios", sobreUsuarioId: eu.id }, { exceto: eu.id });
  return { id };
}

export async function minhasCandidaturas(ator: Ator | null): Promise<Candidatura[]> {
  const eu = exigirAtor(ator);
  const cultos = await listarCultos({ incluirInativos: true });
  return (await q<LinhaCandidatura>(`${SQL_CAND} where c.usuario_id = $1 order by c.criado_em desc`, [eu.id])).map((l) => paraCandidatura(l, cultos));
}

/** Desistir de uma inscrição que ainda não foi aprovada. */
export async function cancelarCandidatura(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const { id } = validar(z.object({ id: v.id }), entrada);
  const r = await q("delete from candidaturas where id = $1 and usuario_id = $2 and status <> 'aprovada' returning id", [id, eu.id]);
  if (!r.length) throw erros.naoEncontrado("Não encontramos essa inscrição em aberto.");
}

export async function listarCandidaturas(ator: Ator | null, f: { status?: StatusCandidatura | null; ministerioId?: string | null; /** Exportação: sem o corte de 500 da tela. */ todas?: boolean } = {}): Promise<CandidaturaAdmin[]> {
  exigirPapelDe(ator, "admin");
  const cultos = await listarCultos({ incluirInativos: true });
  const linhas = await q<LinhaCandidatura>(
    `${SQL_CAND} where ($1 = '' or c.status = $1) and ($2 = '' or c.ministerio_id = $2) order by (c.status in ('recebida','em_conversa')) desc, c.criado_em desc ${f.todas ? "" : "limit 500"}`,
    [f.status ?? "", f.ministerioId ?? ""],
  );
  return linhas.map((l) => ({ ...paraCandidatura(l, cultos), usuarioId: l.usuario_id, nome: l.nome, email: l.email, papel: l.papel }));
}

/** Muda o andamento. Aprovar coloca a pessoa na equipe e a torna voluntária. */
export async function atualizarCandidatura(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id, status: z.enum(STATUS_CANDIDATURA), recado: v.opcional(500) }), entrada);
  await tx(async (e) => {
    const c = (await e.q<{ usuario_id: string; ministerio_id: string; status: StatusCandidatura; ministerio: string }>(
      "select c.usuario_id, c.ministerio_id, c.status, m.nome as ministerio from candidaturas c join ministerios m on m.id = c.ministerio_id where c.id = $1 for update of c",
      [d.id],
    ))[0];
    if (!c) throw erros.naoEncontrado("Esta inscrição não existe mais.");
    await e.q("update candidaturas set status = $2, recado_lideranca = $3, atualizado_por = $4, atualizado_em = $5 where id = $1", [d.id, d.status, d.recado, eu.id, new Date()]);
    if (c.status === d.status) return;
    if (d.status === "aprovada") {
      await e.q("insert into ministerio_membros (ministerio_id, usuario_id) values ($1,$2) on conflict do nothing", [c.ministerio_id, c.usuario_id]);
      await e.q(PROMOVER, [c.usuario_id]);
    } else if (c.status === "aprovada") {
      await e.q("delete from ministerio_membros where ministerio_id = $1 and usuario_id = $2 and funcao = 'voluntario'", [c.ministerio_id, c.usuario_id]);
      await e.q("delete from escalas where ministerio_id = $1 and usuario_id = $2 and inicio_em > $3", [c.ministerio_id, c.usuario_id, new Date()]);
    }
    const textos: Record<StatusCandidatura, { titulo: string; texto: string }> = {
      recebida: { titulo: `Recebemos a sua inscrição: ${c.ministerio}`, texto: "Em breve alguém da liderança fala com você." },
      em_conversa: { titulo: `Vamos conversar sobre ${c.ministerio}?`, texto: "A liderança leu a sua inscrição e vai te procurar." },
      aprovada: { titulo: `Que bom ter você na equipe: ${c.ministerio}`, texto: "Servir é pertencer. As suas próximas escalas vão aparecer aqui." },
      nao_agora: { titulo: `Sobre a sua inscrição em ${c.ministerio}`, texto: "Neste momento não vamos seguir por este caminho, mas tem lugar pra você na casa. Vamos conversar?" },
    };
    const t = textos[d.status];
    await notificar({ usuarioId: c.usuario_id, tipo: "servir", titulo: t.titulo, texto: d.recado ? `${t.texto} Recado: ${d.recado}` : t.texto, link: "/servir#minhas-inscricoes" }, e);
  }).catch((x: unknown) => {
    // Reabrir uma inscrição antiga quando a pessoa já mandou outra.
    throw ehDuplicado(x) ? erros.conflito("Esta pessoa já tem outra inscrição aberta para este ministério. Cuide por ela.") : x;
  });
}

// ---------- Escalas ----------

export interface ItemEscala {
  id: string;
  cultoId: string;
  cultoNome: string;
  data: string;
  inicio: Date;
  ministerioId: string;
  ministerioNome: string;
  funcao: string;
  status: StatusEscala;
}
export interface PessoaEscalada {
  escalaId: string;
  usuarioId: string;
  nome: string;
  avatarUrl: string | null;
  funcao: string;
  status: StatusEscala;
}
export interface EscalaDoCulto {
  culto: Culto;
  ocorrencia: Ocorrencia;
  /** Quem vê só o total (visitantes) recebe `pessoas: []` e `total` preenchido. */
  equipes: { ministerio: Ministerio; total: number; pessoas: PessoaEscalada[] }[];
}

/** Escalas dos próximos cultos. Nomes só para membros em diante. */
export async function listarEscalas(ator: Ator | null, porCulto = 2, agora: Date = new Date()): Promise<EscalaDoCulto[]> {
  const cultos = await listarCultos();
  const ministerios = (await listarMinisterios()).filter((m) => m.naEscala);
  const linhas = await q<{ id: string; culto_id: string; data: string; ministerio_id: string; usuario_id: string; nome: string; foto_id: string | null; funcao: string; status: StatusEscala }>(
    `select e.id, e.culto_id, e.data, e.ministerio_id, e.usuario_id, u.nome, u.foto_id, e.funcao, e.status from escalas e
     join usuarios u on u.id = e.usuario_id where e.data >= $1 and u.ativo order by u.nome`,
    [dataSP(new Date(agora.getTime() - 86_400_000))],
  );
  const veNomes = temPapel(ator?.papel, "membro");
  const lista: EscalaDoCulto[] = [];
  for (const culto of cultos) {
    for (const ocorrencia of proximasOcorrencias(culto, agora, Math.min(Math.max(porCulto, 1), 8))) {
      lista.push({
        culto,
        ocorrencia,
        equipes: ministerios.map((ministerio) => {
          const deste = linhas.filter((l) => l.culto_id === culto.id && l.data === ocorrencia.data && l.ministerio_id === ministerio.id);
          return {
            ministerio,
            total: deste.filter((l) => l.status !== "recusada").length,
            pessoas: veNomes
              ? deste
                  .filter((l) => l.status !== "recusada" || temPapel(ator?.papel, "lider"))
                  .map((l) => ({ escalaId: l.id, usuarioId: l.usuario_id, nome: l.nome, avatarUrl: urlFoto(l.foto_id), funcao: l.funcao, status: l.status }))
              : [],
          };
        }),
      });
    }
  }
  return lista.sort((a, b) => a.ocorrencia.inicio.getTime() - b.ocorrencia.inicio.getTime());
}

/** Minhas escalas daqui pra frente. */
export async function minhasEscalas(ator: Ator | null, agora: Date = new Date()): Promise<ItemEscala[]> {
  const eu = exigirAtor(ator);
  const linhas = await q<{ id: string; culto_id: string; culto: string; data: string; inicio_em: Date; ministerio_id: string; ministerio: string; funcao: string; status: StatusEscala }>(
    `select e.id, e.culto_id, c.nome as culto, e.data, e.inicio_em, e.ministerio_id, m.nome as ministerio, e.funcao, e.status
     from escalas e join cultos c on c.id = e.culto_id join ministerios m on m.id = e.ministerio_id
     where e.usuario_id = $1 and e.inicio_em + c.duracao_min * interval '1 minute' > $2::timestamptz order by e.inicio_em limit 40`,
    [eu.id, agora],
  );
  return linhas.map((l) => ({ id: l.id, cultoId: l.culto_id, cultoNome: l.culto, data: l.data, inicio: new Date(l.inicio_em), ministerioId: l.ministerio_id, ministerioNome: l.ministerio, funcao: l.funcao, status: l.status }));
}

/** Líder ou admin escala alguém da equipe para uma ocorrência (culto + data). */
export async function escalar(ator: Ator | null, entrada: unknown, agora: Date = new Date()): Promise<{ id: string }> {
  const eu = exigirPapelDe(ator, "lider");
  const d = validar(z.object({ cultoId: v.id, data: v.data, ministerioId: v.id, usuarioId: v.id, funcao: v.opcional(80) }), entrada);
  const culto = await obterCulto(d.cultoId);
  if (!culto || !culto.ativo) throw erros.naoEncontrado("Este culto não está mais na agenda.");
  const oc = ocorrenciaNaData(culto, d.data);
  if (!oc) throw erros.invalido(`O ${culto.nome} não acontece nesse dia.`);
  if (oc.fim <= agora) throw erros.invalido("Este culto já aconteceu. Escolha uma data daqui pra frente.");
  const m = await obterMinisterio(d.ministerioId);
  if (!m || !m.ativo) throw erros.naoEncontrado("Este ministério não existe mais.");
  const pessoa = await um<{ nome: string }>(
    "select u.nome from usuarios u join ministerio_membros mm on mm.usuario_id = u.id and mm.ministerio_id = $2 where u.id = $1 and u.ativo",
    [d.usuarioId, d.ministerioId],
  );
  if (!pessoa) throw erros.invalido(`Esta pessoa ainda não faz parte da equipe: ${m.nome}.`, { usuarioId: "Escolha alguém da equipe." });
  const id = novoId();
  const r = await q(
    `insert into escalas (id, culto_id, data, inicio_em, ministerio_id, usuario_id, funcao, criado_por) values ($1,$2,$3,$4,$5,$6,$7,$8)
     on conflict (culto_id, data, ministerio_id, usuario_id) do nothing returning id`,
    [id, d.cultoId, d.data, oc.inicio, d.ministerioId, d.usuarioId, d.funcao, eu.id],
  );
  if (!r.length) throw erros.conflito(`${pessoa.nome} já está nesta escala.`);
  await notificar({
    usuarioId: d.usuarioId,
    tipo: "escala",
    titulo: `Você está na escala: ${m.nome}`,
    texto: `${culto.nome}, ${formatarDataLonga(d.data)}, às ${formatarHora(culto.hora)}. ${oc.inicio <= agora ? "Já está acontecendo. Obrigado por servir." : "Você consegue? Confirme pra gente."}`,
    link: "/servir#escala",
    chave: `escala:${id}`,
  });
  return { id };
}

export async function removerDaEscala(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "lider");
  const { id } = validar(z.object({ id: v.id }), entrada);
  const r = await q<{ usuario_id: string; data: string; inicio_em: Date; culto_id: string; ministerio_id: string }>("delete from escalas where id = $1 returning usuario_id, data, inicio_em, culto_id, ministerio_id", [id]);
  const e = r[0];
  if (!e) throw erros.naoEncontrado("Esta escala não existe mais.");
  await q("delete from notificacoes where usuario_id = $1 and chave in ($2,$3)", [e.usuario_id, `escala:${id}`, `lembrete-escala:${e.culto_id}:${e.data}:${e.ministerio_id}`]);
  if (new Date(e.inicio_em) > new Date()) {
    await notificar({ usuarioId: e.usuario_id, tipo: "escala", titulo: "A sua escala mudou", texto: `Você não está mais na escala de ${formatarDataLonga(e.data)}. Obrigado pela disposição.`, link: "/servir#escala" });
  }
}

/** A pessoa escalada confirma ou avisa que não vai poder. */
export async function responderEscala(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ id: v.id, resposta: z.enum(["confirmada", "recusada"]) }), entrada);
  const agora = new Date();
  const r = await q<{ criado_por: string | null; data: string; ministerio_id: string; culto_id: string }>(
    "update escalas set status = $3, respondido_em = $4 where id = $1 and usuario_id = $2 and inicio_em > $4 returning criado_por, data, ministerio_id, culto_id",
    [d.id, eu.id, d.resposta, agora],
  );
  const e = r[0];
  if (!e) throw erros.naoEncontrado("Esta escala não existe mais ou o culto já começou.");
  if (d.resposta === "recusada" && e.criado_por && e.criado_por !== eu.id) {
    const m = await obterMinisterio(e.ministerio_id);
    await notificar({ usuarioId: e.criado_por, tipo: "escala", titulo: `${eu.nome} não vai poder servir`, texto: `${m?.nome ?? "Escala"}, ${formatarDataLonga(e.data)}. Que tal convidar outra pessoa da equipe?`, link: "/organizacao#escalas", chave: `escala-recusada:${d.id}`, sobreUsuarioId: eu.id });
  }
}
