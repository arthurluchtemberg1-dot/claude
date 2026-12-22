import "server-only";
import { z } from "zod";
import { ehDuplicado, novoId, q, tx, um } from "@/lib/db";
import {
  INFO_PASSO_TRILHA,
  PASSOS_TRILHA,
  ROTULO_TIPO_SOLICITACAO,
  STATUS_SOLICITACAO,
  TIPOS_SOLICITACAO,
  type PassoTrilha,
  type StatusSolicitacao,
  type TipoSolicitacao,
} from "@/lib/dominio";
import { exigirAtor, exigirPapelDe, type Ator } from "./auth";
import { erros, validar, v } from "./erros";
import { notificar, notificarPapel } from "./notificacoes";

export type DadosSolicitacao = Record<string, string | boolean>;

/** O que a própria pessoa vê (a anotação da liderança nunca sai daqui). */
export interface Solicitacao {
  id: string;
  tipo: TipoSolicitacao;
  mensagem: string;
  telefone: string;
  melhorHorario: string;
  dados: DadosSolicitacao;
  status: StatusSolicitacao;
  criadoEm: Date;
  atualizadoEm: Date;
}
export interface SolicitacaoAdmin extends Solicitacao {
  usuarioId: string;
  nome: string;
  email: string;
  anotacao: string;
}
interface Linha {
  id: string;
  usuario_id: string;
  nome: string;
  email: string;
  tipo: TipoSolicitacao;
  mensagem: string;
  telefone: string;
  melhor_horario: string;
  dados: DadosSolicitacao;
  status: StatusSolicitacao;
  anotacao: string;
  criado_em: Date;
  atualizado_em: Date;
}
const SQL = "select s.*, u.nome, u.email from solicitacoes_pastorais s join usuarios u on u.id = s.usuario_id";
function paraSolicitacao(l: Linha): Solicitacao {
  return {
    id: l.id,
    tipo: l.tipo,
    mensagem: l.mensagem,
    telefone: l.telefone,
    melhorHorario: l.melhor_horario,
    dados: l.dados ?? {},
    status: l.status,
    criadoEm: new Date(l.criado_em),
    atualizadoEm: new Date(l.atualizado_em),
  };
}

const esquema = z.object({
  tipo: z.enum(TIPOS_SOLICITACAO, { error: "Escolha o que você gostaria de fazer." }),
  mensagem: v.opcional(2000),
  telefone: v.telefone,
  melhorHorario: v.opcional(160),
  /** Respostas extras do formulário: rótulo legível → resposta. Ex.: { "Já participou de um culto?": true } */
  dados: z
    .record(z.string().min(1).max(80), z.union([z.string().trim().max(300, "Resposta longa demais."), z.boolean()]))
    .refine((d) => Object.keys(d).length <= 10, "Respostas demais.")
    .optional()
    .default({}),
});
export type EntradaSolicitacao = z.input<typeof esquema>;

