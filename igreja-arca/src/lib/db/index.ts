import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/**
 * Camada de banco: um único caminho de código (SQL PostgreSQL).
 * - Com DATABASE_URL: Postgres de verdade (Supabase, Neon...), via `pg`.
 * - Sem DATABASE_URL: PGlite (Postgres embutido) gravado em `.data/`.
 */
export type Parametro = string | number | boolean | Date | null | Uint8Array;

export interface Executor {
  q<T = Record<string, unknown>>(sql: string, params?: Parametro[]): Promise<T[]>;
}
export interface Banco extends Executor {
  tx<T>(fn: (e: Executor) => Promise<T>): Promise<T>;
  exec(sql: string): Promise<void>;
  fechar(): Promise<void>;
  tipo: "postgres" | "pglite";
}

interface Global {
  __arcaBanco?: Promise<Banco>;
}
const g = globalThis as unknown as Global;

export async function criarBancoPglite(pasta?: string): Promise<Banco> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (pasta) fs.mkdirSync(pasta, { recursive: true });
  const pg = pasta ? new PGlite(pasta) : new PGlite();
  await pg.waitReady;
  // PGlite é de conexão única: enfileiramos as transações para nunca intercalar.
  let fila: Promise<unknown> = Promise.resolve();
  const emFila = <T>(fn: () => Promise<T>): Promise<T> => {
    const proxima = fila.then(fn, fn);
    fila = proxima.catch(() => undefined);
    return proxima;
  };
  return {
    tipo: "pglite",
    q: async <T>(sql: string, params: Parametro[] = []) =>
      emFila(async () => (await pg.query<T>(sql, params as unknown[])).rows),
    tx: <T>(fn: (e: Executor) => Promise<T>) =>
      emFila(
        () =>
          pg.transaction(async (t) =>
            fn({ q: async <R>(sql: string, params: Parametro[] = []) => (await t.query<R>(sql, params as unknown[])).rows }),
          ) as Promise<T>,
      ),
    exec: async (sql: string) => {
      await emFila(() => pg.exec(sql));
    },
    fechar: async () => {
      await pg.close();
    },
  };
}

export async function criarBancoPostgres(url: string): Promise<Banco> {
  const { Pool, types } = await import("pg");
  types.setTypeParser(20, (v: string) => Number(v)); // int8 → number
  const pool = new Pool({ connectionString: url, max: Number(process.env.DATABASE_POOL_MAX ?? 5) });
  // Conexão ociosa derrubada pelo provedor não pode derrubar o processo.
  pool.on("error", (e) => console.error("[arca] conexão ociosa do banco caiu:", e.message));
  return {
    tipo: "postgres",
    q: async <T>(sql: string, params: Parametro[] = []) => (await pool.query(sql, params)).rows as T[],
    tx: async <T>(fn: (e: Executor) => Promise<T>) => {
      const cliente = await pool.connect();
      try {
        await cliente.query("begin");
        const r = await fn({
          q: async <R>(sql: string, params: Parametro[] = []) => (await cliente.query(sql, params)).rows as R[],
        });
        await cliente.query("commit");
        return r;
      } catch (e) {
        await cliente.query("rollback").catch(() => undefined);
        throw e;
      } finally {
        cliente.release();
      }
    },
    exec: async (sql: string) => {
      await pool.query(sql);
    },
    fechar: async () => {
      await pool.end();
    },
  };
}

export function lerEsquema(): string {
  return fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
}

const VERSAO_ESQUEMA = "002-tarefas-exemplo";

/** Aplica o esquema (idempotente). */
export async function migrar(banco: Banco): Promise<void> {
  const existe = await banco.q<{ t: string | null }>("select to_regclass('public.migracoes')::text as t");
  if (existe[0]?.t) {
    const feita = await banco.q("select 1 from migracoes where nome = $1", [VERSAO_ESQUEMA]);
    if (feita.length) return;
  }
  // No Postgres, várias instâncias podem subir juntas: a trava garante uma migração por vez
  // (os comandos enviados juntos formam uma única transação).
  const trava = banco.tipo === "postgres" ? "select pg_advisory_xact_lock(72110526);\n" : "";
  await banco.exec(trava + lerEsquema());
  await banco.q("insert into migracoes (nome) values ($1) on conflict do nothing", [VERSAO_ESQUEMA]);
}

/** Abre o banco conforme o ambiente, sem migrar nem semear. */
export async function abrirBanco(): Promise<Banco> {
  const url = process.env.DATABASE_URL?.trim();
  const producao = process.env.NODE_ENV === "production";
  if (url) return criarBancoPostgres(url);
  if (producao && process.env.ARCA_DEMO !== "1") {
    throw new Error(
      "Igreja Arca: defina DATABASE_URL (PostgreSQL) para rodar em produção. " +
        "Para uma demonstração descartável com o banco embutido, defina ARCA_DEMO=1.",
    );
  }
  return criarBancoPglite(pastaDados());
}

export function pastaDados(): string {
  // Em funções serverless só a pasta temporária aceita escrita (demonstração descartável).
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) return path.join(os.tmpdir(), "arca-demo", "pglite");
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.ARCA_PASTA_DADOS ?? ".data", "pglite");
}

async function iniciar(): Promise<Banco> {
  const producao = process.env.NODE_ENV === "production";
  const banco = await abrirBanco();
  await migrar(banco);
  const { semearBase, semearDemo } = await import("./seed");
  await semearBase(banco);
  const querDemo = process.env.ARCA_SEED_DEMO === "1" || (process.env.ARCA_SEED_DEMO !== "0" && (!producao || process.env.ARCA_DEMO === "1"));
  if (querDemo) await semearDemo(banco);
  return banco;
}

/** Banco da aplicação (inicializa, migra e semeia na primeira chamada). */
export function obterBanco(): Promise<Banco> {
  if (!g.__arcaBanco) {
    g.__arcaBanco = iniciar().catch((e) => {
      g.__arcaBanco = undefined;
      throw e;
    });
  }
  return g.__arcaBanco;
}

/** Usado pelos testes e scripts para injetar um banco já pronto. */
export function definirBanco(banco: Banco | null): void {
  g.__arcaBanco = banco ? Promise.resolve(banco) : undefined;
}

export async function q<T = Record<string, unknown>>(sql: string, params?: Parametro[]): Promise<T[]> {
  return (await obterBanco()).q<T>(sql, params);
}
export async function um<T = Record<string, unknown>>(sql: string, params?: Parametro[]): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
export async function tx<T>(fn: (e: Executor) => Promise<T>): Promise<T> {
  return (await obterBanco()).tx(fn);
}

export function novoId(): string {
  return crypto.randomUUID();
}
