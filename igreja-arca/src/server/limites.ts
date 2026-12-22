import "server-only";
import { novoId, q, tx, type Executor } from "@/lib/db";

/**
 * Limite de tentativas. A vaga é reservada ANTES do trabalho caro (hash, consulta), com uma trava por chave:
 * cem pedidos ao mesmo tempo não passam por um limite de oito. Quem acerta devolve a própria vaga.
 *
 * No culto, todo mundo usa o mesmo Wi-Fi. Por isso o limite apertado é por e-mail + aparelho de origem (IP);
 * o limite só por IP e o teto só por e-mail são folgados.
 */
export interface Limite {
  chave: string;
  max: number;
  minutos: number;
}
/** Vagas reservadas: id de cada linha, por chave. */
export type Vagas = Map<string, string>;

/** Quando a hospedagem não informa o IP de um jeito confiável (ver ipDaRequisicao em sessao.ts). */
export const IP_DESCONHECIDO = "desconhecido";

/** Reserva uma vaga em todos os limites, ou em nenhum (null) se algum já estourou. */
export async function reservar(limites: Limite[]): Promise<Vagas | null> {
  const emOrdem = [...limites].sort((a, b) => (a.chave < b.chave ? -1 : 1)); // mesma ordem de travas: sem impasse
  const vagas = await tx(async (e) => {
    const novas: Vagas = new Map();
    for (const l of emOrdem) {
      await e.q("select pg_advisory_xact_lock(hashtextextended($1, 72110526))", [l.chave]);
      const [r] = await e.q<{ n: number }>("select count(*)::int as n from tentativas_login where chave = $1 and criado_em > $2", [l.chave, new Date(Date.now() - l.minutos * 60_000)]);
      if ((r?.n ?? 0) >= l.max) return null;
    }
    for (const l of emOrdem) {
      const id = novoId();
      await e.q("insert into tentativas_login (id, chave, criado_em) values ($1, $2, $3)", [id, l.chave, new Date()]);
      novas.set(l.chave, id);
    }
    return novas;
  });
  // Faxina leve: nada com mais de um dia interessa.
  await q("delete from tentativas_login where criado_em < $1", [new Date(Date.now() - 86_400_000)]);
  return vagas;
}

/** Devolve as vagas reservadas (só a da chave indicada, ou todas). */
export async function devolver(vagas: Vagas, chave?: string): Promise<void> {
  const ids = chave ? [vagas.get(chave)] : [...vagas.values()];
  for (const id of ids) if (id) await q("delete from tentativas_login where id = $1", [id]);
}

// ---------- Chaves ----------

export interface Quem {
  ip: string;
}
/** Sem IP confiável, "o mesmo IP" pode ser a igreja inteira: o limite por IP fica dez vezes maior. */
const folga = (c: Quem) => (c.ip === IP_DESCONHECIDO ? 10 : 1);
/** E-mail não tem espaço, então "tipo:email ip" nunca se confunde com outro e-mail. */
const porEmail = (tipo: string, email: string, c: Quem, max: number, teto: number, minutos: number): Limite[] => [
  { chave: `${tipo}:${email}`, max: teto, minutos },
  // Sem IP, um limite apertado por e-mail deixaria qualquer um bloquear a conta dos outros: vale só o teto.
  ...(c.ip === IP_DESCONHECIDO ? [] : [{ chave: `${tipo}:${email} ${c.ip}`, max, minutos }]),
];

export const limitesDeLogin = (email: string, c: Quem): Limite[] => [...porEmail("login", email, c, 8, 60, 15), { chave: `login-ip:${c.ip}`, max: 150 * folga(c), minutos: 15 }];
export const limitesDeRedefinicao = (email: string, c: Quem): Limite[] => porEmail("redefinir", email, c, 3, 10, 60);
export const limiteDeRedefinicaoPorIp = (c: Quem): Limite => ({ chave: `redefinir-ip:${c.ip}`, max: 60 * folga(c), minutos: 60 });
export const limiteDeSenhaAtual = (usuarioId: string): Limite => ({ chave: `senha:${usuarioId}`, max: 8, minutos: 15 });
/** Quantas vezes, deste IP, o cadastro pode topar com um e-mail que já existe. */
export const limiteDeRepetidos = (c: Quem): Limite => ({ chave: `cadastro-repetido:${c.ip}`, max: 40 * folga(c), minutos: 60 });
export const limitesDeCadastro = (email: string, c: Quem): Limite[] => [...porEmail("cadastro", email, c, 5, 20, 60), { chave: `cadastro-ip:${c.ip}`, max: 150 * folga(c), minutos: 60 }, limiteDeRepetidos(c)];

/** Esquece as tentativas ligadas a uma conta: senha redefinida ou conta excluída. */
export async function esquecerTentativas(e: Executor, email: string, usuarioId: string): Promise<void> {
  for (const tipo of ["login", "redefinir", "cadastro"]) {
    await e.q("delete from tentativas_login where chave = $1 or starts_with(chave, $1 || ' ')", [`${tipo}:${email}`]);
  }
  await e.q("delete from tentativas_login where chave = $1", [limiteDeSenhaAtual(usuarioId).chave]);
}
