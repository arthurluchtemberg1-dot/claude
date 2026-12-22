import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { abrirBanco, criarBancoPglite, criarBancoPostgres, definirBanco, maximoDeConexoes, migrar, obterBanco, querDemo, type Banco } from "@/lib/db";
import { atualizarSolicitacao, enviarSolicitacao } from "@/server/pastoral";
import { atorPorId } from "@/server/auth";
import { excluirTestemunho } from "@/server/testemunhos";
import { excluirUsuario } from "@/server/admin";
import { falha } from "./apoio";

const url = process.env.ARCA_TESTE_URL;
const abertos: Banco[] = [];
async function vazio(): Promise<Banco> {
  const b = url ? await criarBancoPostgres(url) : await criarBancoPglite();
  abertos.push(b);
  if (url) await b.exec("drop schema public cascade; create schema public;");
  return b;
}
/** Banco como a versão anterior do app deixou. */
async function antigo(): Promise<Banco> {
  const b = await vazio();
  await b.exec(fs.readFileSync(path.join(import.meta.dirname, "esquema-002.sql"), "utf8"));
  await b.exec("insert into migracoes (nome) values ('002-tarefas-exemplo')");
  return b;
}
afterEach(async () => {
  vi.unstubAllEnvs();
  definirBanco(null);
  for (const b of abertos.splice(0)) await b.fechar();
});

/** Cria os papéis do Supabase com as permissões que ele dá. Devolve como desfazer. */
async function comoNoSupabase(b: Banco): Promise<() => Promise<void>> {
  const criados: string[] = [];
  for (const papel of ["anon", "authenticated"]) {
    if ((await b.q("select 1 from pg_roles where rolname = $1", [papel])).length) continue;
    await b.exec(`create role ${papel} nologin`);
    criados.push(papel);
  }
  await b.exec(`grant usage on schema public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on sequences to anon, authenticated;`);
  return async () => {
    await b.exec("drop schema public cascade; create schema public;");
    for (const papel of criados) await b.exec(`drop owned by ${papel}; drop role ${papel}`);
  };
}
const como = <T>(b: Banco, papel: string, sql: string) =>
  b.tx(async (e) => {
    await e.q(`set local role ${papel}`);
    return e.q<T>(sql);
  });

describe("acesso ao banco", () => {
  it("nenhuma tabela fica sem RLS, nem com política ou FORCE", async () => {
    const b = await vazio();
    await migrar(b);
    const tabelas = await b.q<{ relname: string; relrowsecurity: boolean; relforcerowsecurity: boolean }>(
      "select relname, relrowsecurity, relforcerowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r','p')",
    );
    expect(tabelas.length).toBeGreaterThanOrEqual(24);
    expect(tabelas.filter((t) => !t.relrowsecurity || t.relforcerowsecurity).map((t) => t.relname)).toEqual([]);
    expect(await b.q("select 1 from pg_policies where schemaname = 'public'")).toHaveLength(0);
  });

  it("os papéis públicos do Supabase não leem nem escrevem nada, inclusive em banco já existente", async ({ skip }) => {
    const b = await vazio();
    const pode = (await b.q<{ sim: boolean }>("select rolsuper or rolcreaterole as sim from pg_roles where rolname = current_user"))[0]?.sim;
    if (!pode) return skip("o usuário de ARCA_TESTE_URL não pode criar papéis");
    const desfazer = await comoNoSupabase(b);
    try {
      await b.exec(fs.readFileSync(path.join(import.meta.dirname, "esquema-002.sql"), "utf8"));
      await b.exec("insert into usuarios (id, nome, email, senha_hash) values ('u1','Ana Lima','ana@x.br','segredo')");
      // Antes: é o defeito que esta versão corrige.
      expect(await como(b, "anon", "select senha_hash from usuarios")).toHaveLength(1);
      await migrar(b);
      const tabelas = await b.q<{ t: string }>("select relname as t from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'");
      for (const papel of ["anon", "authenticated"]) {
        for (const { t } of tabelas) await expect(como(b, papel, `select * from ${t}`), `${papel} em ${t}`).rejects.toMatchObject({ code: "42501" });
      }
      // Se alguém devolver as permissões, o RLS ainda segura.
      await b.exec("grant all on all tables in schema public to anon");
      expect(await como(b, "anon", "select * from usuarios")).toHaveLength(0);
      expect(await como(b, "anon", "update usuarios set papel = 'admin' returning id")).toHaveLength(0);
      await expect(como(b, "anon", "insert into usuarios (id, nome, email, senha_hash) values ('x','X','x@x.br','x')")).rejects.toMatchObject({ code: "42501" });
      // O app, dono das tabelas, continua lendo.
      expect(await b.q("select 1 from usuarios")).toHaveLength(1);
    } finally {
      await desfazer();
    }
  });
});

