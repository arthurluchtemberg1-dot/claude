import { haQuantoTempo } from "@/lib/tempo";

/** Link do WhatsApp para falar com alguém da casa. Sem DDI, assume Brasil (55). null quando não há telefone. */
export function linkWhatsapp(telefone: string, mensagem?: string): string | null {
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length < 10) return null;
  const numero = telefone.trim().startsWith("+") || digitos.length > 11 ? digitos : `55${digitos}`;
  return `https://wa.me/${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
}

/** Como a liderança digita → como guardamos (55 + DDD + número). */
export function comDdi(telefone: string): string {
  const digitos = telefone.replace(/\D/g, "");
  if (telefone.trim().startsWith("+")) return digitos;
  return digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : digitos;
}

/** Para o meio de uma frase: "há 2 dias", "ontem" ou "em 13 de novembro de 2026". */
export function desde(instante: Date | string, agora: Date) {
  const t = haQuantoTempo(instante, agora);
  return /^\d/.test(t) ? `em ${t}` : t;
}

export function plural(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}
