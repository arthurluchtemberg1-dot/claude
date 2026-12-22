import {
  LOGO_CAMINHO,
  LOGO_VIEWBOX,
  SIMBOLO_CAMINHO,
  SIMBOLO_VIEWBOX,
} from "./caminhos";

/** "clara" para fundos escuros ou fotos; "escura" para bege e branco. */
export type VarianteLogo = "clara" | "escura";

export interface LogoProps {
  variante?: VarianteLogo;
  className?: string;
  /** Texto lido por leitores de tela. */
  titulo?: string;
  /** Use quando o nome da igreja já aparece em texto ao lado. */
  decorativa?: boolean;
}

const CORES: Record<VarianteLogo, string> = {
  clara: "#FAF6EF",
  escura: "#2B1D12",
};

function Marca({
  variante = "escura",
  className,
  titulo = "Igreja Arca",
  decorativa = false,
  viewBox,
  caminho,
}: LogoProps & { viewBox: string; caminho: string }) {
  const acessibilidade = decorativa
    ? ({ "aria-hidden": true } as const)
    : ({ role: "img", "aria-label": titulo } as const);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      className={className}
      focusable="false"
      {...acessibilidade}
    >
      <path d={caminho} fill={CORES[variante]} />
    </svg>
  );
}

/** Logo completa. Abaixo de uns 88px de largura, prefira o LogoSimbolo. */
export function Logo(props: LogoProps) {
  return <Marca {...props} viewBox={LOGO_VIEWBOX} caminho={LOGO_CAMINHO} />;
}

/** Só o "A" da escrita dentro do círculo, para espaços pequenos (a partir de 24px). */
export function LogoSimbolo(props: LogoProps) {
  return (
    <Marca {...props} viewBox={SIMBOLO_VIEWBOX} caminho={SIMBOLO_CAMINHO} />
  );
}

export default Logo;