export async function enviarSolicitacao(ator: Ator | null, entrada: unknown): Promise<{ id: string }> {
  const eu = exigirAtor(ator);
  const d = validar(esquema, entrada);
  if (d.tipo === "conversa" && d.mensagem.length < 5) {
    throw erros.invalido("Conte em poucas palavras sobre o que você gostaria de conversar.", { mensagem: "Pode ser só uma frase." });
  }
  const aberta = await um("select 1 from solicitacoes_pastorais where usuario_id = $1 and tipo = $2 and status <> 'concluido'", [eu.id, d.tipo]);
  const jaRecebido = () => erros.conflito("Já recebemos o seu pedido e ele está com a liderança. Logo alguém fala com você.");
  if (aberta) throw jaRecebido();
  const id = novoId();
  // Dois toques no botão ao mesmo tempo: o índice de pedido aberto deixa passar só um.
  const novo = await q(
    `insert into solicitacoes_pastorais (id, usuario_id, tipo, mensagem, telefone, melhor_horario, dados) values ($1,$2,$3,$4,$5,$6,$7::jsonb)
     on conflict (usuario_id, tipo) where status <> 'concluido' and not repetida do nothing returning id`,
    [id, eu.id, d.tipo, d.mensagem, d.telefone, d.melhorHorario, JSON.stringify(d.dados)],
  );
  if (!novo.length) throw jaRecebido();
  await notificarPapel("admin", { tipo: "pastoral", titulo: ROTULO_TIPO_SOLICITACAO[d.tipo], texto: `${eu.nome} enviou este pedido. Que tal chamar para uma conversa?`, link: `/admin/solicitacoes?tipo=${d.tipo}`, sobreUsuarioId: eu.id }, { exceto: eu.id });
  await notificar({ usuarioId: eu.id, tipo: "pastoral", titulo: `Recebemos o seu pedido: ${ROTULO_TIPO_SOLICITACAO[d.tipo]}`, texto: "A liderança vai falar com você pelo telefone que você deixou. Estamos felizes por este passo.", link: "/perfil", chave: `solicitacao:${id}` });
  return { id };
}

export async function minhasSolicitacoes(ator: Ator | null): Promise<Solicitacao[]> {
  const eu = exigirAtor(ator);
  return (await q<Linha>(`${SQL} where s.usuario_id = $1 order by s.criado_em desc`, [eu.id])).map(paraSolicitacao);
}

export async function listarSolicitacoes(ator: Ator | null, f: { tipo?: TipoSolicitacao | null; status?: StatusSolicitacao | null; /** Exportação: sem o corte de 500 da tela. */ todas?: boolean } = {}): Promise<SolicitacaoAdmin[]> {
  exigirPapelDe(ator, "admin");
  const linhas = await q<Linha>(
    `${SQL} where ($1 = '' or s.tipo = $1) and ($2 = '' or s.status = $2)
     order by case s.status when 'novo' then 0 when 'em_conversa' then 1 else 2 end, s.criado_em desc ${f.todas ? "" : "limit 500"}`,
    [f.tipo ?? "", f.status ?? ""],
  );
  return linhas.map((l) => ({ ...paraSolicitacao(l), usuarioId: l.usuario_id, nome: l.nome, email: l.email, anotacao: l.anotacao }));
}

/**
 * Acompanhamento pela liderança. Ao concluir: batismo marca a pessoa como batizada,
 * membresia a torna membro e a conversa cumpre o passo da trilha.
 */
