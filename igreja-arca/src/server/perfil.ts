import "server-only";
import { z } from "zod";
import { urlFoto } from "@/lib/caminho";
import { q, tx, um, type Executor } from "@/lib/db";
import { COMO_CONHECEU, nivel, type Papel, type PassoTrilha } from "@/lib/dominio";
import { esquemaCadastro, exigirAtor, verificarSenha, type Ator } from "./auth";
import { meusEventos, type Aviso } from "./avisos";
import { minhasPresencas, type Presenca } from "./cultos";
import { erros, validar, v } from "./erros";
import { exigirFotoMinha } from "./fotos";
import { minhasTarefas, type Tarefa } from "./organizacao";
import { meusPedidos, type PedidoOracao } from "./oracao";
import { minhasSolicitacoes, minhaTrilha, type PassoDaTrilha, type Solicitacao } from "./pastoral";
import { minhasCandidaturas, minhasEscalas, type Candidatura, type ItemEscala } from "./servir";
import { meusTestemunhos, type MeuTestemunho } from "./testemunhos";

export interface MeusDados {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  papel: Papel;
  nascimento: string; // '' ou 'AAAA-MM-DD'
  comoConheceu: string;
  jaMembro: boolean;
  jaBatizado: boolean;
  ministeriosInteresse: string[];
  fotoUrl: string | null;
  consentimentoEm: Date | null;
  naFamiliaDesde: Date;
}

export async function meusDados(ator: Ator | null): Promise<MeusDados> {
  const eu = exigirAtor(ator);
  const l = await um<{ id: string; nome: string; email: string; telefone: string; papel: Papel; nascimento: string | null; como_conheceu: string; ja_membro: boolean; ja_batizado: boolean; ministerios_interesse: string[]; foto_id: string | null; consentimento_em: Date | null; criado_em: Date }>(
    "select * from usuarios where id = $1",
    [eu.id],
  );
  if (!l) throw erros.naoAutenticado();
  return {
    id: l.id,
    nome: l.nome,
    email: l.email,
    telefone: l.telefone,
    papel: l.papel,
    nascimento: l.nascimento ?? "",
    comoConheceu: l.como_conheceu,
    jaMembro: l.ja_membro,
    jaBatizado: l.ja_batizado,
    ministeriosInteresse: l.ministerios_interesse ?? [],
    fotoUrl: urlFoto(l.foto_id),
    consentimentoEm: l.consentimento_em ? new Date(l.consentimento_em) : null,
    naFamiliaDesde: new Date(l.criado_em),
  };
}

export interface EtapaJornada {
  etapa: "visitante" | "membro" | "voluntario";
  titulo: string;
  alcancada: boolean;
  atual: boolean;
}
export function jornada(papel: Papel): EtapaJornada[] {
  const n = nivel(papel);
  const etapas = [
    ["visitante", "Visitante"],
    ["membro", "Membro"],
    ["voluntario", "Voluntário"],
  ] as const;
  return etapas.map(([etapa, titulo], i) => ({ etapa, titulo, alcancada: n >= i, atual: Math.min(n, 2) === i }));
}

export interface ProximoPasso {
  tipo: PassoTrilha | "convidar";
  titulo: string;
  texto: string;
  link: string;
  chamada: string;
  /** Já existe um pedido, uma presença ou uma escala em andamento para este passo. */
  emAndamento: boolean;
}
const EM_ANDAMENTO: Record<PassoTrilha, string> = {
  primeiro_culto: "Sua presença já está confirmada. A gente se vê no culto.",
  conversa_pastoral: "Seu pedido já está com a liderança. Logo alguém fala com você.",
  batismo: "Seu pedido de batismo já está com a liderança. Que alegria!",
  ministerio: "Sua inscrição já está com a liderança. Logo alguém te procura.",
  servir: "Você já está na escala. Obrigado por cuidar da casa.",
};
/** O próximo passo na família, a partir da trilha. */
export function calcularProximoPasso(trilha: PassoDaTrilha[]): ProximoPasso {
  const p = trilha.find((x) => !x.concluido && !x.emAndamento) ?? trilha.find((x) => !x.concluido);
  if (!p) {
    return { tipo: "convidar", titulo: "Trazer alguém para casa", texto: "Você já conhece o caminho. Quem você conhece que precisa de um lugar para pertencer?", link: "/cultos", chamada: "Convidar para um culto", emAndamento: false };
  }
  return { tipo: p.passo, titulo: p.titulo, texto: p.emAndamento ? EM_ANDAMENTO[p.passo] : p.texto, link: p.link, chamada: p.chamada, emAndamento: p.emAndamento };
}
export async function meuProximoPasso(ator: Ator | null): Promise<ProximoPasso> {
  return calcularProximoPasso(await minhaTrilha(ator));
}

