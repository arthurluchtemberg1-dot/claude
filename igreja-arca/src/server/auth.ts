import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { novoId, q, tx, um, type Executor } from "@/lib/db";
import { COMO_CONHECEU, temPapel, type Papel } from "@/lib/dominio";
import { erros, validar, v } from "./erros";
import { enviarEmailRedefinicao, emailConfigurado } from "./email";
import { devolver, esquecerTentativas, limiteDeRedefinicaoPorIp, limiteDeRepetidos, limiteDeSenhaAtual, limitesDeCadastro, limitesDeLogin, limitesDeRedefinicao, reservar } from "./limites";
import { notificar, notificarPapel } from "./notificacoes";

const scrypt = promisify(scryptCb) as (senha: string, sal: Buffer, tamanho: number) => Promise<Buffer>;

/** Quem está agindo. Montado SEMPRE no servidor a partir do cookie de sessão. */
export interface Ator {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  papel: Papel;
  fotoId: string | null;
  /** Faz parte do ministério de Intercessão (pode ver pedidos privados). */
  intercessor: boolean;
}

export interface ContextoRequisicao {
  ip: string;
  userAgent: string;
}

export const DURACAO_SESSAO_DIAS = 30;
const VALIDADE_REDEFINICAO_MIN = 60;

// ---------- Senhas ----------

export async function hashSenha(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const derivada = await scrypt(senha.normalize("NFKC"), sal, 64);
  return `scrypt$${sal.toString("base64")}$${derivada.toString("base64")}`;
}