describe("atualização de um banco antigo", () => {
  it("mantém todos os dados, marca repetidos, liga notificações antigas e pode rodar de novo", async () => {
    const b = await antigo();
    await b.exec(`
      insert into usuarios (id, nome, email, senha_hash, papel, criado_em) values ('adm','Alda Admin','a@x.br','x','admin', now() - interval '9 days'), ('ana','Ana Lima','ana@x.br','x','membro', now());
      insert into ministerios (id, nome) values ('kids','Kids');
      insert into candidaturas (id, usuario_id, ministerio_id, motivo, telefone, criado_em) values
        ('c1','ana','kids','primeira','11', now() - interval '2 minutes'), ('c2','ana','kids','segunda','11', now() - interval '1 minute');
      insert into candidaturas (id, usuario_id, ministerio_id, motivo, telefone, status) values ('c0','ana','kids','antiga','11','nao_agora');
      insert into solicitacoes_pastorais (id, usuario_id, tipo, mensagem, criado_em) values
        ('s1','ana','conversa','um', now() - interval '3 minutes'), ('s2','ana','conversa','dois', now() - interval '2 minutes'), ('s3','ana','conversa','três', now() - interval '1 minute');
      insert into testemunhos (id, autor_id, titulo, historia, categoria) values ('t1','ana','Fui curada','...','cura');
      insert into notificacoes (id, usuario_id, tipo, titulo, texto, link) values
        ('n1','adm','servir','Ana Lima quer servir','Nova inscrição para Kids.','/admin/voluntarios'),
        ('n2','adm','servir','Pessoa Apagada quer servir','Nova inscrição para Kids.','/admin/voluntarios'),
        ('n3','adm','conta','Chegou gente nova na família','Ana Lima acabou de criar uma conta.','/admin/usuarios'),
        ('n4','adm','moderacao','Tem testemunho novo esperando por você','"Fui curada" aguarda aprovação.','/admin/testemunhos'),
        ('n5','adm','moderacao','Tem testemunho novo esperando por você','"Já apagado" aguarda aprovação.','/admin/testemunhos'),
        ('n6','adm','moderacao','Comentário aguardando aprovação','Alguém deixou uma palavra de apoio.','/admin/oracao'),
        ('n7','adm','culto','Presença confirmada','Te esperamos.','/cultos');`);
    await migrar(b);
    await b.q("delete from migracoes where nome like '003%'");
    await migrar(b); // idempotente
    definirBanco(b);
    expect(await b.q("select id, status, repetida from candidaturas order by id")).toEqual([
      { id: "c0", status: "nao_agora", repetida: false },
      { id: "c1", status: "recebida", repetida: false },
      { id: "c2", status: "recebida", repetida: true },
    ]);
    expect(await b.q("select id, mensagem, status, repetida from solicitacoes_pastorais order by id")).toEqual([
      { id: "s1", mensagem: "um", status: "novo", repetida: false },
      { id: "s2", mensagem: "dois", status: "novo", repetida: true },
      { id: "s3", mensagem: "três", status: "novo", repetida: true },
    ]);
    expect(await b.q("select id, sobre_usuario_id as p, testemunho_id as t from notificacoes order by id")).toEqual([
      { id: "n1", p: "ana", t: null },
      { id: "n3", p: "ana", t: null },
      { id: "n4", p: null, t: "t1" },
      { id: "n6", p: null, t: null },
      { id: "n7", p: null, t: null },
    ]);
    const adm = await atorPorId("adm");
    const ana = await atorPorId("ana");
    await falha(enviarSolicitacao(ana, { tipo: "conversa", mensagem: "mais uma", telefone: "11912345678" }), "conflito");
    for (const id of ["s1", "s2", "s3"]) await atualizarSolicitacao(adm, { id, status: "concluido" });
    await enviarSolicitacao(ana, { tipo: "conversa", mensagem: "agora sim", telefone: "11912345678" });
    await falha(atualizarSolicitacao(adm, { id: "s1", status: "em_conversa" }), "conflito");
    await excluirTestemunho(ana, { id: "t1" });
    expect(await b.q("select 1 from notificacoes where id = 'n4'")).toHaveLength(0);
    await excluirUsuario(adm, { usuarioId: "ana" });
    expect(await b.q<{ id: string }>("select id from notificacoes order by id")).toEqual([{ id: "n6" }, { id: "n7" }]);
  });

  it("várias instâncias podem subir juntas", async () => {
    const b = await antigo();
    await Promise.all([migrar(b), migrar(b), migrar(b)]);
    expect(await b.q("select 1 from migracoes where nome like '003%'")).toHaveLength(1);
  });
});

