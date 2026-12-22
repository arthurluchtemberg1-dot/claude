import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { q, type Banco } from "@/lib/db";
import { abrirRedefinicaoPara, alterarSenha, atorDoToken, cadastrar, entrar, pedirRedefinicao, redefinirSenha, tokenRedefinicaoValido, type Ator } from "@/server/auth";
import { IP_DESCONHECIDO } from "@/server/limites";
import { atualizarPerfil, excluirMinhaConta } from "@/server/perfil";
import { ipDaRequisicao } from "@/server/sessao";
import { semearDemo } from "@/lib/db/seed";
import { bancoDeTeste, ctx, falha, pessoa } from "./apoio";

let banco: Banco;
let admin: Ator;
beforeAll(async () => {
  banco = await bancoDeTeste();
  admin = await pessoa("admin", "Alda Admin");
});
beforeEach(() => q("delete from tentativas_login"));
afterEach(() => vi.unstubAllEnvs());
afterAll(() => banco.fechar());

const SENHA = "Segredo123";
const ficha = (email: string) => ({ nome: "Ana Clara Lima", email, telefone: "(11) 91234-5678", senha: SENHA, consentimento: true as const });
const de = (ip: string) => ({ ...ctx, ip });
const codigos = async (ps: Promise<unknown>[]) => (await Promise.allSettled(ps)).map((r) => (r.status === "fulfilled" ? "ok" : (r.reason as { codigo?: string }).codigo));

describe("limite de login", () => {
  it("não se burla com tentativas ao mesmo tempo", async () => {
    await cadastrar(ficha("paralelo@x.br"), ctx);
    const r = await codigos(Array.from({ length: 24 }, () => entrar({ email: "paralelo@x.br", senha: "errada" }, ctx)));
    expect(r.filter((c) => c === "invalido")).toHaveLength(8);
    expect(r.filter((c) => c === "limite")).toHaveLength(16);
  });
  it("quem erra de um lugar não bloqueia a dona da conta em outro; de muitos lugares, há um teto", async () => {
    await cadastrar(ficha("dona@x.br"), de("9.9.9.9"));
    for (let i = 0; i < 9; i++) await falha(entrar({ email: "dona@x.br", senha: "errada" }, de("6.6.6.6")), i < 8 ? "invalido" : "limite");
    await entrar({ email: "dona@x.br", senha: SENHA }, de("9.9.9.9"));
    await codigos(Array.from({ length: 70 }, (_, i) => entrar({ email: "dona@x.br", senha: "errada" }, de(`7.7.7.${i}`))));
    await falha(entrar({ email: "dona@x.br", senha: SENHA }, de("8.8.8.8")), "limite");
  });
  it("acertar limpa as tentativas; o culto inteiro entra pelo mesmo Wi-Fi", async () => {
    await cadastrar(ficha("wifi@x.br"), ctx);
    for (let i = 0; i < 7; i++) await falha(entrar({ email: "wifi@x.br", senha: "errada" }, ctx), "invalido");
    await entrar({ email: "wifi@x.br", senha: SENHA }, ctx);
    for (let i = 0; i < 7; i++) await falha(entrar({ email: "wifi@x.br", senha: "errada" }, ctx), "invalido");
    await entrar({ email: "wifi@x.br", senha: SENHA }, ctx);
    // 160 pessoas entrando: quem acerta não gasta o limite do endereço.
    await q("delete from tentativas_login");
    await q("insert into tentativas_login (id, chave) select 'x' || n, $1 from generate_series(1, 149) n", [`login-ip:${ctx.ip}`]);
    for (let i = 0; i < 3; i++) await entrar({ email: "wifi@x.br", senha: SENHA }, ctx);
  });
  it("sem IP confiável, oito erros de um estranho não bloqueiam a conta", async () => {
    await cadastrar(ficha("semip@x.br"), de(IP_DESCONHECIDO));
    for (let i = 0; i < 12; i++) await falha(entrar({ email: "semip@x.br", senha: "errada" }, de(IP_DESCONHECIDO)), "invalido");
    await entrar({ email: "semip@x.br", senha: SENHA }, de(IP_DESCONHECIDO));
  });
  it("redefinir a senha libera a conta na hora, em qualquer lugar", async () => {
    const { ator } = await cadastrar(ficha("presa@x.br"), ctx);
    for (let i = 0; i < 9; i++) await entrar({ email: "presa@x.br", senha: "errada" }, ctx).catch(() => undefined);
    await falha(entrar({ email: "presa@x.br", senha: SENHA }, ctx), "limite");
    const { caminho } = await abrirRedefinicaoPara(admin, ator.id);
    await redefinirSenha({ token: caminho.split("token=")[1], senha: "NovaSenha456" });
    await entrar({ email: "presa@x.br", senha: "NovaSenha456" }, ctx);
  });
});

