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
      emFila(async () => (await pg.query<T>(sql, semNulo(params) as unknown[])).rows),
    tx: <T>(fn: (e: Executor) => Promise<T>) =>
      emFila(
        () =>
          pg.transaction(async (t) =>
            fn({ q: async <R>(sql: string, params: Parametro[] = []) => (await t.query<R>(sql, semNulo(params) as unknown[])).rows }),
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

const SERVERLESS = () => !!(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

/** Poucas por instância na hospedagem serverless, onde muitas instâncias sobem juntas. */
export function maximoDeConexoes(): number {
  const pedido = Number(process.env.DATABASE_POOL_MAX);
  if (Number.isInteger(pedido) && pedido > 0) return pedido;
  return SERVERLESS() ? 3 : 10;
}

/** O Postgres recusa o caractere nulo (%00 no endereço). Trocado, a busca só não encontra nada e a tela responde 404. */
const semNulo = (params: Parametro[]): Parametro[] => params.map((p) => (typeof p === "string" && p.includes("\0") ? p.replaceAll("\0", "\uFFFD") : p));

/** Violação de índice único (o mesmo código no Postgres e no PGlite). */
export function ehDuplicado(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && e.code === "23505";
}

export async function criarBancoPostgres(url: string): Promise<Banco> {
  const { Pool, types } = await import("pg");
  types.setTypeParser(20, (v: string) => Number(v)); // int8 → number
  const pool = new Pool({
    connectionString: url,
    max: maximoDeConexoes(),
    // Banco fora do ar: falha em segundos e mostra a tela de erro, em vez de deixar a pessoa esperando.
    // Conta também a espera por uma conexão livre, por isso não é menor.
    connectionTimeoutMillis: 5_000,
    // Devolve cedo: instância parada não segura vaga no pooler.
    idleTimeoutMillis: 10_000,
    keepAlive: true,
  });
  // Conexão ociosa derrubada pelo provedor não pode derrubar o processo.
  pool.on("error", (e) => console.error("[arca] conexão ociosa do banco caiu:", e.message));
  return {
    tipo: "postgres",
    q: async <T>(sql: string, params: Parametro[] = []) => (await pool.query(sql, semNulo(params))).rows as T[],
    tx: async <T>(fn: (e: Executor) => Promise<T>) => {
      const cliente = await pool.connect();
      let quebrada = false;
      try {
        await cliente.query("begin");
        const r = await fn({
          q: async <R>(sql: string, params: Parametro[] = []) => (await cliente.query(sql, semNulo(params))).rows as R[],
        });
        await cliente.query("commit");
        return r;
      } catch (e) {
        // Se nem o rollback passa, a conexão morreu: não volta para o pool.
        await cliente.query("rollback").catch(() => (quebrada = true));
        throw e;
      } finally {
        cliente.release(quebrada);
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

const VERSAO_ESQUEMA = "003-acesso-e-repetidos";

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
  await banco.exec(`${trava}${lerEsquema()}\ninsert into migracoes (nome) values ('${VERSAO_ESQUEMA}') on conflict do nothing;`);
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
  if (SERVERLESS()) return path.join(os.tmpdir(), "arca-demo", "pglite");
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.ARCA_PASTA_DADOS ?? ".data", "pglite");
}

/**
 * O conteúdo de exemplo (com contas de senha pública) só nasce sozinho no banco embutido. Em um PostgreSQL,
 * nenhuma variável o cria: apenas o comando `npm run db:seed:demo`.
 */
export function querDemo(banco: Pick<Banco, "tipo">): boolean {
  if (banco.tipo !== "pglite" || process.env.ARCA_SEED_DEMO === "0") return false;
  return process.env.ARCA_SEED_DEMO === "1" || process.env.NODE_ENV !== "production" || process.env.ARCA_DEMO === "1";
}

async function iniciar(): Promise<Banco> {
  const banco = await abrirBanco();
  try {
    await migrar(banco);
    const { semearBase, semearDemo } = await import("./seed");
    await semearBase(banco);
    if (querDemo(banco)) await semearDemo(banco);
    return banco;
  } catch (e) {
    await banco.fechar().catch(() => undefined);
    throw e;
  }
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
