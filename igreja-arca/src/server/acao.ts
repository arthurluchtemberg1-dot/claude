import "server-only";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { Resultado } from "@/lib/dominio";
import type { Ator } from "./auth";
import { paraResultado } from "./erros";
import { atorAtual, exigirMesmaOrigem } from "./sessao";

type Mensagem<T> = string | ((dados: T) => string);

/**
 * Casca comum das server actions: confere a origem, descobre quem é a pessoa pelo cookie,
 * executa e devolve um Resultado. Atualiza as telas, a não ser que `atualizar` seja false.
 */
export async function executar<T>(
  fn: (ator: Ator | null) => Promise<T>,
  mensagem?: Mensagem<T>,
  opcoes: { atualizar?: boolean } = {},
): Promise<Resultado<T>> {
  try {
    await exigirMesmaOrigem();
    const dados = await fn(await atorAtual());
    if (opcoes.atualizar !== false) revalidatePath("/", "layout");
    return { ok: true, dados, mensagem: typeof mensagem === "function" ? mensagem(dados) : mensagem };
  } catch (e) {
    unstable_rethrow(e);
    return paraResultado(e);
  }
}