describe("cadastro", () => {
  it("descobrir quem tem conta tem limite, e a dona do e-mail recebe uma orientação útil", async () => {
    await cadastrar(ficha("existe@x.br"), de("1.1.1.1"));
    const e = await falha(cadastrar(ficha("existe@x.br"), de("2.2.2.2")), "invalido");
    expect(e.message).toMatch(/entrar ou recuperar a senha/);
    const mesmo = await codigos(Array.from({ length: 10 }, () => cadastrar(ficha("existe@x.br"), de("2.2.2.2"))));
    expect(mesmo.filter((c) => c === "invalido")).toHaveLength(4); // 5 por hora, contando a de cima
    expect((await falha(cadastrar(ficha("existe@x.br"), de("2.2.2.2")), "limite")).message).toMatch(/recupere a senha/);
    // Vários e-mails do mesmo lugar: depois de 40 que já existem, para tudo dali, exista ou não o próximo.
    await q("insert into tentativas_login (id, chave) select 'r' || n, 'cadastro-repetido:3.3.3.3' from generate_series(1, 39) n");
    await falha(cadastrar(ficha("existe@x.br"), de("3.3.3.3")), "invalido");
    await falha(cadastrar(ficha("nova-a@x.br"), de("3.3.3.3")), "limite");
    await cadastrar(ficha("nova-a@x.br"), de("4.4.4.4"));
  });
  it("cadastro novo não gasta o limite de repetidos", async () => {
    await cadastrar(ficha("nova-b@x.br"), ctx);
    expect(await q("select 1 from tentativas_login where chave like 'cadastro-repetido:%'")).toHaveLength(0);
  });
  it("dois envios ao mesmo tempo criam uma conta só, com a mensagem certa no outro", async () => {
    const r = await Promise.allSettled([1, 2, 3].map(() => cadastrar(ficha("junto@x.br"), ctx)));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    for (const x of r) if (x.status === "rejected") expect(x.reason).toMatchObject({ codigo: "invalido", campos: { email: "Este e-mail já tem conta na Arca." } });
    expect(await q("select 1 from usuarios where email = 'junto@x.br'")).toHaveLength(1);
  });
  it("recusa caractere nulo e opção inexistente com mensagem em português", async () => {
    const nulo = await falha(cadastrar({ ...ficha("nulo@x.br"), nome: "Ana\u0000 Lima" }, ctx), "invalido");
    expect(nulo.campos?.nome).toMatch(/caractere/);
    const como = await falha(cadastrar({ ...ficha("como@x.br"), comoConheceu: "Outra" }, ctx), "invalido");
    expect(como.campos?.comoConheceu).toBe("Escolha uma das opções da lista.");
    const p = await falha(atualizarPerfil(admin, { nome: "Alda Admin", telefone: "11912345678", comoConheceu: "Outra" }), "invalido");
    expect(p.campos?.comoConheceu).toBe("Escolha uma das opções da lista.");
    // Mensagens que não escrevemos também saem em português.
    const tipo = await falha(cadastrar({ ...ficha("tipo@x.br"), ministeriosInteresse: "kids" }, ctx), "invalido");
    expect(tipo.campos?.ministeriosInteresse).not.toMatch(/Invalid|expected/);
  });
});

describe("senha atual e links de nova senha", () => {
  it("adivinhar a senha atual tem limite ao trocar a senha e ao excluir a conta", async () => {
    const { ator, token } = await cadastrar(ficha("celular@x.br"), ctx);
    const trocas = await codigos(Array.from({ length: 6 }, () => alterarSenha(ator, { senhaAtual: "errada", novaSenha: "NovaSenha456" }, token)));
    expect(trocas).toEqual(Array(6).fill("invalido"));
    const saidas = await codigos(Array.from({ length: 6 }, () => excluirMinhaConta(ator, { senha: "errada", confirmacao: "EXCLUIR" })));
    expect(saidas.filter((c) => c === "limite")).toHaveLength(4);
    await falha(alterarSenha(ator, { senhaAtual: SENHA, novaSenha: "NovaSenha456" }, token), "limite");
    expect(await atorDoToken(token)).not.toBeNull();
  });
  it("trocar ou redefinir a senha invalida os links pendentes", async () => {
    const { ator, token } = await cadastrar(ficha("links@x.br"), ctx);
    const link = async () => (await abrirRedefinicaoPara(admin, ator.id)).caminho.split("token=")[1]!;
    const a = await link();
    await alterarSenha(ator, { senhaAtual: SENHA, novaSenha: "NovaSenha456" }, token);
    expect(await tokenRedefinicaoValido(a)).toBe(false);
    await falha(redefinirSenha({ token: a, senha: "Invasor123" }), "invalido");
    const b = await link();
    await q("insert into redefinicoes_senha (id, usuario_id, status) values ('pend', $1, 'pendente')", [ator.id]);
    await redefinirSenha({ token: b, senha: "OutraSenha789" });
    expect(await q("select 1 from redefinicoes_senha where usuario_id = $1 and status in ('pendente','link_gerado')", [ator.id])).toHaveLength(0);
  });
  it("um estranho pedindo nova senha não impede a dona de pedir a sua", async () => {
    const { ator } = await cadastrar(ficha("pedinte@x.br"), ctx);
    for (let i = 0; i < 6; i++) await pedirRedefinicao({ email: "pedinte@x.br" }, de("6.6.6.6"), null);
    const conta = async () => (await q("select 1 from redefinicoes_senha where usuario_id = $1", [ator.id])).length;
    expect(await conta()).toBe(3);
    await pedirRedefinicao({ email: "pedinte@x.br" }, de("5.5.5.5"), null);
    expect(await conta()).toBe(4);
  });
});