export async function atualizarSolicitacao(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirPapelDe(ator, "admin");
  const d = validar(z.object({ id: v.id, status: z.enum(STATUS_SOLICITACAO).optional(), anotacao: z.string().trim().max(2000, "A anotação aceita até 2000 caracteres.").optional() }), entrada);
  await tx(async (e) => {
    const s = (await e.q<{ usuario_id: string; tipo: TipoSolicitacao; status: StatusSolicitacao }>("select usuario_id, tipo, status from solicitacoes_pastorais where id = $1 for update", [d.id]))[0];
    if (!s) throw erros.naoEncontrado("Esta solicitação não existe mais.");
    const status = d.status ?? s.status;
    await e.q("update solicitacoes_pastorais set status = $2, anotacao = coalesce($3, anotacao), atualizado_por = $4, atualizado_em = $5 where id = $1", [d.id, status, d.anotacao ?? null, eu.id, new Date()]);
    if (status === s.status) return;
    if (status === "em_conversa") {
      await notificar({ usuarioId: s.usuario_id, tipo: "pastoral", titulo: "A liderança já está com o seu pedido", texto: `“${ROTULO_TIPO_SOLICITACAO[s.tipo]}”: alguém vai falar com você em breve.`, link: "/perfil", chave: `solicitacao-conversa:${d.id}` }, e);
    }
    if (status !== "concluido") return;
    const passo: PassoTrilha | null = s.tipo === "batismo" ? "batismo" : s.tipo === "conversa" || s.tipo === "decisao" ? "conversa_pastoral" : null;
    if (passo) await e.q("insert into trilha_passos (usuario_id, passo, origem) values ($1,$2,'lideranca') on conflict (usuario_id, passo) do update set origem = 'lideranca'", [s.usuario_id, passo]);
    if (s.tipo === "batismo") await e.q("update usuarios set ja_batizado = true, atualizado_em = now() where id = $1", [s.usuario_id]);
    if (s.tipo === "membresia") await e.q("update usuarios set ja_membro = true, papel = case when papel = 'visitante' then 'membro' else papel end, atualizado_em = now() where id = $1", [s.usuario_id]);
    const textos: Record<TipoSolicitacao, [string, string]> = {
      batismo: ["Você declarou: pertenço a Jesus", "O seu batismo está registrado na sua jornada. A casa celebra com você."],
      membresia: ["Agora é oficial: você é da família", "Você é membro da Igreja Arca. Esta casa é sua."],
      decisao: ["Um novo começo", "Que alegria caminhar com você. Veja no perfil qual é o próximo passo."],
      conversa: ["Obrigado pela conversa", "A porta continua aberta sempre que você precisar."],
    };
    await notificar({ usuarioId: s.usuario_id, tipo: "pastoral", titulo: textos[s.tipo][0], texto: textos[s.tipo][1], link: "/perfil", chave: `solicitacao-fim:${d.id}` }, e);
  }).catch((x: unknown) => {
    // Reabrir um pedido concluído quando a pessoa já mandou outro igual.
    throw ehDuplicado(x) ? erros.conflito("Esta pessoa já tem outro pedido deste tipo em aberto. Cuide por ele.") : x;
  });
}

// ---------- Trilha do novo convertido ----------

export interface PassoDaTrilha {
  passo: PassoTrilha;
  titulo: string;
  /** Já traz a etapa real quando o passo está em andamento, e para onde ir para acompanhar. */
  texto: string;
  link: string;
  chamada: string;
  concluido: boolean;
  /** Existe um pedido aberto deste passo com a liderança. */
  emAndamento: boolean;
  /** Marcado pela própria pessoa: só neste caso ela pode desmarcar. */
  podeDesmarcar: boolean;
}

const ANDAMENTO: Record<Exclude<PassoTrilha, "ministerio">, { texto: string; link: string; chamada: string }> = {
  primeiro_culto: { texto: "A sua presença está confirmada. A gente se vê no culto.", link: "/perfil#agenda", chamada: "Ver a minha agenda" },
  conversa_pastoral: { texto: "O seu pedido está com a liderança. Logo alguém fala com você.", link: "/batismo#conversa", chamada: "Acompanhar o meu pedido" },
  batismo: { texto: "O seu pedido de batismo está com a liderança. Que alegria!", link: "/batismo#batizar", chamada: "Acompanhar o meu pedido" },
  servir: { texto: "Você já está na escala. Obrigado por cuidar da casa.", link: "/servir#escala", chamada: "Ver a minha escala" },
};
type Inscricao = { ministerio: string; status: "recebida" | "em_conversa" };
/** O que a tela diz de um passo ainda não concluído. Só fala em escala para quem já está em um ministério. */
function dizerPasso(passo: PassoTrilha, aberto: boolean, naEquipe: boolean, inscricao: Inscricao | null): Partial<Pick<PassoDaTrilha, "texto" | "link" | "chamada">> {
  const acompanhar = { link: "/servir#minhas-inscricoes", chamada: "Acompanhar a inscrição" };
  if (passo === "ministerio") {
    if (!inscricao) return {};
    const { ministerio, status } = inscricao;
    return { ...acompanhar, texto: status === "recebida" ? `A sua inscrição em ${ministerio} foi recebida. Agora alguém da liderança vai te procurar para conversar.` : `A sua inscrição em ${ministerio} está em conversa com a liderança. Falta só a aprovação.` };
  }
  if (aberto) return ANDAMENTO[passo];
  if (passo !== "servir" || naEquipe) return {};
  if (inscricao) return { ...acompanhar, texto: "Este passo se abre quando a sua inscrição for aprovada e você entrar na equipe." };
  return { link: "/servir#ministerios", chamada: "Escolher um ministério", texto: "Primeiro você encontra um ministério. Depois, a liderança te coloca na escala de um culto." };
}

