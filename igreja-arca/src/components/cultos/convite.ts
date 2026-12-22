import { formatarHora, quandoRelativo } from "@/lib/tempo";
import type { CultoNaTela } from "./tipos";

const quando = (data: string, agora: Date) => {
  const q = quandoRelativo(data, agora);
  if (q === "hoje" || q === "amanhã") return q;
  if (/^\d/.test(q)) return `no dia ${q}`;
  return `${q === "domingo" || q === "sábado" ? "no" : "na"} ${q}`;
};

/** Convite pessoal, do jeito que a gente escreve no WhatsApp. O link entra depois. */
export function textoConvite(culto: CultoNaTela, data: string, agora: Date): string {
  return `Oi! Vai ter ${culto.nome} na Igreja Arca ${quando(data, agora)}, às ${formatarHora(culto.hora)}, e eu lembrei de você. Vem comigo? Pode vir do jeito que você está, tem lugar guardado.`;
}
