import "server-only";
import { isIP } from "node:net";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { temPapel, type Papel } from "@/lib/dominio";
import { atorDoToken, DURACAO_SESSAO_DIAS, type Ator, type ContextoRequisicao } from "./auth";
import { ErroApp } from "./erros";
import { IP_DESCONHECIDO } from "./limites";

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

/** Um endereço por aparelho ou rede: IPv6 vira o bloco /64, que é o que uma casa ou um celular recebe. */
function normalizarIp(bruto: string | null | undefined): string | null {
  const ip = (bruto ?? "").trim().replace(/^::ffff:(?=\d+\.)/i, "");
  if (isIP(ip) === 4) return ip;
  if (isIP(ip) !== 6) return null;
  const [antes = "", depois] = ip.toLowerCase().split("%")[0]!.split("::");
  const a = antes ? antes.split(":") : [];
  const b = depois ? depois.split(":") : [];
  const grupos = depois === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return `${grupos.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/**
 * IP de quem pede, só de uma fonte que a pessoa não consegue forjar:
 * - ARCA_PROXY_CONFIAVEL: nome do cabeçalho que o SEU proxy sempre sobrescreve (ex.: cf-connecting-ip). Em
 *   x-forwarded-for vale o último endereço, que é o que o proxy mais próximo acrescentou;
 * - Netlify: x-nf-client-connection-ip; Vercel: x-real-ip (a plataforma é detectada, inclusive na build).
 * Fora disso, X-Forwarded-For pode ter sido escrito por qualquer um: o IP fica desconhecido e valem os limites sem IP.
 */
export function ipDaRequisicao(h: Headers, env: Record<string, string | undefined> = process.env, plataforma = process.env.ARCA_PLATAFORMA): string {
  const explicito = env.ARCA_PROXY_CONFIAVEL?.trim().toLowerCase();
  const cabecalho = explicito || (env.NETLIFY || plataforma === "netlify" ? "x-nf-client-connection-ip" : env.VERCEL || plataforma === "vercel" ? "x-real-ip" : "");
  if (!/^[a-z0-9-]+$/.test(cabecalho)) return IP_DESCONHECIDO;
  return normalizarIp(h.get(cabecalho)?.split(",").at(-1)) ?? IP_DESCONHECIDO;
}

export async function contextoRequisicao(): Promise<ContextoRequisicao> {
  const h = await headers();
  return { ip: ipDaRequisicao(h), userAgent: h.get("user-agent") ?? "" };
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