describe("contas de demonstração", () => {
  it("não entram em produção com banco de verdade, nem com sessão já aberta, sem liberação explícita", async () => {
    await semearDemo(banco);
    const demo = { email: "admin@igrejaarca.exemplo", senha: "ArcaAdmin2026" };
    const { token } = await entrar(demo, ctx);
    vi.stubEnv("NODE_ENV", "production");
    await entrar(demo, ctx); // demonstração com o banco embutido
    vi.stubEnv("DATABASE_URL", "postgres://banco/real");
    await falha(entrar(demo, ctx), "invalido");
    expect(await atorDoToken(token)).toBeNull();
    await falha(cadastrar(ficha("eu@igrejaarca.exemplo"), ctx), "invalido");
    vi.stubEnv("ARCA_PERMITIR_CONTAS_DEMO", "1");
    await entrar(demo, ctx);
    expect(await atorDoToken(token)).not.toBeNull();
  });
});

describe("IP de quem acessa", () => {
  const h = (x: Record<string, string>) => new Headers(x);
  const forjado = { "x-forwarded-for": "1.2.3.4, 5.6.7.8", "x-real-ip": "1.2.3.4", "x-nf-client-connection-ip": "1.2.3.4" };
  it("não acredita em cabeçalho nenhum fora de uma plataforma conhecida", () => {
    expect(ipDaRequisicao(h(forjado), {})).toBe(IP_DESCONHECIDO);
  });
  it("usa o cabeçalho de cada plataforma", () => {
    expect(ipDaRequisicao(h({ ...forjado, "x-nf-client-connection-ip": "200.1.1.1" }), { NETLIFY: "true" })).toBe("200.1.1.1");
    expect(ipDaRequisicao(h({ ...forjado, "x-nf-client-connection-ip": "200.1.1.1" }), {}, "netlify")).toBe("200.1.1.1");
    expect(ipDaRequisicao(h({ ...forjado, "x-real-ip": "200.2.2.2" }), { VERCEL: "1" })).toBe("200.2.2.2");
    expect(ipDaRequisicao(h({ "x-forwarded-for": "1.2.3.4" }), { VERCEL: "1" })).toBe(IP_DESCONHECIDO);
  });
  it("com proxy declarado, vale o último endereço, o que o proxy viu", () => {
    expect(ipDaRequisicao(h(forjado), { ARCA_PROXY_CONFIAVEL: "x-forwarded-for" })).toBe("5.6.7.8");
    expect(ipDaRequisicao(h({ "cf-connecting-ip": "200.3.3.3" }), { ARCA_PROXY_CONFIAVEL: "CF-Connecting-IP", VERCEL: "1" })).toBe("200.3.3.3");
    expect(ipDaRequisicao(h({ "x-real-ip": "qualquer coisa" }), { VERCEL: "1" })).toBe(IP_DESCONHECIDO);
  });
  it("junta IPv6 por bloco /64 e reconhece IPv4 embutido", () => {
    const v = (ip: string) => ipDaRequisicao(h({ "x-real-ip": ip }), { VERCEL: "1" });
    expect(v("2804:14c:1:2:aaaa::1")).toBe("2804:14c:1:2::/64");
    expect(v("2804:14c:1:2:bbbb:1:2:3")).toBe(v("2804:014c:1:2::9"));
    expect(v("::1")).toBe("0:0:0:0::/64");
    expect(v("::ffff:200.4.4.4")).toBe("200.4.4.4");
  });
});
