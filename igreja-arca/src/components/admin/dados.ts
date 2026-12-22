import "server-only";
import { cache } from "react";
import { numerosDaCasa } from "@/server/admin";
import { atorAtual } from "@/server/sessao";

/** Os números da casa, uma vez por requisição (menu e tela "Hoje" usam os mesmos). */
export const numerosDoPainel = cache(async () => numerosDaCasa(await atorAtual()));

/** Lê `?chave=` só quando o valor está na lista permitida. */
export function escolha<T extends string>(valor: string | string[] | undefined, opcoes: readonly T[]): T | null {
  return typeof valor === "string" && (opcoes as readonly string[]).includes(valor) ? (valor as T) : null;
}
export type Busca = Promise<Record<string, string | string[] | undefined>>;

/** Monta um endereço do painel só com os filtros preenchidos. */
export function comFiltros(caminho: string, filtros: Record<string, string | null | undefined>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filtros)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `${caminho}?${s}` : caminho;
}
