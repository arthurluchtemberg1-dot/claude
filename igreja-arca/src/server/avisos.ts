import "server-only";
import { z } from "zod";
import { padraoBusca, sqlNormalizado } from "@/lib/busca";
import { urlFoto } from "@/lib/caminho";
import { novoId, q, tx, um, type Parametro } from "@/lib/db";
import { CATEGORIAS_AVISO, CATEGORIAS_COMUNHAO, ROTULO_CATEGORIA_AVISO, temPapel, type CategoriaAviso } from "@/lib/dominio";
import { dataSP, formatarDataHora, instanteDe, partesSP } from "@/lib/tempo";
import { gerarIcs, type ArquivoIcs } from "@/lib/ics";
import { exigirAtor, exigirPapelDe, type Ator } from "./auth";
import { erros, validar, v } from "./erros";
import { notificar, notificarTodos } from "./notificacoes";

export interface Aviso {
  id: string;
  titulo: string;
  texto: string;
  categoria: CategoriaAviso;
  eventoEm: Date | null;
  eventoFimEm: Date | null;
  /** O evento já terminou. A interface deve mostrar "Já aconteceu". */
  encerrado: boolean;
  local: string;
  /** Chave de `fotos` em src/lib/fotos.ts (foto real da casa) ou "". */
  imagemChave: string;
  /** Foto enviada pelo admin; tem prioridade sobre imagemChave. */
  fotoId: string | null;
  fotoUrl: string | null;
  fixado: boolean;
  permiteInteresse: boolean;
  publicado: boolean;
  /** Pessoas esperadas (quem confirmou + acompanhantes). */
  totalInteressados: number;
  /** Eu já confirmei. */
  euVou: boolean;
  meusAcompanhantes: number;
  exemplo: boolean;
  criadoEm: Date;
}

interface LinhaAviso {
  id: string;
  titulo: string;
  texto: string;
  categoria: CategoriaAviso;
  evento_em: Date | null;
  evento_fim_em: Date | null;
  local: string;
  imagem_chave: string;
  foto_id: string | null;
  fixado: boolean;
  permite_interesse: boolean;
  publicado: boolean;
  exemplo: boolean;
  criado_em: Date;
  total: number;
  eu_vou: boolean;
  meus: number | null;
}

/** Sem horário de término, consideramos o evento encerrado 3 horas depois do início. */
const FIM = "coalesce(a.evento_fim_em, a.evento_em + interval '3 hours')";
const SQL = `select a.*,
  (select (count(*) + coalesce(sum(i.acompanhantes),0))::int from aviso_interesses i where i.aviso_id = a.id) as total,
  exists (select 1 from aviso_interesses i where i.aviso_id = a.id and i.usuario_id = $1) as eu_vou,
  (select i.acompanhantes from aviso_interesses i where i.aviso_id = a.id and i.usuario_id = $1) as meus
  from avisos a`;

function fimDe(l: { evento_em: Date | null; evento_fim_em: Date | null }): number | null {
  if (l.evento_fim_em) return new Date(l.evento_fim_em).getTime();
  return l.evento_em ? new Date(l.evento_em).getTime() + 3 * 3_600_000 : null;
}
function paraAviso(l: LinhaAviso, agora: Date): Aviso {
  const fim = fimDe(l);
  return {
    id: l.id,
    titulo: l.titulo,
    texto: l.texto,
    categoria: l.categoria,
    eventoEm: l.evento_em ? new Date(l.evento_em) : null,
    eventoFimEm: l.evento_fim_em ? new Date(l.evento_fim_em) : null,
    encerrado: fim !== null && fim <= agora.getTime(),
    local: l.local,
    imagemChave: l.imagem_chave,
    fotoId: l.foto_id,
    fotoUrl: urlFoto(l.foto_id),
    fixado: l.fixado,
    permiteInteresse: l.permite_interesse,
    publicado: l.publicado,
    totalInteressados: l.total,
    euVou: l.eu_vou,
    meusAcompanhantes: l.meus ?? 0,
    exemplo: l.exemplo,
    criadoEm: new Date(l.criado_em),
  };
}

export interface FiltroAvisos {
  categoria?: CategoriaAviso | null;
  busca?: string;
  /** Esconde eventos que já terminaram (use na home). */
  semEncerrados?: boolean;
  /** Só admin: inclui rascunhos. */
  incluirRascunhos?: boolean;
  limite?: number;
}

