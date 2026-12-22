import { partesSP } from "./tempo";

/**
 * Versículos do dia. Para não reproduzir traduções protegidas por direitos autorais,
 * os textos abaixo são PARÁFRASES LIVRES escritas para este app, sempre identificadas
 * como tal na interface. A liderança pode trocar por uma tradução licenciada.
 */
export interface Versiculo {
  texto: string;
  referencia: string;
  /** Sempre exibido junto da referência. */
  fonte: "paráfrase livre";
}

const LISTA: [string, string][] = [
  ["O Senhor é quem cuida de mim como um pastor; por isso, nada vai me faltar.", "Salmos 23.1"],
  ["Venham a mim todos vocês que estão cansados de carregar peso, e eu darei descanso.", "Mateus 11.28"],
  ["Deus faz o solitário morar em família.", "Salmos 68.6"],
  ["Quem está unido a Cristo é uma nova pessoa: o que era velho ficou para trás, e tudo se fez novo.", "2 Coríntios 5.17"],
  ["Como é bom e agradável quando os irmãos vivem juntos, em união.", "Salmos 133.1"],
  ["Entreguem a Deus toda a ansiedade de vocês, porque ele cuida de cada um.", "1 Pedro 5.7"],
  ["Não tenha medo, porque eu estou com você; não se assuste, porque eu sou o seu Deus. Eu fortaleço você e ajudo você.", "Isaías 41.10"],
  ["Vocês já não são estrangeiros nem visitantes: são da família de Deus.", "Efésios 2.19"],
  ["O amor do Senhor não acaba e a sua misericórdia não tem fim; ela se renova a cada manhã.", "Lamentações 3.22-23"],
  ["Onde dois ou três estiverem reunidos em meu nome, ali eu estou no meio deles.", "Mateus 18.20"],
  ["Eu e a minha casa serviremos ao Senhor.", "Josué 24.15"],
  ["Peçam e vocês receberão; procurem e encontrarão; batam e a porta será aberta.", "Mateus 7.7"],
  ["Deus é o nosso refúgio e a nossa força, socorro que não falha na hora da angústia.", "Salmos 46.1"],
  ["Levem as cargas uns dos outros, e assim vocês cumprem a lei de Cristo.", "Gálatas 6.2"],
  ["Alegrei-me quando me disseram: vamos à casa do Senhor.", "Salmos 122.1"],
  ["Aquele que começou a boa obra em vocês vai completá-la até o dia de Cristo Jesus.", "Filipenses 1.6"],
  ["Confie no Senhor de todo o coração e não se apoie no seu próprio entendimento.", "Provérbios 3.5"],
  ["Orem uns pelos outros para serem curados. A oração de quem anda com Deus tem muita força.", "Tiago 5.16"],
  ["O Senhor está perto dos que têm o coração quebrado e salva os que estão abatidos.", "Salmos 34.18"],
  ["Nisto todos saberão que vocês são meus discípulos: se tiverem amor uns pelos outros.", "João 13.35"],
  ["Tudo posso naquele que me fortalece.", "Filipenses 4.13"],
  ["Cada um sirva aos outros com o dom que recebeu, cuidando bem da graça de Deus.", "1 Pedro 4.10"],
  ["Quem crer e for batizado será salvo.", "Marcos 16.16"],
  ["O choro pode durar uma noite inteira, mas a alegria chega pela manhã.", "Salmos 30.5"],
  ["Eu sei os planos que tenho para vocês, diz o Senhor: planos de paz, para dar um futuro e uma esperança.", "Jeremias 29.11"],
  ["Deixem as crianças virem a mim e não as impeçam, porque o Reino de Deus é de quem é como elas.", "Marcos 10.14"],
  ["Eles perseveravam no ensino dos apóstolos, na comunhão, no partir do pão e nas orações.", "Atos 2.42"],
  ["Se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar e nos purificar.", "1 João 1.9"],
  ["Melhor é um dia na tua casa do que mil em qualquer outro lugar.", "Salmos 84.10"],
  ["Sejam fortes e corajosos. O Senhor, o seu Deus, vai com vocês; ele não os deixará nem os abandonará.", "Deuteronômio 31.6"],
  ["De madrugada, ainda escuro, Jesus se levantou, saiu e foi para um lugar deserto, e ali orava.", "Marcos 1.35"],
];

export const VERSICULOS: Versiculo[] = LISTA.map(([texto, referencia]) => ({ texto, referencia, fonte: "paráfrase livre" }));

/** Mesmo versículo para todo mundo no mesmo dia (dia de São Paulo). */
export function versiculoDoDia(agora: Date = new Date()): Versiculo {
  const p = partesSP(agora);
  const diaDoAno = Math.floor((Date.UTC(p.ano, p.mes - 1, p.dia) - Date.UTC(p.ano, 0, 0)) / 86_400_000);
  return VERSICULOS[(diaDoAno + p.ano) % VERSICULOS.length] ?? VERSICULOS[0]!;
}
