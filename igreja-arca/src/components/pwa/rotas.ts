/** Telas públicas que podem ficar guardadas para uso sem internet. O service worker usa a mesma lista. */
export const TELAS_PUBLICAS: { padrao: RegExp; rotulo: string; /** Conteúdo com id: só é guardado se a página trouxer MARCA_OFFLINE. */ item?: true }[] = [
  { padrao: /^\/$/, rotulo: "Início" },
  { padrao: /^\/cultos$/, rotulo: "Cultos e horários" },
  { padrao: /^\/testemunhos$/, rotulo: "Testemunhos" },
  { padrao: /^\/testemunhos\/(?!novo$)[^/]+$/, rotulo: "Um testemunho que você leu", item: true },
  { padrao: /^\/oracao$/, rotulo: "Oração" },
  { padrao: /^\/avisos$/, rotulo: "Avisos" },
  { padrao: /^\/avisos\/[^/]+$/, rotulo: "Um aviso que você leu", item: true },
  { padrao: /^\/servir$/, rotulo: "Servir" },
  { padrao: /^\/servir\/[^/]+$/, rotulo: "Um ministério que você conheceu", item: true },
  { padrao: /^\/batismo$/, rotulo: "Batismo & Família" },
  { padrao: /^\/organizacao$/, rotulo: "Organização" },
  { padrao: /^\/primeira-vez$/, rotulo: "Primeira vez na Arca" },
  { padrao: /^\/instalar$/, rotulo: "Instale o app" },
  { padrao: /^\/privacidade$/, rotulo: "Privacidade" },
];

/**
 * Autorização explícita para guardar um conteúdo no aparelho. Vai em `metadata.other` das páginas com id,
 * somente quando o conteúdo está publicado. Sem ela (inexistente, em análise, retirado), o service worker não guarda
 * e apaga a cópia que houver.
 */
export const MARCA_OFFLINE = { "arca-offline": "guardar" };

export function telaPublica(caminho: string): boolean {
  return TELAS_PUBLICAS.some((t) => t.padrao.test(caminho));
}