/** Fixados primeiro, eventos encerrados por último, depois os mais recentes. */
export async function listarAvisos(ator: Ator | null, f: FiltroAvisos = {}, agora: Date = new Date()): Promise<Aviso[]> {
  const params: Parametro[] = [ator?.id ?? "", agora];
  const onde: string[] = [];
  if (!(f.incluirRascunhos && temPapel(ator?.papel, "admin"))) onde.push("a.publicado");
  if (f.categoria && CATEGORIAS_AVISO.includes(f.categoria)) {
    params.push(f.categoria);
    onde.push(`a.categoria = $${params.length}`);
  }
  if (f.busca?.trim()) {
    params.push(padraoBusca(f.busca));
    onde.push(`${sqlNormalizado("a.titulo || ' ' || a.texto")} like $${params.length}`);
  }
  const encerrado = `(a.evento_em is not null and ${FIM} <= $2::timestamptz)`;
  if (f.semEncerrados) onde.push(`not ${encerrado}`);
  params.push(Math.min(Math.max(f.limite ?? 60, 1), 200));
  const linhas = await q<LinhaAviso>(
    `${SQL} ${onde.length ? `where ${onde.join(" and ")}` : ""} order by ${encerrado}, a.fixado desc, a.criado_em desc limit $${params.length}`,
    params,
  );
  return linhas.map((l) => paraAviso(l, agora));
}

/** Próximos eventos (com data futura), do mais próximo ao mais distante. */
export async function proximosEventos(ator: Ator | null, categorias?: CategoriaAviso[], limite = 6, agora: Date = new Date()): Promise<Aviso[]> {
  const linhas = await q<LinhaAviso>(
    `${SQL} where a.publicado and a.evento_em is not null and ${FIM} > $2::timestamptz
       and ($3 = '' or a.categoria = any(string_to_array($3, ','))) order by a.evento_em limit $4`,
    [ator?.id ?? "", agora, (categorias ?? []).join(","), Math.min(Math.max(limite, 1), 50)],
  );
  return linhas.map((l) => paraAviso(l, agora));
}

/** Seção de comunhão: Santa Ceia, encontros de mulheres e de homens. */
export async function proximosEncontros(ator: Ator | null, limite = 6): Promise<Aviso[]> {
  return proximosEventos(ator, CATEGORIAS_COMUNHAO, limite);
}

export async function obterAviso(ator: Ator | null, id: string, agora: Date = new Date()): Promise<Aviso | null> {
  const l = await um<LinhaAviso>(`${SQL} where a.id = $2`, [ator?.id ?? "", id]);
  if (!l || (!l.publicado && !temPapel(ator?.papel, "admin"))) return null;
  return paraAviso(l, agora);
}

// ---------- Admin publica ----------

const esquemaAviso = z
  .object({
    id: v.id.optional(),
    titulo: v.texto("o título", 3, 120),
    texto: v.texto("o texto do aviso", 5, 4000),
    categoria: z.enum(CATEGORIAS_AVISO, { error: "Escolha uma categoria." }),
    eventoData: v.data.or(z.literal("")).optional().default(""),
    eventoHora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe o horário no formato 20:00.").or(z.literal("")).optional().default(""),
    eventoFimHora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe o horário no formato 21:30.").or(z.literal("")).optional().default(""),
    local: v.opcional(160),
    imagemChave: z.string().regex(/^[A-Za-z0-9-]{0,40}$/, "Imagem inválida.").optional().default(""),
    fotoId: v.id.nullable().optional().default(null),
    fixado: z.boolean().optional().default(false),
    permiteInteresse: z.boolean().optional().default(false),
    publicado: z.boolean().optional().default(true),
  })
  .refine((d) => !d.eventoData || d.eventoHora, { path: ["eventoHora"], message: "Informe também o horário do evento." })
  .refine((d) => d.eventoData || (!d.eventoHora && !d.eventoFimHora), { path: ["eventoData"], message: "Informe também a data do evento." })
  .refine((d) => !d.permiteInteresse || d.eventoData, { path: ["eventoData"], message: "Para a família confirmar presença, o evento precisa de data e horário." });
export type EntradaAviso = z.input<typeof esquemaAviso>;