describe("conteúdo de exemplo", () => {
  const contas = (b: Banco) => b.q("select 1 from usuarios where email like '%@igrejaarca.exemplo'");
  it("nasce sozinho só no banco embutido", () => {
    expect(querDemo({ tipo: "pglite" })).toBe(true);
    vi.stubEnv("ARCA_DEMO", "1");
    vi.stubEnv("ARCA_SEED_DEMO", "1");
    for (const modo of ["production", "development"]) {
      vi.stubEnv("NODE_ENV", modo);
      expect(querDemo({ tipo: "postgres" })).toBe(false);
      expect(querDemo({ tipo: "pglite" })).toBe(true);
    }
    vi.stubEnv("ARCA_SEED_DEMO", "0");
    expect(querDemo({ tipo: "pglite" })).toBe(false);
  });
  it.runIf(url)("não entra em um PostgreSQL com ARCA_DEMO=1 nem em modo de desenvolvimento", async () => {
    await vazio();
    vi.stubEnv("DATABASE_URL", url!);
    vi.stubEnv("ARCA_DEMO", "1");
    vi.stubEnv("ARCA_SEED_DEMO", "1");
    for (const modo of ["production", "development"]) {
      vi.stubEnv("NODE_ENV", modo);
      definirBanco(null);
      const b = await obterBanco();
      abertos.push(b);
      expect(await b.q("select 1 from cultos")).toHaveLength(4);
      expect(await contas(b)).toHaveLength(0);
    }
  });
});

describe("conexão", () => {
  it("usa poucas conexões por instância na hospedagem e obedece à variável", () => {
    vi.stubEnv("DATABASE_POOL_MAX", "");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "");
    expect(maximoDeConexoes()).toBe(10);
    vi.stubEnv("VERCEL", "1");
    expect(maximoDeConexoes()).toBe(3);
    vi.stubEnv("DATABASE_POOL_MAX", "7");
    expect(maximoDeConexoes()).toBe(7);
  });
  it("banco que não responde falha em segundos, sem ficar pendurado", async () => {
    const { createServer } = await import("node:net");
    const mudo = createServer(() => undefined); // aceita e nunca responde
    await new Promise<void>((ok) => mudo.listen(0, "127.0.0.1", ok));
    const { port } = mudo.address() as { port: number };
    vi.stubEnv("DATABASE_URL", `postgres://x:y@127.0.0.1:${port}/z`);
    definirBanco(null);
    const b = await abrirBanco();
    const inicio = Date.now();
    await expect(b.q("select 1")).rejects.toThrow(/timeout/i);
    expect(Date.now() - inicio).toBeLessThan(15_000);
    await b.fechar();
    mudo.close();
  }, 20_000);
});
