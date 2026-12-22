import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { q, um, type Banco } from "@/lib/db";
import { COMO_CONHECEU } from "@/lib/dominio";
import { alterarAtivo, alterarPapel, excluirUsuario, listarUsuarios, numerosDaCasa } from "@/server/admin";
import { abrirRedefinicaoPara, alterarSenha, atorDoToken, cadastrar, encerrarSessao, entrar, gerarLinkRedefinicao, listarPedidosRedefinicao, pedirRedefinicao, redefinirSenha, tokenRedefinicaoValido } from "@/server/auth";
import { criarPedido } from "@/server/oracao";
import { atualizarPerfil, excluirMinhaConta, meuPerfil } from "@/server/perfil";
import { enviarTestemunho } from "@/server/testemunhos";
import { bancoDeTeste, ctx, falha, pessoa, recarregar } from "./apoio";

let banco: Banco;
beforeAll(async () => {
  banco = await bancoDeTeste();
});
afterAll(() => banco.fechar());

const ficha = (email: string) => ({ nome: "Ana Clara Lima", email, telefone: "(11) 91234-5678", senha: "Segredo123", comoConheceu: COMO_CONHECEU[0], ministeriosInteresse: ["kids", "inexistente"], consentimento: true as const });

describe("cadastro e login", () => {
  it("cria conta como visitante, com sessão e sem senha em texto puro", async () => {
    const { ator, token } = await cadastrar({ ...ficha("Ana@Exemplo.com "), papel: "admin" }, ctx);
    expect(ator).toMatchObject({ email: "ana@exemplo.com", papel: "visitante" });
    expect((await atorDoToken(token))?.id).toBe(ator.id);
    const u = await um<{ senha_hash: string; ministerios_interesse: string[]; consentimento_em: Date }>("select * from usuarios where id = $1", [ator.id]);
    expect(u?.senha_hash).toMatch(/^scrypt\$/);
    expect(u?.senha_hash).not.toContain("Segredo123");
    expect(u?.ministerios_interesse).toEqual(["kids"]);
    expect(u?.consentimento_em).toBeTruthy();
    const s = await um<{ token_hash: string }>("select token_hash from sessoes where usuario_id = $1", [ator.id]);
    expect(s?.token_hash).not.toBe(token);
  });
  it("exige consentimento, nome completo e e-mail único", async () => {
    const e = await falha(cadastrar({ ...ficha("b@exemplo.com"), nome: "Ana", consentimento: false }, ctx), "invalido");
    expect(Object.keys(e.campos ?? {}).sort()).toEqual(["consentimento", "nome"]);
    await falha(cadastrar(ficha("ana@exemplo.com"), ctx), "invalido");
  });
  it("entra, sai e recusa senha errada sem dizer se o e-mail existe", async () => {
    const { token } = await entrar({ email: "ana@exemplo.com", senha: "Segredo123" }, ctx);
    await encerrarSessao(token);
    expect(await atorDoToken(token)).toBeNull();
    const a = await falha(entrar({ email: "ana@exemplo.com", senha: "errada" }, ctx), "invalido");
    const b = await falha(entrar({ email: "ninguem@exemplo.com", senha: "errada" }, ctx), "invalido");
    expect(a.message).toBe(b.message);
  });
  it("bloqueia depois de muitas tentativas", async () => {
    for (let i = 0; i < 8; i++) await falha(entrar({ email: "alvo@exemplo.com", senha: "x" }, ctx), "invalido");
    await falha(entrar({ email: "alvo@exemplo.com", senha: "x" }, ctx), "limite");
  });
});

describe("redefinição de senha", () => {
  it("vai para o painel do admin, com link de uso único que derruba as sessões", async () => {
    const admin = await pessoa("admin");
    const { ator, token: sessao } = await cadastrar(ficha("troca@exemplo.com"), ctx);
    await pedirRedefinicao({ email: "troca@exemplo.com" }, ctx, "http://localhost");
    await pedirRedefinicao({ email: "naoexiste@exemplo.com" }, ctx, "http://localhost"); // não falha nem revela
    await falha(listarPedidosRedefinicao(ator), "sem_permissao");
    const pedidos = await listarPedidosRedefinicao(admin);
    expect(pedidos).toHaveLength(1);
    await falha(gerarLinkRedefinicao(ator, pedidos[0]!.id), "sem_permissao");
    const { caminho } = await gerarLinkRedefinicao(admin, pedidos[0]!.id);
    const token = new URLSearchParams(caminho.split("?")[1]).get("token")!;
    expect(JSON.stringify(await q("select * from redefinicoes_senha"))).not.toContain(token);
    expect(await tokenRedefinicaoValido(token)).toBe(true);
    await falha(redefinirSenha({ token, senha: "curta" }), "invalido");
    await redefinirSenha({ token, senha: "NovaSenha456" });
    expect(await atorDoToken(sessao)).toBeNull();
    await falha(redefinirSenha({ token, senha: "OutraSenha789" }), "invalido");
    await falha(entrar({ email: "troca@exemplo.com", senha: "Segredo123" }, ctx), "invalido");
    await entrar({ email: "troca@exemplo.com", senha: "NovaSenha456" }, ctx);
  });
  it("não vale depois do prazo", async () => {
    const admin = await pessoa("admin");
    const p = await pessoa("membro");
    const token = (await abrirRedefinicaoPara(admin, p.id)).caminho.split("token=")[1]!;
    await q("update redefinicoes_senha set expira_em = $2 where usuario_id = $1", [p.id, new Date(Date.now() - 1000)]);
    expect(await tokenRedefinicaoValido(token)).toBe(false);
    await falha(redefinirSenha({ token, senha: "NovaSenha456" }), "invalido");
  });
  it("trocar a senha logado mantém só a sessão atual", async () => {
    const a = await cadastrar(ficha("duas@exemplo.com"), ctx);
    const b = await entrar({ email: "duas@exemplo.com", senha: "Segredo123" }, ctx);
    await falha(alterarSenha(b.ator, { senhaAtual: "nope", novaSenha: "NovaSenha456" }, b.token), "invalido");
    await alterarSenha(b.ator, { senhaAtual: "Segredo123", novaSenha: "NovaSenha456" }, b.token);
    expect(await atorDoToken(a.token)).toBeNull();
    expect(await atorDoToken(b.token)).not.toBeNull();
  });
});

