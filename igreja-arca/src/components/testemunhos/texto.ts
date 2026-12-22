/** Recortes de uma história para o mural. Sempre palavras da própria pessoa, nunca reescritas. */
export function paragrafos(historia: string): string[] {
  return historia
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** O fim da história, a partir da última frase, até render uma boa chamada. Vazio se só houver frase longa demais. */
export function trechoFinal(historia: string, minimo = 42, maximo = 190): string {
  const ultimo = paragrafos(historia).at(-1) ?? "";
  const frases = ultimo.match(/[^.!?…]+(?:[.!?…]+["”']?|$)\s*/g) ?? [ultimo];
  let trecho = "";
  for (let i = frases.length - 1; i >= 0; i--) {
    const maior = (frases[i] ?? "") + trecho;
    if (maior.trim().length > maximo) break;
    trecho = maior;
    if (trecho.trim().length >= minimo) break;
  }
  return trecho.trim();
}

/** Aspas do próprio texto deixam a chamada confusa entre aspas: aqui viram simples. */
export function entreAspas(trecho: string): string {
  return `“${trecho.replace(/["“”]/g, "'")}”`;
}

export function minutosDeLeitura(historia: string): string {
  const min = Math.max(1, Math.round(historia.split(/\s+/).length / 190));
  return min === 1 ? "1 minuto de leitura" : `${min} minutos de leitura`;
}
