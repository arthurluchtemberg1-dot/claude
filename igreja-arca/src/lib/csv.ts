/** CSV para abrir direto no Excel/Planilhas em pt-BR: BOM UTF-8, separador ';'. */
export type CelulaCsv = string | number | boolean | null | undefined | Date;

/** Neutraliza injeção de fórmula: células iniciadas por = + - @ (mesmo após espaços, ou por tab/CR) viram texto. */
export function celulaSegura(valor: CelulaCsv): string {
  if (valor === null || valor === undefined) return "";
  let texto: string;
  if (valor instanceof Date) texto = valor.toISOString();
  else if (typeof valor === "boolean") texto = valor ? "Sim" : "Não";
  else texto = String(valor);
  if (typeof valor !== "number" && /^\s*[=+\-@＝＋－＠]|^[\t\r\n]/.test(texto)) texto = `'${texto}`;
  if (/[";\n\r,]/.test(texto)) texto = `"${texto.replace(/"/g, '""')}"`;
  return texto;
}

export function gerarCsv(cabecalho: string[], linhas: CelulaCsv[][]): string {
  const corpo = [cabecalho, ...linhas].map((l) => l.map(celulaSegura).join(";")).join("\r\n");
  return `\uFEFF${corpo}\r\n`;
}
