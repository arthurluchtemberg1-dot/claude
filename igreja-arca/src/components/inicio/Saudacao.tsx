"use client";

import { useAgora } from "@/components/ui/ContagemRegressiva";
import { saudacaoPorHorario } from "@/lib/tempo";

/** "Boa noite, Maria." conforme o relógio de São Paulo. */
export function Saudacao({ nome, agora }: { nome: string | null; agora: Date }) {
  const oi = saudacaoPorHorario(new Date(useAgora(agora)));
  return <>{nome ? `${oi}, ${nome}.` : `${oi}.`}</>;
}