export async function verificarSenha(senha: string, guardado: string): Promise<boolean> {
  const [algoritmo, salB64, hashB64] = guardado.split("$");
  if (algoritmo !== "scrypt" || !salB64 || !hashB64) return false;
  const esperado = Buffer.from(hashB64, "base64");
  const derivada = await scrypt(senha.normalize("NFKC"), Buffer.from(salB64, "base64"), esperado.length);
  return esperado.length === derivada.length && timingSafeEqual(esperado, derivada);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
function novoToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Confere a senha de quem já está logado (trocar senha, excluir conta). Também tem limite: um celular
 * esquecido aberto não pode virar um lugar para adivinhar senhas.
 */
export async function conferirSenhaAtual(eu: Ator, senha: string, campo: string, mensagem: string): Promise<void> {
  const vagas = await reservar([limiteDeSenhaAtual(eu.id)]);
  if (!vagas) throw erros.limite("Muitas tentativas com a senha errada. Espere alguns minutos ou peça uma senha nova.");
  const u = await um<{ senha_hash: string }>("select senha_hash from usuarios where id = $1", [eu.id]);
  if (!u || !(await verificarSenha(senha, u.senha_hash))) throw erros.invalido(mensagem, { [campo]: mensagem });
  await q("delete from tentativas_login where chave = $1", [limiteDeSenhaAtual(eu.id).chave]);
}

// ---------- Contas de demonstração ----------

/** Contas criadas pelo seed de demonstração. A senha delas é pública. */
export const SUFIXO_DEMO = "@igrejaarca.exemplo";

/**
 * Em produção com banco de verdade, conta de demonstração não entra, nem se alguém rodou o seed ali.
 * ARCA_PERMITIR_CONTAS_DEMO=1 libera, para uma vitrine separada.
 */
export function contaDemoBloqueada(email: string): boolean {
  return email.endsWith(SUFIXO_DEMO) && process.env.NODE_ENV === "production" && !!process.env.DATABASE_URL?.trim() && process.env.ARCA_PERMITIR_CONTAS_DEMO !== "1";
}

// ---------- Sessões ----------

async function abrirSessao(usuarioId: string, ctx: ContextoRequisicao): Promise<string> {
  const token = novoToken();
  await q("insert into sessoes (id, usuario_id, token_hash, user_agent, expira_em) values ($1,$2,$3,$4,$5)", [
    novoId(),
    usuarioId,
    hashToken(token),
    ctx.userAgent.slice(0, 300),
    new Date(Date.now() + DURACAO_SESSAO_DIAS * 86_400_000),
  ]);
  return token;
}

interface LinhaAtor {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  papel: Papel;
  foto_id: string | null;
  intercessor: boolean;
}
const SQL_ATOR = `
  select u.id, u.nome, u.email, u.telefone, u.papel, u.foto_id,
         exists (select 1 from ministerio_membros mm where mm.usuario_id = u.id and mm.ministerio_id = 'intercessao') as intercessor
  from usuarios u`;
function paraAtor(l: LinhaAtor): Ator {
  return { id: l.id, nome: l.nome, email: l.email, telefone: l.telefone, papel: l.papel, fotoId: l.foto_id, intercessor: l.intercessor };
}

export async function atorPorId(id: string): Promise<Ator | null> {
  const l = await um<LinhaAtor>(`${SQL_ATOR} where u.id = $1 and u.ativo`, [id]);
  return l ? paraAtor(l) : null;
}

/** Resolve o cookie de sessão em um ator (ou null se expirou/não existe). */
export async function atorDoToken(token: string | undefined | null): Promise<Ator | null> {
  if (!token) return null;
  const l = await um<LinhaAtor>(
    `${SQL_ATOR} join sessoes s on s.usuario_id = u.id where s.token_hash = $1 and s.expira_em > $2 and u.ativo`,
    [hashToken(token), new Date()],
  );
  return l && !contaDemoBloqueada(l.email) ? paraAtor(l) : null;
}

export async function encerrarSessao(token: string | undefined | null): Promise<void> {
  if (token) await q("delete from sessoes where token_hash = $1", [hashToken(token)]);
}

// ---------- Cadastro e login ----------

export const esquemaCadastro = z.object({
  nome: z
    .string({ error: "Como podemos te chamar?" })
    .trim()
    .min(3, "Escreva seu nome completo, por favor.")
    .max(120, "Esse nome é longo demais.")
    .refine((n) => n.split(/\s+/).length >= 2, "Escreva nome e sobrenome, por favor."),
  email: v.email,
  telefone: v.telefone,
  senha: v.senha,
  nascimento: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((d) => d === "" || (/^\d{4}-\d{2}-\d{2}$/.test(d) && d >= "1900-01-01" && new Date(d + "T12:00:00Z").getTime() < Date.now()), "Confira a data de nascimento."),
  comoConheceu: z.enum(["", ...COMO_CONHECEU], { error: "Escolha uma das opções da lista." }).optional().default(""),
  jaMembro: z.coerce.boolean().optional().default(false),
  jaBatizado: z.coerce.boolean().optional().default(false),
  ministeriosInteresse: z.array(z.string().max(60)).max(12).optional().default([]),
  consentimento: z.literal(true, { error: "Precisamos da sua autorização para guardar seus dados com cuidado." }),
});
export type EntradaCadastro = z.input<typeof esquemaCadastro>;

export async function cadastrar(entrada: unknown, ctx: ContextoRequisicao): Promise<{ ator: Ator; token: string }> {
  const d = validar(esquemaCadastro, entrada);
  if (contaDemoBloqueada(d.email)) throw erros.invalido("Use um e-mail seu, por favor.", { email: "Este endereço é só de demonstração." });
  const repetidos = limiteDeRepetidos(ctx);
  const vagas = await reservar(limitesDeCadastro(d.email, ctx));
  if (!vagas) throw erros.limite("Muitas tentativas em pouco tempo. Se você já tem conta, entre ou recupere a senha. Se não, espere alguns minutos e tente de novo.");
  const jaExiste = () =>
    erros.invalido("Já existe uma conta com este e-mail. Que tal entrar ou recuperar a senha?", {
      email: "Este e-mail já tem conta na Arca.",
    });
  if (await um("select 1 from usuarios where email = $1", [d.email])) throw jaExiste();
  await devolver(vagas, repetidos.chave);
  const id = novoId();
  const validos = await q<{ id: string }>("select id from ministerios where ativo");
  const interesses = d.ministeriosInteresse.filter((m) => validos.some((x) => x.id === m));
  const novo = await q(
    `insert into usuarios (id, nome, email, telefone, senha_hash, papel, nascimento, como_conheceu, ja_membro, ja_batizado, ministerios_interesse, consentimento_em)
     values ($1,$2,$3,$4,$5,'visitante',$6,$7,$8,$9,$10::jsonb,$11)
     on conflict (email) do nothing returning id`,
    [id, d.nome, d.email, d.telefone, await hashSenha(d.senha), d.nascimento || null, d.comoConheceu, d.jaMembro, d.jaBatizado, JSON.stringify(interesses), new Date()],
  );
  // Dois toques no botão, ou dois aparelhos ao mesmo tempo: o primeiro cria, o outro fica sabendo.
  if (!novo.length) throw jaExiste();
  if (d.jaBatizado) {
    await q("insert into trilha_passos (usuario_id, passo, origem) values ($1,'batismo','pessoa') on conflict do nothing", [id]);
  }
  const primeiro = d.nome.split(/\s+/)[0] ?? d.nome;
  await notificar({
    usuarioId: id,
    tipo: "conta",
    titulo: `Que bom te ver aqui, ${primeiro}`,
    texto: "Você faz parte desta casa. Dê uma olhada no seu próximo passo na família.",
    link: "/perfil",
    chave: "boas-vindas",
  });
  await notificarPapel("admin", {
    tipo: "conta",
    titulo: "Chegou gente nova na família",
    texto: `${d.nome} acabou de criar uma conta${d.jaMembro ? " e disse que já é membro" : ""}.`,
    link: "/admin/usuarios",
    sobreUsuarioId: id,
  });
  const ator = await atorPorId(id);
  if (!ator) throw new Error("cadastro sem usuário");
  return { ator, token: await abrirSessao(id, ctx) };
}

export const esquemaLogin = z.object({
  email: v.email,
  senha: z.string({ error: "Digite a sua senha." }).min(1, "Digite a sua senha.").max(200),
});

export async function entrar(entrada: unknown, ctx: ContextoRequisicao): Promise<{ ator: Ator; token: string }> {
  const d = validar(esquemaLogin, entrada);
  const naoConfere = () => erros.invalido("E-mail ou senha não conferem. Tente de novo com calma, ou recupere a sua senha.");
  const vagas = await reservar(limitesDeLogin(d.email, ctx));
  if (!vagas) throw erros.limite("Muitas tentativas em pouco tempo. Respire, espere alguns minutos ou peça uma senha nova.");
  const u = await um<{ id: string; senha_hash: string }>("select id, senha_hash from usuarios where email = $1 and ativo", [d.email]);
  // Sempre gasta o tempo do hash, exista o e-mail ou não.
  const confere = await verificarSenha(d.senha, u?.senha_hash ?? "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==");
  if (!u || !confere || contaDemoBloqueada(d.email)) throw naoConfere();
  const ator = await atorPorId(u.id);
  if (!ator) throw naoConfere();
  // Acertou: some o histórico deste e-mail neste lugar, e as vagas nos limites gerais voltam.
  await q("delete from tentativas_login where chave = $1", [`login:${d.email} ${ctx.ip}`]);
  await devolver(vagas);
  await q("delete from sessoes where expira_em < $1", [new Date()]);
  return { ator, token: await abrirSessao(u.id, ctx) };
}

// ---------- Recuperação de senha ----------

/**
 * Registra o pedido. Nunca revela se o e-mail existe: a resposta é sempre a mesma.
 * Com e-mail configurado, envia o link; sem ele (ou sem URL pública confiável), a liderança
 * vê o pedido no painel. `agendar` roda o restante depois da resposta, para que o tempo de
 * espera também não entregue se a conta existe.
 */
export async function pedirRedefinicao(entrada: unknown, ctx: ContextoRequisicao, baseUrl: string | null, agendar?: (tarefa: () => Promise<void>) => void): Promise<void> {
  const { email } = validar(z.object({ email: v.email }), entrada);
  if (!(await reservar([limiteDeRedefinicaoPorIp(ctx)]))) throw erros.limite();
  if (!(await reservar(limitesDeRedefinicao(email, ctx)))) return;
  const tarefa = () => processarRedefinicao(email, baseUrl);
  if (agendar) agendar(tarefa);
  else await tarefa();
}

/** Pedidos e links ainda abertos deixam de valer. */
export async function invalidarLinks(e: Executor, usuarioId: string): Promise<void> {
  await e.q("update redefinicoes_senha set status = 'expirado', token_hash = null where usuario_id = $1 and status in ('pendente','link_gerado')", [usuarioId]);
}

async function processarRedefinicao(email: string, baseUrl: string | null): Promise<void> {
  const u = await um<{ id: string; nome: string }>("select id, nome from usuarios where email = $1 and ativo", [email]);
  if (!u) return;
  // Um pedido novo substitui os anteriores ainda abertos.
  await invalidarLinks({ q }, u.id);
  const id = novoId();
  if (emailConfigurado() && baseUrl) {
    const token = novoToken();
    await q("insert into redefinicoes_senha (id, usuario_id, token_hash, status, canal, expira_em) values ($1,$2,$3,'link_gerado','email',$4)", [
      id,
      u.id,
      hashToken(token),
      new Date(Date.now() + VALIDADE_REDEFINICAO_MIN * 60_000),
    ]);
    const enviado = await enviarEmailRedefinicao(email, u.nome, `${baseUrl}/redefinir-senha?token=${token}`);
    if (enviado) return;
    await q("update redefinicoes_senha set status = 'pendente', canal = 'painel', token_hash = null, expira_em = null where id = $1", [id]);
  } else {
    await q("insert into redefinicoes_senha (id, usuario_id, status, canal) values ($1,$2,'pendente','painel')", [id, u.id]);
  }
  await notificarPapel("admin", {
    tipo: "conta",
    titulo: "Alguém precisa de ajuda com a senha",
    texto: `${u.nome} pediu para redefinir a senha. Gere o link no painel e envie pelo WhatsApp.`,
    link: "/admin/usuarios?aba=senhas",
    sobreUsuarioId: u.id,
  });
}

export interface PedidoRedefinicao {
  id: string;
  usuarioId: string;
  nome: string;
  email: string;
  telefone: string;
  status: "pendente" | "link_gerado" | "usado" | "expirado";
  canal: "painel" | "email";
  criadoEm: Date;
  expiraEm: Date | null;
}

export async function listarPedidosRedefinicao(ator: Ator | null): Promise<PedidoRedefinicao[]> {
  exigirPapelDe(ator, "admin");
  const linhas = await q<{ id: string; usuario_id: string; nome: string; email: string; telefone: string; status: PedidoRedefinicao["status"]; canal: PedidoRedefinicao["canal"]; criado_em: Date; expira_em: Date | null }>(
    `select r.id, r.usuario_id, u.nome, u.email, u.telefone, r.status, r.canal, r.criado_em, r.expira_em
     from redefinicoes_senha r join usuarios u on u.id = r.usuario_id
     where r.criado_em > $1 order by r.criado_em desc limit 100`,
    [new Date(Date.now() - 14 * 86_400_000)],
  );
  const agora = Date.now();
  return linhas.map((l) => ({
    id: l.id,
    usuarioId: l.usuario_id,
    nome: l.nome,
    email: l.email,
    telefone: l.telefone,
    status: l.status === "link_gerado" && l.expira_em && new Date(l.expira_em).getTime() < agora ? "expirado" : l.status,
    canal: l.canal,
    criadoEm: new Date(l.criado_em),
    expiraEm: l.expira_em ? new Date(l.expira_em) : null,
  }));
}

/** Admin gera o link (mostrado uma única vez) para enviar à pessoa pelo WhatsApp. */
export async function gerarLinkRedefinicao(ator: Ator | null, pedidoId: string): Promise<{ caminho: string; expiraEm: Date; nome: string; telefone: string }> {
  exigirPapelDe(ator, "admin");
  const p = await um<{ id: string; status: string; nome: string; telefone: string }>(
    "select r.id, r.status, u.nome, u.telefone from redefinicoes_senha r join usuarios u on u.id = r.usuario_id where r.id = $1",
    [pedidoId],
  );
  if (!p) throw erros.naoEncontrado("Este pedido de senha não existe mais.");
  if (p.status === "usado") throw erros.conflito("Esta pessoa já redefiniu a senha com este pedido.");
  const token = novoToken();
  const expiraEm = new Date(Date.now() + VALIDADE_REDEFINICAO_MIN * 60_000);
  await q("update redefinicoes_senha set token_hash = $2, status = 'link_gerado', expira_em = $3 where id = $1", [pedidoId, hashToken(token), expiraEm]);
  return { caminho: `/redefinir-senha?token=${token}`, expiraEm, nome: p.nome, telefone: p.telefone };
}

/** Admin abre um pedido de redefinição para alguém que pediu ajuda pessoalmente. */
export async function abrirRedefinicaoPara(ator: Ator | null, usuarioId: string): Promise<{ caminho: string; expiraEm: Date; nome: string; telefone: string }> {
  exigirPapelDe(ator, "admin");
  const u = await um("select 1 from usuarios where id = $1", [usuarioId]);
  if (!u) throw erros.naoEncontrado("Não encontramos esta pessoa.");
  await invalidarLinks({ q }, usuarioId);
  const id = novoId();
  await q("insert into redefinicoes_senha (id, usuario_id, status, canal) values ($1,$2,'pendente','painel')", [id, usuarioId]);
  return gerarLinkRedefinicao(ator, id);
}

export async function tokenRedefinicaoValido(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const r = await um("select 1 from redefinicoes_senha where token_hash = $1 and status = 'link_gerado' and expira_em > $2", [hashToken(token), new Date()]);
  return !!r;
}

export async function redefinirSenha(entrada: unknown): Promise<void> {
  const d = validar(z.object({ token: z.string().min(10, "Este link não é válido.").max(200), senha: v.senha }), entrada);
  const novoHash = await hashSenha(d.senha);
  await tx(async (e) => {
    // Uso único: só um pedido concorrente consegue marcar como usado.
    const usados = await e.q<{ usuario_id: string }>(
      "update redefinicoes_senha set status = 'usado', usado_em = $2, token_hash = null where token_hash = $1 and status = 'link_gerado' and expira_em > $2 returning usuario_id",
      [hashToken(d.token), new Date()],
    );
    const usuarioId = usados[0]?.usuario_id;
    if (!usuarioId) throw erros.invalido("Este link já foi usado ou passou da validade. Peça um novo, é rapidinho.");
    const u = await e.q<{ email: string }>("update usuarios set senha_hash = $2, atualizado_em = $3 where id = $1 returning email", [usuarioId, novoHash, new Date()]);
    await invalidarLinks(e, usuarioId);
    // Quem provou ser dono da conta entra na hora, mesmo que alguém tenha estourado o limite dela.
    if (u[0]) await esquecerTentativas(e, u[0].email, usuarioId);
    // Trocar a senha encerra todas as sessões abertas.
    await e.q("delete from sessoes where usuario_id = $1", [usuarioId]);
  });
}

export async function alterarSenha(ator: Ator | null, entrada: unknown, tokenAtual?: string | null): Promise<void> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ senhaAtual: z.string().min(1, "Digite a sua senha atual."), novaSenha: v.senha }), entrada);
  await conferirSenhaAtual(eu, d.senhaAtual, "senhaAtual", "A senha atual não confere.");
  const novoHash = await hashSenha(d.novaSenha);
  await tx(async (e) => {
    await e.q("update usuarios set senha_hash = $2, atualizado_em = $3 where id = $1", [eu.id, novoHash, new Date()]);
    await invalidarLinks(e, eu.id);
    await e.q("delete from sessoes where usuario_id = $1 and token_hash <> $2", [eu.id, tokenAtual ? hashToken(tokenAtual) : ""]);
  });
}

// ---------- Autorização ----------

export function exigirAtor(ator: Ator | null): Ator {
  if (!ator) throw erros.naoAutenticado();
  return ator;
}
export function exigirPapelDe(ator: Ator | null, minimo: Papel): Ator {
  const eu = exigirAtor(ator);
  if (!temPapel(eu.papel, minimo)) throw erros.semPermissao();
  return eu;
}
/** Liderança, ou equipe de intercessão a partir de membro: quem pode ver pedidos privados. */
export function podeVerPrivados(ator: Ator | null): boolean {
  return !!ator && (temPapel(ator.papel, "lider") || (ator.intercessor && temPapel(ator.papel, "membro")));
}