/** Cria (sem id) ou edita (com id) um aviso. A família é avisada na primeira publicação. */
export async function salvarAviso(ator: Ator | null, entrada: unknown): Promise<Aviso> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(esquemaAviso, entrada);
  const agora = new Date();
  const inicio = d.eventoData ? instanteDe(d.eventoData, d.eventoHora) : null;
  if (inicio && dataSP(inicio) !== d.eventoData) throw erros.invalido("Confira a data do evento.", { eventoData: "Esta data não existe." });
  let fim = inicio && d.eventoFimHora ? instanteDe(d.eventoData, d.eventoFimHora) : null;
  if (fim && inicio && fim <= inicio) fim = new Date(fim.getTime() + 86_400_000); // vigília que atravessa a meia-noite
  if (d.fotoId) {
    const f = await um("select 1 from fotos where id = $1 and uso = 'aviso'", [d.fotoId]);
    if (!f) throw erros.invalido("Não encontramos a imagem enviada. Envie de novo, por favor.", { fotoId: "Envie a imagem novamente." });
  }
  const id = d.id ?? novoId();
  let primeiraPublicacao = d.publicado;
  const campos: Parametro[] = [id, d.titulo, d.texto, d.categoria, inicio, fim, d.local, d.imagemChave, d.fotoId, d.fixado, d.permiteInteresse, d.publicado, agora];
  if (d.id) {
    const antes = await um<{ evento_em: Date | null; publicado: boolean }>("select evento_em, publicado from avisos where id = $1", [d.id]);
    if (!antes) throw erros.naoEncontrado("Este aviso não existe mais.");
    primeiraPublicacao = d.publicado && !antes.publicado;
    // Editado pela liderança, deixa de ser conteúdo de exemplo.
    await q(
      `update avisos set titulo=$2, texto=$3, categoria=$4, evento_em=$5, evento_fim_em=$6, local=$7, imagem_chave=$8, foto_id=$9,
         fixado=$10, permite_interesse=$11, publicado=$12, exemplo=false, atualizado_em=$13 where id=$1`,
      campos,
    );
    const mudouData = inicio && antes.evento_em && new Date(antes.evento_em).getTime() !== inicio.getTime();
    if (mudouData && d.publicado && antes.publicado) {
      const interessados = await q<{ usuario_id: string }>("select usuario_id from aviso_interesses where aviso_id = $1", [id]);
      for (const i of interessados) {
        await notificar({
          usuarioId: i.usuario_id,
          tipo: "aviso",
          titulo: `Nova data: ${d.titulo}`,
          texto: `Agora será ${formatarDataHora(inicio)}. Sua presença continua confirmada.`,
          link: `/avisos/${id}`,
          chave: `aviso-data:${id}:${inicio.getTime()}`,
        });
      }
    }
  } else {
    await q(
      `insert into avisos (id, titulo, texto, categoria, evento_em, evento_fim_em, local, imagem_chave, foto_id, fixado, permite_interesse, publicado, criado_em, atualizado_em, autor_id)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$13,$14)`,
      [...campos, eu.id],
    );
  }
  if (primeiraPublicacao && (!inicio || inicio > agora)) {
    await notificarTodos(
      {
        tipo: "aviso",
        titulo: d.categoria === "aviso" || d.categoria === "evento" ? d.titulo : `${ROTULO_CATEGORIA_AVISO[d.categoria]}: ${d.titulo}`,
        texto: inicio ? `${formatarDataHora(inicio)}. Toque para ver os detalhes.` : "Tem recado novo da casa pra você.",
        link: `/avisos/${id}`,
        chave: `aviso:${id}`,
      },
      { exceto: eu.id },
    );
  }
  const salvo = await obterAviso(eu, id);
  if (!salvo) throw new Error("aviso não gravado");
  return salvo;
}

export async function fixarAviso(ator: Ator | null, entrada: unknown): Promise<void> {
  exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id, fixado: z.boolean() }), entrada);
  const r = await q("update avisos set fixado = $2, atualizado_em = $3 where id = $1 returning id", [d.id, d.fixado, new Date()]);
  if (!r.length) throw erros.naoEncontrado("Este aviso não existe mais.");
}

/** Apaga o aviso. Se era um encontro que ainda ia acontecer, quem confirmou presença fica sabendo. */
export async function excluirAviso(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id }), entrada);
  await tx(async (e) => {
    const a = (await e.q<{ titulo: string; foto_id: string | null; evento_em: Date | null; vem_ai: boolean | null }>(`select a.titulo, a.foto_id, a.evento_em, ${FIM} > $2::timestamptz as vem_ai from avisos a where a.id = $1 for update`, [d.id, new Date()]))[0];
    if (!a) throw erros.naoEncontrado("Este aviso não existe mais.");
    const confirmados = await e.q<{ usuario_id: string }>("select usuario_id from aviso_interesses where aviso_id = $1 and usuario_id <> $2", [d.id, eu.id]);
    await e.q("delete from avisos where id = $1", [d.id]);
    if (a.foto_id) await e.q("delete from fotos where id = $1 and not exists (select 1 from avisos where foto_id = $1)", [a.foto_id]);
    await e.q("delete from notificacoes where chave = $1 or starts_with(chave, $2)", [`aviso:${d.id}`, `aviso-data:${d.id}:`]);
    if (!a.evento_em || !a.vem_ai) return;
    for (const c of confirmados) {
      await notificar(
        {
          usuarioId: c.usuario_id,
          tipo: "aviso",
          titulo: `Cancelado: ${a.titulo}`,
          texto: `O encontro de ${formatarDataHora(a.evento_em)} não vai mais acontecer. Obrigado por ter confirmado. Fique de olho nos próximos.`,
          link: "/avisos",
          chave: `aviso-cancelado:${d.id}`,
        },
        e,
      );
    }
  });
}

