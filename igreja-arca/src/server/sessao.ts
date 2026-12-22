import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { temPapel, type Papel } from "@/lib/dominio";
import { atorDoToken, DURACAO_SESSAO_DIAS, type Ator, type ContextoRequisicao } from "./auth";
import { ErroApp } from "./erros";

export const NOME_COOKIE = "arca_sessao";

export async function tokenDaSessao(): Promise<string | null> {
  return (await cookies()).get(NOME_COOKIE)?.value ?? null;
}

/** Quem está com o app aberto (ou null). Uma consulta por requisição. */
export const atorAtual = cache(async (): Promise<Ator | null> => atorDoToken(await tokenDaSessao()));

export async function exigirLogin(voltar = "/"): Promise<Ator> {
  const eu = await atorAtual();
  if (!eu) redirect(`/entrar?voltar=${encodeURIComponent(voltar)}`);
  return eu;
}

export async function exigirPapelNaPagina(minimo: Papel, voltar = "/"): Promise<Ator> {
  const eu = await exigirLogin(voltar);
  if (!temPapel(eu.papel, minimo)) redirect("/");
  return eu;
}

async function conexaoSegura(): Promise<boolean> {
  const h = await headers();
  if ((h.get("x-forwarded-proto") ?? "").split(",")[0]?.trim() === "https") return true;
  const host = (h.get("host") ?? "").replace(/:\d+$/, "");
  return process.env.NODE_ENV === "production" && host !== "localhost" && host !== "127.0.0.1";
}

export async function gravarSessao(token: string): Promise<void> {
  (await cookies()).set(NOME_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await conexaoSegura(),
    path: "/",
    maxAge: DURACAO_SESSAO_DIAS * 86_400,
  });
}

export async function apagarSessao(): Promise<void> {
  (await cookies()).delete(NOME_COOKIE);
}

export async function contextoRequisicao(): Promise<ContextoRequisicao> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || h.get("x-real-ip") || "desconhecido";
  return { ip: ip.slice(0, 80), userAgent: h.get("user-agent") ?? "" };
}

/** Defesa contra CSRF: quem escreve precisa vir da própria origem. */
export function origemConfere(h: Headers): boolean {
  const origem = h.get("origin");
  if (!origem) return h.get("sec-fetch-site") === "same-origin";
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0]?.trim();
  try {
    return !!host && new URL(origem).host === host;
  } catch {
    return false;
  }
}
export async function exigirMesmaOrigem(): Promise<void> {
  if (!origemConfere(await headers())) {
    throw new ErroApp("sem_permissao", "Não conseguimos confirmar de onde veio este pedido. Recarregue a página e tente de novo.");
  }
}

/** URL pública configurada (sem barra final), ou null se só tivermos o Host da requisição. */
export function urlPublicaConfigurada(): string | null {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "";
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim() || vercel || process.env.URL?.trim() || "";
  return /^https?:\/\//.test(url) ? url.replace(/\/+$/, "") : null;
}

/** URL pública para links de compartilhamento; usa o Host da requisição como reserva. */
export async function urlBase(): Promise<string> {
  const fixa = urlPublicaConfigurada();
  if (fixa) return fixa;
  const h = await headers();
  const proto = (h.get("x-forwarded-proto") ?? "http").split(",")[0]?.trim();
  return `${proto}://${h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000"}`;
}
