import type { CodigoErro, Resultado } from "@/lib/dominio";
import { arrumarTelefone, digitosComDdi } from "@/lib/telefone";
import { z } from "zod";
import { pt } from "zod/locales";

// Mensagem padrão do zod, para o que não tem texto nosso, também em português.
z.config(pt());

/** Erro esperado, com mensagem pronta para mostrar à pessoa. */
export class ErroApp extends Error {
  constructor(
    public codigo: CodigoErro,
    mensagem: string,
    public campos?: Record<string, string>,
  ) {
    super(mensagem);
    this.name = "ErroApp";
  }
}

export const erros = {
  naoAutenticado: (msg = "Para continuar, entre na sua conta ou crie uma. É rapidinho.") => new ErroApp("nao_autenticado", msg),
  semPermissao: (msg = "Esta área é reservada para a liderança da casa.") => new ErroApp("sem_permissao", msg),
  naoEncontrado: (msg = "Não encontramos o que você procurava. Pode ter sido removido.") => new ErroApp("nao_encontrado", msg),
  invalido: (msg: string, campos?: Record<string, string>) => new ErroApp("invalido", msg, campos),
  conflito: (msg: string) => new ErroApp("conflito", msg),
  limite: (msg = "Muitas tentativas em pouco tempo. Respire, espere alguns minutos e tente de novo.") => new ErroApp("limite", msg),
};

/** O que o PostgreSQL não guarda: o caractere nulo e meio emoji (substituto sem par). Devolve o caminho do campo. */
function textoImpossivel(x: unknown, caminho = ""): string | null {
  if (typeof x === "string") return /\0|\p{Surrogate}/u.test(x) ? caminho || "_" : null;
  if (typeof x !== "object" || x === null) return null;
  for (const [chave, valor] of Object.entries(x)) {
    const aqui = caminho ? `${caminho}.${chave}` : chave;
    if (textoImpossivel(chave)) return caminho || "_";
    const achado = textoImpossivel(valor, aqui);
    if (achado) return achado;
  }
  return null;
}

type Problema = z.core.$ZodIssue;
/** Em "isto ou aquilo", a mensagem útil é a da primeira alternativa, não a genérica da união. */
function mensagemDe(p: Problema): string {
  const dentro = p.code === "invalid_union" ? p.errors[0]?.[0] : undefined;
  return dentro ? mensagemDe(dentro) : p.message;
}

/** Valida a entrada com zod e devolve mensagens por campo em português. */
export function validar<S extends z.ZodType>(esquema: S, entrada: unknown): z.infer<S> {
  const ruim = textoImpossivel(entrada);
  if (ruim) {
    const msg = "Este texto tem um caractere que não conseguimos guardar. Apague e escreva de novo, por favor.";
    throw new ErroApp("invalido", msg, { [ruim]: msg });
  }
  const r = esquema.safeParse(entrada);
  if (r.success) return r.data;
  const campos: Record<string, string> = {};
  for (const issue of r.error.issues) {
    const chave = issue.path.map(String).join(".") || "_";
    if (!campos[chave]) campos[chave] = mensagemDe(issue);
  }
  const primeira = Object.values(campos)[0] ?? "Confira os campos e tente de novo.";
  throw new ErroApp("invalido", Object.keys(campos).length > 1 ? "Alguns campos precisam de atenção. Dá uma olhadinha?" : primeira, campos);
}

export function paraResultado(e: unknown): Extract<Resultado<never>, { ok: false }> {
  if (e instanceof ErroApp) return { ok: false, erro: e.message, codigo: e.codigo, campos: e.campos };
  console.error("[arca] erro inesperado:", e);
  return { ok: false, erro: "Algo não saiu como esperado do nosso lado. Tente de novo em instantes.", codigo: "interno" };
}

// Blocos de validação reutilizados entre domínios (mensagens humanas).
export const v = {
  id: z.string().trim().min(1, "Identificador ausente.").max(80),
  texto: (campo: string, min: number, max: number) =>
    z
      .string({ error: `Conte pra gente: ${campo}.` })
      .trim()
      .min(min, min <= 1 ? `Preencha ${campo}.` : `Escreva um pouco mais (pelo menos ${min} caracteres).`)
      .max(max, `Ficou um pouco longo: ${campo} aceita até ${max} caracteres.`),
  opcional: (max: number) => z.string().trim().max(max, `Este campo aceita até ${max} caracteres.`).optional().default(""),
  telefone: z
    .string({ error: "Informe um telefone com DDD." })
    .trim()
    .refine((t) => digitosComDdi(t) !== "", "Informe um telefone com DDD, por exemplo (11) 91234-5678.")
    .transform(arrumarTelefone),
  email: z
    .string({ error: "Informe o seu e-mail." })
    .trim()
    .toLowerCase()
    .min(1, "Informe o seu e-mail.")
    .max(160, "Este e-mail é longo demais.")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Este e-mail não parece completo. Confere pra gente?"),
  senha: z
    .string({ error: "Crie uma senha." })
    .min(8, "A senha precisa ter pelo menos 8 caracteres.")
    .max(200, "Essa senha é longa demais.")
    .refine((s) => /[A-Za-zÀ-ÿ]/.test(s) && /\d/.test(s), "Use letras e números na senha."),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  inteiro: (min: number, max: number, msg: string) => z.coerce.number({ error: msg }).int(msg).min(min, msg).max(max, msg),
};