// ---------- Interesse / presença em eventos ----------

export async function confirmarInteresse(ator: Ator | null, entrada: unknown): Promise<Aviso> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ avisoId: v.id, acompanhantes: v.inteiro(0, 20, "Informe quantas pessoas vão com você (de 0 a 20).").optional().default(0) }), entrada);
  const a = await obterAviso(eu, d.avisoId);
  if (!a) throw erros.naoEncontrado("Este encontro não está mais no mural.");
  if (!a.permiteInteresse || !a.publicado) throw erros.invalido("Este aviso não pede confirmação. É só chegar.");
  if (a.encerrado) throw erros.invalido("Este encontro já aconteceu. Fique de olho no próximo.");
  await q(
    `insert into aviso_interesses (aviso_id, usuario_id, acompanhantes) values ($1,$2,$3)
     on conflict (aviso_id, usuario_id) do update set acompanhantes = excluded.acompanhantes`,
    [a.id, eu.id, d.acompanhantes],
  );
  return (await obterAviso(eu, a.id)) ?? a;
}

export async function cancelarInteresse(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ avisoId: v.id }), entrada);
  await q("delete from aviso_interesses where aviso_id = $1 and usuario_id = $2", [d.avisoId, eu.id]);
}

/** Encontros em que confirmei presença e que ainda vão acontecer. */
export async function meusEventos(ator: Ator | null, agora: Date = new Date()): Promise<Aviso[]> {
  const eu = exigirAtor(ator);
  return (await proximosEventos(eu, undefined, 50, agora)).filter((a) => a.euVou);
}

export interface Interessado {
  usuarioId: string;
  nome: string;
  telefone: string;
  acompanhantes: number;
  confirmadoEm: Date;
}
/** Quem confirmou presença em um evento. Só administradores (contém telefone). */
export async function listarInteressados(ator: Ator | null, avisoId: string): Promise<Interessado[]> {
  exigirPapelDe(ator, "admin");
  const linhas = await q<{ id: string; nome: string; telefone: string; acompanhantes: number; criado_em: Date }>(
    `select u.id, u.nome, u.telefone, i.acompanhantes, i.criado_em from aviso_interesses i join usuarios u on u.id = i.usuario_id
     where i.aviso_id = $1 order by u.nome`,
    [avisoId],
  );
  return linhas.map((l) => ({ usuarioId: l.id, nome: l.nome, telefone: l.telefone, acompanhantes: l.acompanhantes, confirmadoEm: new Date(l.criado_em) }));
}

/** Campos de data/hora de um aviso no formato do formulário de edição. */
export async function avisoParaFormulario(ator: Ator | null, id: string): Promise<EntradaAviso | null> {
  exigirPapelDe(ator, "admin");
  const a = await obterAviso(ator, id);
  if (!a) return null;
  const hhmm = (d: Date) => {
    const p = partesSP(d);
    return `${String(p.hora).padStart(2, "0")}:${String(p.minuto).padStart(2, "0")}`;
  };
  return {
    id: a.id,
    titulo: a.titulo,
    texto: a.texto,
    categoria: a.categoria,
    eventoData: a.eventoEm ? dataSP(a.eventoEm) : "",
    eventoHora: a.eventoEm ? hhmm(a.eventoEm) : "",
    eventoFimHora: a.eventoFimEm ? hhmm(a.eventoFimEm) : "",
    local: a.local,
    imagemChave: a.imagemChave,
    fotoId: a.fotoId,
    fixado: a.fixado,
    permiteInteresse: a.permiteInteresse,
    publicado: a.publicado,
  };
}

export async function icsDoAviso(ator: Ator | null, id: string, opcoes: { endereco?: string; url?: string } = {}): Promise<ArquivoIcs> {
  const a = await obterAviso(ator, id);
  if (!a || !a.eventoEm) throw erros.naoEncontrado("Este encontro não está mais no mural.");
  return gerarIcs({
    uid: `aviso-${a.id}`,
    nomeArquivo: `arca-evento-${dataSP(a.eventoEm)}.ics`,
    titulo: `${a.titulo} | Igreja Arca`,
    descricao: `${a.texto}${opcoes.url ? `\n\n${opcoes.url}` : ""}`,
    local: a.local || (opcoes.endereco ? `Igreja Arca, ${opcoes.endereco}` : ""),
    inicio: a.eventoEm,
    fim: a.eventoFimEm ?? new Date(a.eventoEm.getTime() + 2 * 3_600_000),
  });
}
