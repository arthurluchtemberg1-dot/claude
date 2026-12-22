/**
 * Só dígitos, com DDI: "(011) 91234-5678" → "5511912345678". "" quando não dá para ligar.
 * Aceita o zero da ligação interurbana, a operadora ("0 15 11 ...") e o "00" internacional.
 * Sem "+" nem DDI, assume Brasil.
 */
export function digitosComDdi(telefone: string): string {
  const internacional = telefone.trim().startsWith("+");
  const digitos = telefone.replace(/\D/g, "");
  let d = digitos.replace(/^0+/, "");
  if (d.startsWith("550")) d = `55${d.slice(2).replace(/^0+/, "")}`; // +55 (011) ...
  if (internacional) return d.length >= 10 && d.length <= 15 ? d : "";
  if (/^0[1-9]/.test(digitos) && !d.startsWith("55") && (d.length === 12 || d.length === 13)) d = d.slice(2); // operadora
  if (d.length === 10 || d.length === 11) return `55${d}`;
  return d.length === 12 || d.length === 13 ? d : "";
}

/** Como guardamos: do jeito que a pessoa escreveu, a não ser quando há zeros sobrando antes do DDD. */
export function arrumarTelefone(telefone: string): string {
  const t = telefone.trim();
  const d = digitosComDdi(t);
  const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(d);
  const sobra = /^0/.test(t.replace(/\D/g, "")) || /^\+?\s*55\D*0/.test(t);
  return sobra && m ? `(${m[1]}) ${m[2]}-${m[3]}` : t;
}

/** Link do WhatsApp, ou null sem um número que funcione. */
export function linkWhatsapp(telefone: string, mensagem?: string): string | null {
  const numero = digitosComDdi(telefone);
  return numero ? `https://wa.me/${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}` : null;
}
