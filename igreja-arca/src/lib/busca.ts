const COM = "áàâãäéèêëíìîïóòôõöúùûüçñ";
const SEM = "aaaaaeeeeiiiiooooouuuucn";

/** Texto minúsculo e sem acento, para buscas ("oração" encontra "oracao"). */
export function normalizar(texto: string): string {
  return texto.toLowerCase().replace(/./gu, (c) => {
    const i = COM.indexOf(c);
    return i >= 0 ? (SEM[i] ?? c) : c;
  });
}
/** A mesma normalização em SQL. `expressao` é sempre código nosso, nunca entrada da pessoa. */
export function sqlNormalizado(expressao: string): string {
  return `translate(lower(${expressao}), '${COM}', '${SEM}')`;
}
/** Parâmetro para `like`, com os curingas da pessoa neutralizados. */
export function padraoBusca(texto: string): string {
  return `%${normalizar(texto.trim().slice(0, 80)).replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}
