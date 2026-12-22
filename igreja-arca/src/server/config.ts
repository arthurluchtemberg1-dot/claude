import "server-only";
import { z } from "zod";
import { q } from "@/lib/db";
import { digitosComDdi, linkWhatsapp } from "@/lib/telefone";
import type { Ator } from "./auth";
import { exigirPapelDe } from "./auth";
import { validar } from "./erros";

/** Configurações editáveis no painel. Nada aqui é inventado: endereço e WhatsApp começam vazios. */
export interface Configuracoes {
  /** Vazio até a liderança preencher. A interface mostra "Endereço da Igreja Arca — configure no painel". */
  endereco: string;
  enderecoComplemento: string;
  /** Link opcional do Google Maps; se vazio, o app monta a busca a partir do endereço. */
  linkMapa: string;
  instagram: string;
  instagramPastor: string;
  /** Só dígitos com DDI/DDD, ex. 5511912345678. Vazio até ser configurado. */
  whatsapp: string;
  emailContato: string;
  textoBoasVindas: string;
  fraseDaCasa: string;
}

export const CONFIG_PADRAO: Configuracoes = {
  endereco: "",
  enderecoComplemento: "",
  linkMapa: "",
  instagram: "igrejaarcaa",
  instagramPastor: "opaulo.roberto",
  whatsapp: "",
  emailContato: "",
  textoBoasVindas:
    "Que bom que você chegou. Na Arca ninguém precisa ter a vida arrumada para entrar: venha como você está. Tem uma família esperando por você, um lugar à mesa e gente disposta a caminhar junto.",
  fraseDaCasa: "Arca é casa, Arca é família, um lugar para pertencer.",
};

export const TEXTO_ENDERECO_PENDENTE = "Endereço da Igreja Arca — configure no painel";

export async function obterConfig(): Promise<Configuracoes> {
  const linhas = await q<{ chave: string; valor: unknown }>("select chave, valor from configuracoes");
  const cfg: Configuracoes = { ...CONFIG_PADRAO };
  for (const l of linhas) {
    if (l.chave in cfg && typeof l.valor === "string") (cfg as unknown as Record<string, string>)[l.chave] = l.valor;
  }
  return cfg;
}

/** URL do mapa quando há endereço; null enquanto não foi configurado. */
export function urlComoChegar(cfg: Configuracoes): string | null {
  if (cfg.linkMapa) return cfg.linkMapa;
  if (!cfg.endereco.trim()) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Igreja Arca, ${cfg.endereco}`)}`;
}

export function urlWhatsapp(cfg: Configuracoes, mensagem?: string): string | null {
  return linkWhatsapp(cfg.whatsapp, mensagem);
}

const esquemaConfig = z.object({
  endereco: z.string().trim().max(240, "Endereço longo demais."),
  enderecoComplemento: z.string().trim().max(160),
  linkMapa: z
    .string()
    .trim()
    .max(400)
    .refine((u) => u === "" || /^https:\/\//.test(u), "O link do mapa precisa começar com https://"),
  instagram: z
    .string()
    .trim()
    .transform((s) => s.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, ""))
    .pipe(z.string().regex(/^[A-Za-z0-9._]{0,40}$/, "Use só o nome do perfil, sem espaços.")),
  instagramPastor: z
    .string()
    .trim()
    .transform((s) => s.replace(/^@/, ""))
    .pipe(z.string().regex(/^[A-Za-z0-9._]{0,40}$/, "Use só o nome do perfil, sem espaços.")),
  whatsapp: z
    .string()
    .trim()
    .refine((t) => t === "" || digitosComDdi(t) !== "", "Informe o WhatsApp com DDD, por exemplo (11) 91234-5678.")
    // Guarda só os dígitos com DDI. O "+" fica nos números de fora do Brasil, para não ganharem um 55.
    .transform((t) => (digitosComDdi(t).startsWith("55") || !t.startsWith("+") ? digitosComDdi(t) : `+${digitosComDdi(t)}`)),
  emailContato: z
    .string()
    .trim()
    .max(160)
    .refine((e) => e === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "Este e-mail não parece completo."),
  textoBoasVindas: z.string().trim().min(10, "Escreva uma mensagem de boas-vindas.").max(600, "A mensagem aceita até 600 caracteres."),
  fraseDaCasa: z.string().trim().min(5).max(160),
});

export async function atualizarConfig(ator: Ator | null, entrada: unknown): Promise<Configuracoes> {
  exigirPapelDe(ator, "admin");
  const d = validar(esquemaConfig.partial(), entrada);
  for (const [chave, valor] of Object.entries(d)) {
    if (valor === undefined) continue;
    await q(
      `insert into configuracoes (chave, valor, atualizado_em) values ($1, $2::jsonb, $3)
       on conflict (chave) do update set valor = excluded.valor, atualizado_em = excluded.atualizado_em`,
      [chave, JSON.stringify(valor), new Date()],
    );
  }
  return obterConfig();
}