describe("papéis", () => {
  it("só admin muda papéis; ninguém se autopromove", async () => {
    const admin = await pessoa("admin");
    const lider = await pessoa("lider");
    const membro = await pessoa("membro");
    for (const quem of [null, membro, lider]) await falha(alterarPapel(quem, { usuarioId: membro.id, papel: "admin" }), quem ? "sem_permissao" : "nao_autenticado");
    await falha(alterarPapel(admin, { usuarioId: admin.id, papel: "membro" }), "sem_permissao");
    await falha(alterarPapel(admin, { usuarioId: membro.id, papel: "dono" }), "invalido");
    await alterarPapel(admin, { usuarioId: membro.id, papel: "lider" });
    expect((await recarregar(membro)).papel).toBe("lider");
    for (const quem of [membro, lider]) {
      const papelAntigo = quem; // ator com papel de líder ainda não vê o cadastro
      await falha(listarUsuarios(papelAntigo), "sem_permissao");
      await falha(numerosDaCasa(papelAntigo), "sem_permissao");
    }
  });
  it("perfil não aceita troca de papel escondida no formulário", async () => {
    const m = await pessoa("membro", "Rui Costa");
    await atualizarPerfil(m, { nome: "Rui Costa Neto", telefone: "11912345678", papel: "admin" } as never);
    expect(await recarregar(m)).toMatchObject({ nome: "Rui Costa Neto", papel: "membro" });
  });
  it("sempre sobra um administrador ativo, mesmo com pedidos simultâneos", async () => {
    await q("update usuarios set papel = 'membro' where papel = 'admin'");
    const a = await pessoa("admin", "Admin A");
    const b = await pessoa("admin", "Admin B");
    const r = await Promise.allSettled([alterarPapel(a, { usuarioId: b.id, papel: "membro" }), alterarPapel(b, { usuarioId: a.id, papel: "membro" })]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const resta = await q<{ id: string }>("select id from usuarios where papel = 'admin' and ativo");
    expect(resta).toHaveLength(1);
    const outro = resta[0]!.id === a.id ? b : a;
    // Um ator com papel antigo em memória também não derruba o último.
    await falha(alterarPapel(outro, { usuarioId: resta[0]!.id, papel: "membro" }), "conflito");
    await falha(alterarAtivo(outro, { usuarioId: resta[0]!.id, ativo: false }), "conflito");
    await falha(excluirUsuario(outro, { usuarioId: resta[0]!.id }), "conflito");
  });
  it("suspender derruba a sessão na hora", async () => {
    const admin = await pessoa("admin");
    const { ator, token } = await cadastrar(ficha("susp@exemplo.com"), ctx);
    await alterarAtivo(admin, { usuarioId: ator.id, ativo: false });
    expect(await atorDoToken(token)).toBeNull();
    await falha(entrar({ email: "susp@exemplo.com", senha: "Segredo123" }, ctx), "invalido");
  });
});

describe("LGPD", () => {
  it("excluir a conta exige senha e apaga tudo da pessoa", async () => {
    const { ator, token } = await cadastrar(ficha("sair@exemplo.com"), ctx);
    await criarPedido(ator, { texto: "Orem pela minha família", privado: true });
    await enviarTestemunho(ator, { titulo: "Meu relato", categoria: "cura", historia: "Uma história com mais de quarenta caracteres para valer.", anonimo: true });
    expect((await meuPerfil(ator)).pedidos).toHaveLength(1);
    await falha(excluirMinhaConta(ator, { senha: "errada", confirmacao: "EXCLUIR" }), "invalido");
    await falha(excluirMinhaConta(ator, { senha: "Segredo123", confirmacao: "sim" }), "invalido");
    await excluirMinhaConta(ator, { senha: "Segredo123", confirmacao: "EXCLUIR" });
    expect(await atorDoToken(token)).toBeNull();
    for (const [t, c] of [["usuarios", "id"], ["pedidos_oracao", "autor_id"], ["testemunhos", "autor_id"], ["notificacoes", "usuario_id"]]) {
      expect(await q(`select 1 from ${t} where ${c} = $1`, [ator.id])).toHaveLength(0);
    }
    expect(await q("select 1 from tentativas_login where chave like '%sair@exemplo.com'")).toHaveLength(0);
  });
});
