import { haQuantoTempo } from "@/lib/tempo";

export { linkWhatsapp } from "@/lib/telefone";

/** Para o meio de uma frase: "há 2 dias", "ontem" ou "em 13 de novembro de 2026". */
export function desde(instante: Date | string, agora: Date) {
  const t = haQuantoTempo(instante, agora);
  return /^\d/.test(t) ? `em ${t}` : t;
}

export function plural(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}
