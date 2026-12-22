"use client";

import { useAgora } from "@/components/ui/ContagemRegressiva";
import { proximaOcorrencia, proximasOcorrencias, proximoEntre, type HorarioRecorrente, type Ocorrencia } from "@/lib/tempo";

/**
 * Próxima data de um culto, recalculada no relógio da pessoa. A tela nunca mostra data vencida,
 * mesmo aberta há dias ou vinda da cópia guardada para uso sem internet.
 */
export function useProxima(culto: HorarioRecorrente, agora: Date | string): Ocorrencia {
  return proximaOcorrencia(culto, new Date(useAgora(agora)));
}

export function useProximas(culto: HorarioRecorrente, agora: Date | string, quantas: number): Ocorrencia[] {
  return proximasOcorrencias(culto, new Date(useAgora(agora)), quantas);
}

export function useProximoEntre<T extends HorarioRecorrente>(cultos: T[], agora: Date | string): { culto: T; ocorrencia: Ocorrencia; ms: number } | null {
  const ms = useAgora(agora);
  const p = proximoEntre(cultos, new Date(ms));
  return p && { ...p, ms };
}
