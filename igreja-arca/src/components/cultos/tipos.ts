import type { HorarioRecorrente } from "@/lib/tempo";

/** O mínimo de um culto que as telas interativas precisam. */
export interface CultoNaTela extends HorarioRecorrente {
  id: string;
  nome: string;
}

/** Uma presença confirmada, só com o que a tela mostra. */
export interface PresencaNaTela {
  data: string;
  acompanhantes: number;
  criancas: number;
}

export function paraTela(c: CultoNaTela): CultoNaTela {
  return { id: c.id, nome: c.nome, diaSemana: c.diaSemana, hora: c.hora, duracaoMin: c.duracaoMin };
}

/** "Você e mais 3 pessoas, sendo 1 criança" */
export function descreverGrupo(p: { acompanhantes: number; criancas: number }): string {
  if (p.acompanhantes === 0) return "Só você, por enquanto";
  const gente = `Você e mais ${p.acompanhantes} ${p.acompanhantes === 1 ? "pessoa" : "pessoas"}`;
  if (p.criancas === 0) return gente;
  if (p.criancas === p.acompanhantes) return `Você e ${p.criancas} ${p.criancas === 1 ? "criança" : "crianças"}`;
  return `${gente}, sendo ${p.criancas} ${p.criancas === 1 ? "criança" : "crianças"}`;
}
