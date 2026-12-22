import type { CSSProperties, ReactNode } from "react";
import { fotos, type Foto as DadosFoto, type NomeFoto } from "@/lib/fotos";
import { cx } from "./cx";

export interface FotoProps {
  /** Nome em src/lib/fotos.ts ou o próprio objeto. */
  foto: NomeFoto | DadosFoto;
  /** retrato: caixas verticais/quadradas. faixa: caixas largas. auto: retrato no celular, faixa a partir de 768px. topo: cabeçalho imersivo. */
  corte?: "retrato" | "faixa" | "auto" | "topo";
  /** `sizes` do <img>. Ex.: "(min-width: 64rem) 40vw, 100vw". */
  tamanhos?: string;
  /** Só para a foto principal, acima da dobra. */
  prioridade?: boolean;
  /** Foto decorativa: some para leitores de tela. */
  decorativa?: boolean;
  /** object-position manual, quando o corte padrão não servir. */
  posicao?: string;
  className?: string;
}

/** Foto da Arca que preenche a caixa do pai (o pai define tamanho e forma). */
export function Foto({ foto, corte = "retrato", tamanhos = "100vw", prioridade, decorativa, posicao, className }: FotoProps) {
  const f: DadosFoto = typeof foto === "string" ? fotos[foto] : foto;
  const mobile = posicao ?? (corte === "topo" ? f.posicao.topo : corte === "faixa" ? f.posicao.desktop : f.posicao.mobile);
  const desktop = posicao ?? (corte === "topo" ? f.posicao.topo : corte === "retrato" ? f.posicao.mobile : f.posicao.desktop);
  const zoom = corte === "retrato" && !posicao ? f.zoom : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- já temos WebP em três tamanhos prontos em public/img
    <img
      src={f.src}
      srcSet={f.srcSet}
      sizes={tamanhos}
      width={f.largura}
      height={f.altura}
      alt={decorativa ? "" : f.alt}
      loading={prioridade ? "eager" : "lazy"}
      fetchPriority={prioridade ? "high" : undefined}
      decoding={prioridade ? "sync" : "async"}
      style={{ "--pos-m": mobile, "--pos-d": desktop, ...(zoom && { transform: `scale(${zoom.escala})`, transformOrigin: zoom.centro }) } as CSSProperties}
      className={cx("size-full object-cover object-[var(--pos-m)] md:object-[var(--pos-d)]", className)}
    />
  );
}

export type FormaFoto = "arco" | "arco-baixo" | "janela" | "livre";

export interface FotoArcoProps extends FotoProps {
  /** arco: semicírculo pleno (bom em retrato). arco-baixo: topo abatido (bom em faixas). janela: arco com fio duplo em volta, como uma porta. livre: cantos de 24px. */
  forma?: FormaFoto;
  /** Proporção da caixa, ex.: "4/5", "3/4", "16/9". */
  proporcao?: string;
  /** Véu marrom de baixo para cima, para texto claro sobre a foto. */
  veu?: boolean;
  /** Conteúdo sobre a foto, alinhado embaixo. Combine com `veu`. */
  children?: ReactNode;
  /** Classes da caixa externa (largura, posição). */
  classeCaixa?: string;
}

export function FotoArco({ forma = "arco", proporcao = "4/5", veu, children, classeCaixa, className, ...foto }: FotoArcoProps) {
  const recorte = forma === "arco" || forma === "janela" ? "arco" : forma === "arco-baixo" ? "arco-baixo" : "rounded-cartao";
  return (
    <div className={cx("arco-caixa relative", classeCaixa)}>
      {forma === "janela" && <span aria-hidden className="arco pointer-events-none absolute -inset-2.5 border-[1.5px] border-dourado/70 [--pe-do-arco:2.1rem] sm:-inset-4 sm:[--pe-do-arco:2.4rem]" style={{ borderTopLeftRadius: "calc(50cqw + 1rem)", borderTopRightRadius: "calc(50cqw + 1rem)" }} />}
      <div className={cx("relative isolate overflow-hidden bg-areia", recorte)} style={{ aspectRatio: proporcao }}>
        <Foto className={cx("absolute inset-0", className)} {...foto} />
        {veu && <span aria-hidden className="absolute inset-0 bg-linear-to-t from-profundo from-12% via-profundo/80 via-45% to-transparent to-85%" />}
        {children && <div className={cx("absolute inset-x-0 bottom-0 p-5 sm:p-7", veu && "tom-escuro")}>{children}</div>}
      </div>
    </div>
  );
}
