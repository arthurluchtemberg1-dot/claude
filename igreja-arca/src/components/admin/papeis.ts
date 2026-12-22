import type { Papel } from "@/lib/dominio";

/** O que muda para a pessoa em cada papel, em palavras de todo dia. */
export const O_QUE_FAZ: Record<Papel, string> = {
  visitante: "Está chegando. Confirma presença, pede oração e conta testemunhos.",
  membro: "É da família. Também vê quem está servindo em cada culto.",
  voluntario: "Serve em uma equipe. Recebe escalas e tarefas.",
  lider: "Monta escalas, cuida das tarefas e lê pedidos de oração reservados.",
  admin: "Acesso total: publica, aprova, vê telefones e mexe neste painel.",
};