/** Junta o que a pessoa marcou com o que o app já sabe (cultos, batismo, equipe, escalas). */
export async function minhaTrilha(ator: Ator | null, agora: Date = new Date()): Promise<PassoDaTrilha[]> {
  const eu = exigirAtor(ator);
  const marcados = await q<{ passo: PassoTrilha; origem: string }>("select passo, origem from trilha_passos where usuario_id = $1", [eu.id]);
  const s = await um<Record<PassoTrilha | "conversa_aberta" | "batismo_aberto" | "presenca_futura" | "escala_futura", boolean>>(
    `select
       exists (select 1 from presencas where usuario_id = $1 and status = 'confirmada' and inicio_em < $2) as primeiro_culto,
       exists (select 1 from solicitacoes_pastorais where usuario_id = $1 and tipo in ('conversa','decisao') and status = 'concluido') as conversa_pastoral,
       exists (select 1 from usuarios where id = $1 and ja_batizado) as batismo,
       exists (select 1 from ministerio_membros where usuario_id = $1) as ministerio,
       exists (select 1 from escalas where usuario_id = $1 and status = 'confirmada' and inicio_em < $2) as servir,
       exists (select 1 from solicitacoes_pastorais where usuario_id = $1 and tipo in ('conversa','decisao') and status <> 'concluido') as conversa_aberta,
       exists (select 1 from solicitacoes_pastorais where usuario_id = $1 and tipo = 'batismo' and status <> 'concluido') as batismo_aberto,
       exists (select 1 from presencas where usuario_id = $1 and status = 'confirmada' and inicio_em >= $2) as presenca_futura,
       exists (select 1 from escalas where usuario_id = $1 and status <> 'recusada' and inicio_em >= $2) as escala_futura`,
    [eu.id, agora],
  );
  const inscricao = await um<Inscricao>(
    "select m.nome as ministerio, c.status from candidaturas c join ministerios m on m.id = c.ministerio_id where c.usuario_id = $1 and c.status in ('recebida','em_conversa') order by (c.status = 'em_conversa') desc, c.criado_em desc limit 1",
    [eu.id],
  );
  const aberto: Record<PassoTrilha, boolean> = {
    primeiro_culto: !!s?.presenca_futura,
    conversa_pastoral: !!s?.conversa_aberta,
    batismo: !!s?.batismo_aberto,
    ministerio: !!inscricao,
    servir: !!s?.escala_futura,
  };
  return PASSOS_TRILHA.map((passo) => {
    const automatico = !!s?.[passo];
    const marcado = marcados.find((m) => m.passo === passo);
    const concluido = automatico || !!marcado;
    const emAndamento = !concluido && aberto[passo];
    return { passo, ...INFO_PASSO_TRILHA[passo], ...(concluido ? {} : dizerPasso(passo, emAndamento, !!s?.ministerio, inscricao)), concluido, emAndamento, podeDesmarcar: !automatico && marcado?.origem === "pessoa" };
  });
}

export async function marcarPasso(ator: Ator | null, entrada: unknown): Promise<PassoDaTrilha[]> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ passo: z.enum(PASSOS_TRILHA), concluido: z.boolean() }), entrada);
  if (d.concluido) await q("insert into trilha_passos (usuario_id, passo, origem) values ($1,$2,'pessoa') on conflict do nothing", [eu.id, d.passo]);
  else await q("delete from trilha_passos where usuario_id = $1 and passo = $2 and origem = 'pessoa'", [eu.id, d.passo]);
  return minhaTrilha(eu);
}
