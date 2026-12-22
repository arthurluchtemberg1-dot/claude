import { criarBancoPglite, criarBancoPostgres, definirBanco, migrar, novoId, q, type Banco } from "@/lib/db";
import { semearBase } from "@/lib/db/seed";
import type { Papel } from "@/lib/dominio";
import { proximaOcorrencia, somarDias } from "@/lib/tempo";
import { atorPorId, type Ator } from "@/server/auth";
import type { Culto } from "@/server/cultos";
import { ErroApp } from "@/server/erros";
import { expect } from "vitest";

/** Próxima data em que o culto ainda não começou: durante um culto, `proximaOcorrencia` devolve o que está em andamento. */
export function dataFutura(culto: Pick<Culto, "diaSemana" | "hora" | "duracaoMin">): string {
  const { data, inicio } = proximaOcorrencia(culto, new Date());
  return inicio > new Date() ? data : somarDias(data, 7);
}

/**
 * Banco limpo para um arquivo de teste. Por padrão, PGlite em memória.
 * Com ARCA_TESTE_URL, usa um Postgres real; por segurança o banco precisa se chamar arca_teste.
 */
export async function bancoDeTeste(opcoes: { base?: boolean } = {}): Promise<Banco> {
  const url = process.env.ARCA_TESTE_URL;
  let banco: Banco;
  if (url) {
    if (new URL(url).pathname !== "/arca_teste") throw new Error("ARCA_TESTE_URL precisa apontar para o banco arca_teste: ele é apagado a cada teste.");
    banco = await criarBancoPostgres(url);
    await banco.exec("drop schema public cascade; create schema public;");
  } else {
    banco = await criarBancoPglite();
  }
  await migrar(banco);
  if (opcoes.base !== false) await semearBase(banco);
  definirBanco(banco);
  return banco;
}

export async function pessoa(papel: Papel, nome = `Pessoa ${papel}`, extra: { telefone?: string } = {}): Promise<Ator> {
  const id = novoId();
  await q("insert into usuarios (id, nome, email, telefone, senha_hash, papel) values ($1,$2,$3,$4,'x',$5)", [id, nome, `${id}@teste.exemplo`, extra.telefone ?? "11912345678", papel]);
  return (await atorPorId(id))!;
}
export async function recarregar(a: Ator): Promise<Ator> {
  return (await atorPorId(a.id))!;
}

export async function falha(p: Promise<unknown>, codigo: ErroApp["codigo"]): Promise<ErroApp> {
  const e = await p.then(
    () => null,
    (x: unknown) => x,
  );
  expect(e, `deveria falhar com ${codigo}`).toBeInstanceOf(ErroApp);
  expect((e as ErroApp).codigo).toBe(codigo);
  return e as ErroApp;
}

export const ctx = { ip: "10.0.0.1", userAgent: "teste" };
