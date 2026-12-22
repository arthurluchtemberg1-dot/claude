/**
 * Fotos reais da Igreja Arca. Os arquivos saem de scripts/recursos/fotos.py.
 * Todas são verticais (1080x1920). Em faixas largas, use posicao.desktop.
 */
export interface Foto {
  /** WebP de 1080px. */
  src: string;
  /** WebP em 480, 720 e 1080px, pronto para <img srcSet> ou <source>. */
  srcSet: string;
  /** JPG para navegadores sem WebP. */
  jpg: string;
  alt: string;
  largura: number;
  altura: number;
  /** object-position: mobile para retrato/quadrado, desktop para faixas largas. */
  /** topo: cabeçalho imersivo, com o rosto acima do título. */
  posicao: { mobile: string; desktop: string; topo: string };
  /** Aproxima o corte em retrato quando há gente demais para caber em um arco: escala e ponto fixo. */
  zoom?: { escala: number; centro: string };
}

function foto(
  arquivo: string,
  alt: string,
  mobile: string,
  desktop: string,
  topo: string,
  zoom?: Foto["zoom"],
): Foto {
  const base = `/img/${arquivo}`;
  return {
    src: `${base}-1080.webp`,
    srcSet: [480, 720, 1080].map((l) => `${base}-${l}.webp ${l}w`).join(", "),
    jpg: `${base}.jpg`,
    alt,
    largura: 1080,
    altura: 1920,
    posicao: { mobile, desktop, topo },
    zoom,
  };
}

export const fotos = {
  hero: foto(
    "01-hero-adoracao-bracos-abertos",
    "Homem visto de costas, de braços abertos em adoração, com um leão estampado na camiseta",
    "45% 58%",
    "50% 52%",
    "50% 42%",
  ),
  louvor: foto(
    "02-louvor-cantoras",
    "Duas mulheres cantando ao microfone no louvor, uma delas com o braço erguido",
    "0% 26%",
    "50% 10%",
    "50% 0%",
    { escala: 1.6, centro: "6% 30%" },
  ),
  igreja: foto(
    "03-igreja-adorando",
    "Mulher de olhos fechados e mãos abertas adorando no meio da igreja",
    "52% 45%",
    "50% 36%",
    "50% 28%",
  ),
  joelhos: foto(
    "04-oracao-de-joelhos",
    "Homem de joelhos, cabeça baixa e mãos abertas em oração",
    "50% 55%",
    "50% 31%",
    "50% 20%",
  ),
  voz: foto(
    "05-louvor-voz",
    "Mulher cantando ao microfone com a mão levantada, diante de um arco de céu claro",
    "55% 58%",
    "50% 44%",
    "50% 52%",
  ),
  maosOracao: foto(
    "06-maos-levantadas-oracao",
    "Pessoas lado a lado orando com as mãos levantadas",
    "62% 25%",
    "50% 22%",
    "50% 26%",
  ),
  familia: foto(
    "07-familia-igreja",
    "Pessoas de várias gerações em pé, juntas, orando durante o culto",
    "50% 28%",
    "50% 26%",
    "50% 20%",
  ),
  comunhao: foto(
    "08-maos-levantadas-comunhao",
    "Pessoas orando próximas umas das outras, com as mãos estendidas",
    "45% 38%",
    "50% 36%",
    "50% 40%",
  ),
  alegria: foto(
    "09-alegria-adoracao",
    "Homem sorrindo, com a mão no peito e o braço aberto em adoração",
    "45% 30%",
    "50% 24%",
    "50% 24%",
  ),
} as const satisfies Record<string, Foto>;

export type NomeFoto = keyof typeof fotos;

/**
 * Distribui as fotos entre os lugares de uma tela sem repetir. Cada lugar diz do que gosta, em ordem;
 * fica com a primeira que ainda não apareceu.
 */
export function semRepetir<L extends string>(jaUsadas: readonly NomeFoto[], lugares: Record<L, readonly NomeFoto[]>): Record<L, NomeFoto> {
  const usadas = new Set<NomeFoto>(jaUsadas);
  const saida = {} as Record<L, NomeFoto>;
  for (const [lugar, gostos] of Object.entries(lugares) as [L, readonly NomeFoto[]][]) {
    const escolhida = gostos.find((f) => !usadas.has(f)) ?? (Object.keys(fotos) as NomeFoto[]).find((f) => !usadas.has(f)) ?? gostos[0]!;
    usadas.add(escolhida);
    saida[lugar] = escolhida;
  }
  return saida;
}

/** Vídeo do hero, montado com as fotos acima (mudo, 15s, em loop). O de computador é desfocado de propósito: serve de ambiente. */
export const videoHero = {
  mobile: {
    src: "/video/10-video-hero-culto-15s.mp4",
    poster: "/img/10-video-hero-poster.webp",
    posterJpg: "/img/10-video-hero-poster.jpg",
    largura: 720,
    altura: 960,
  },
  desktop: {
    src: "/video/10-video-hero-culto-15s-desktop.mp4",
    poster: "/img/10-video-hero-poster-desktop.webp",
    posterJpg: "/img/10-video-hero-poster-desktop.jpg",
    largura: 1280,
    altura: 720,
  },
} as const;

export const imagemCompartilhamento = {
  src: "/img/og-igreja-arca.jpg",
  largura: 1200,
  altura: 630,
  alt: "Logo da Igreja Arca, homem de braços abertos em adoração e a frase: Arca é casa, Arca é família, um lugar para pertencer.",
} as const;