export interface MeuPerfil {
  dados: MeusDados;
  jornada: EtapaJornada[];
  proximoPasso: ProximoPasso;
  trilha: PassoDaTrilha[];
  presencas: { proximas: Presenca[]; anteriores: Presenca[] };
  eventos: Aviso[];
  pedidos: PedidoOracao[];
  testemunhos: MeuTestemunho[];
  candidaturas: Candidatura[];
  escalas: ItemEscala[];
  solicitacoes: Solicitacao[];
  tarefas: Tarefa[];
}
/** Tudo da página de perfil em uma chamada. */
export async function meuPerfil(ator: Ator | null): Promise<MeuPerfil> {
  const eu = exigirAtor(ator);
  const [dados, trilha, presencas, eventos, pedidos, testemunhos, candidaturas, escalas, solicitacoes, tarefas] = await Promise.all([
    meusDados(eu),
    minhaTrilha(eu),
    minhasPresencas(eu),
    meusEventos(eu),
    meusPedidos(eu),
    meusTestemunhos(eu),
    minhasCandidaturas(eu),
    minhasEscalas(eu),
    minhasSolicitacoes(eu),
    minhasTarefas(eu),
  ]);
  return { dados, jornada: jornada(dados.papel), proximoPasso: calcularProximoPasso(trilha), trilha, presencas, eventos, pedidos, testemunhos, candidaturas, escalas, solicitacoes, tarefas };
}

const esquemaPerfil = esquemaCadastro
  .pick({ nome: true, telefone: true, nascimento: true, jaBatizado: true, ministeriosInteresse: true })
  .extend({
    comoConheceu: z.enum(COMO_CONHECEU).or(z.literal("")).optional().default(""),
    /** undefined mantém a foto; null remove; id troca (enviada antes em /api/fotos com uso=avatar). */
    fotoId: v.id.nullable().optional(),
  });
export type EntradaPerfil = z.input<typeof esquemaPerfil>;

export async function atualizarPerfil(ator: Ator | null, entrada: unknown): Promise<MeusDados> {
  const eu = exigirAtor(ator);
  const d = validar(esquemaPerfil, entrada);
  if (d.fotoId && d.fotoId !== eu.fotoId) await exigirFotoMinha(eu, d.fotoId, "avatar");
  await tx(async (e) => {
    await e.q(
      `update usuarios set nome=$2, telefone=$3, nascimento=$4, como_conheceu=$5, ja_batizado=$6, ministerios_interesse=$7::jsonb, foto_id=$8, atualizado_em=$9 where id=$1`,
      [eu.id, d.nome, d.telefone, d.nascimento || null, d.comoConheceu, d.jaBatizado, JSON.stringify(d.ministeriosInteresse), d.fotoId === undefined ? eu.fotoId : d.fotoId, new Date()],
    );
    // O nome novo vale também para o que a pessoa já assinou (nunca para o anônimo).
    if (d.nome !== eu.nome) {
      await e.q("update testemunhos set nome_exibicao = $2 where autor_id = $1 and not anonimo", [eu.id, d.nome]);
      await e.q("update pedidos_oracao set nome_exibicao = $2 where autor_id = $1 and not anonimo", [eu.id, d.nome]);
    }
    if (d.fotoId !== undefined && eu.fotoId && d.fotoId !== eu.fotoId) await e.q("delete from fotos where id = $1 and dono_id = $2", [eu.fotoId, eu.id]);
  });
  return meusDados(eu);
}

/** Garante que sempre reste um administrador ativo. Trava as linhas contra corridas. */
export async function garantirOutroAdmin(e: Executor, usuarioId: string): Promise<void> {
  const admins = await e.q<{ id: string }>("select id from usuarios where papel = 'admin' and ativo order by id for update");
  if (admins.some((a) => a.id === usuarioId) && admins.length === 1) {
    throw erros.conflito("Esta é a única conta de administrador da casa. Promova outra pessoa antes.");
  }
}

/** Apaga a pessoa e tudo o que é dela: sessões, presenças, pedidos, testemunhos, fotos... */
export async function apagarUsuario(e: Executor, usuarioId: string): Promise<void> {
  const u = (await e.q<{ email: string }>("select email from usuarios where id = $1", [usuarioId]))[0];
  if (!u) return;
  await e.q("delete from tentativas_login where chave in ($1, $2)", [`login:${u.email}`, `redefinir:${u.email}`]);
  await e.q("update tarefas set responsavel_nome = '' where responsavel_id = $1", [usuarioId]);
  await e.q("delete from testemunhos where autor_id = $1", [usuarioId]);
  await e.q("delete from fotos where dono_id = $1 and uso <> 'aviso'", [usuarioId]);
  await e.q("delete from usuarios where id = $1", [usuarioId]);
}

export async function excluirMinhaConta(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ senha: z.string().min(1, "Digite a sua senha para confirmar."), confirmacao: z.literal("EXCLUIR", { error: "Escreva EXCLUIR para confirmar." }) }), entrada);
  const u = await um<{ senha_hash: string }>("select senha_hash from usuarios where id = $1", [eu.id]);
  if (!u || !(await verificarSenha(d.senha, u.senha_hash))) throw erros.invalido("A senha não confere.", { senha: "A senha não confere." });
  await tx(async (e) => {
    await garantirOutroAdmin(e, eu.id);
    await apagarUsuario(e, eu.id);
  });
}

/** LGPD: cópia dos meus dados, para baixar em JSON. */
export async function exportarMeusDados(ator: Ator | null): Promise<Record<string, unknown>> {
  const p = await meuPerfil(ator);
  const comentarios = await q("select texto, status, criado_em from comentarios_oracao where autor_id = $1 order by criado_em", [p.dados.id]);
  return { geradoEm: new Date().toISOString(), ...p, comentarios };
}
