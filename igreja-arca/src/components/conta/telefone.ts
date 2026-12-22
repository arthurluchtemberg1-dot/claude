/** "11912345678" → "(11) 91234-5678". Com DDI (+55...) deixa como a pessoa digitou. */
export function formatarTelefone(valor: string): string {
  if (valor.trim().startsWith("+")) return valor;
  const d = valor.replace(/\D/g, "").replace(/^0+/, ""); // o zero antes do DDD não faz falta
  if (d.length > 11 || d.length < 3) return valor;
  const meio = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}${d.length > meio ? `-${d.slice(meio)}` : ""}`;
}
