import type { Aviso } from "@/server/avisos";
import type { Encontro } from "./ConfirmarEncontro";
import { maiuscula, quandoPorExtenso } from "./quando";

/** Só o que o botão precisa atravessa para o navegador. */
export function paraEncontro(a: Aviso, agora: Date): Encontro {
  return { id: a.id, titulo: a.titulo, euVou: a.euVou, acompanhantes: a.meusAcompanhantes, total: a.totalInteressados, quando: a.eventoEm ? maiuscula(quandoPorExtenso(a.eventoEm, null, agora)) : "" };
}
