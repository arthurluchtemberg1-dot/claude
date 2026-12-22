import type { LucideIcon } from "lucide-react";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export type VarianteBotao = "primario" | "claro" | "suave" | "contorno" | "texto" | "perigo";
export type TamanhoBotao = "pequeno" | "medio" | "grande";

export interface AparenciaBotao {
  /** primario: ação principal no claro. claro: ação principal sobre foto/escuro. */
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  icone?: LucideIcon;
  iconeDepois?: LucideIcon;
  /** Ocupa toda a largura. */
  largo?: boolean;
}

const VARIANTES: Record<VarianteBotao, string> = {
  primario: "bg-marrom text-creme hover:bg-profundo shadow-suave",
  claro: "bg-creme text-profundo hover:bg-bege",
  suave: "bg-bege text-profundo hover:bg-areia",
  contorno: "border-[1.5px] border-current bg-transparent hover:bg-areia/25",
  texto: "bg-transparent underline decoration-dourado decoration-2 underline-offset-[6px] hover:decoration-current",
  perigo: "border-[1.5px] border-alerta bg-transparent text-alerta hover:bg-alerta hover:text-creme",
};
const TAMANHOS: Record<TamanhoBotao, string> = {
  pequeno: "min-h-11 px-4 py-2 text-[0.9375rem] gap-2",
  medio: "min-h-12 px-6 py-2.5 text-base gap-2.5",
  grande: "min-h-14 px-7 py-3.5 text-[1.0625rem] gap-3",
};

export function classesBotao({ variante = "primario", tamanho = "medio", largo }: AparenciaBotao = {}): string {
  return cx(
    "inline-flex items-center justify-center rounded-full text-center font-semibold leading-tight tracking-[-0.01em]",
    "transition-[background-color,color,border-color,transform] duration-200 ease-casa active:scale-[0.975]",
    "disabled:opacity-60 disabled:active:scale-100",
    VARIANTES[variante],
    TAMANHOS[tamanho],
    variante === "texto" && "px-1!",
    largo && "w-full",
  );
}

function Miolo({ icone: Icone, iconeDepois: Depois, carregando, children }: AparenciaBotao & { carregando?: boolean; children: ReactNode }) {
  return (
    <>
      {carregando ? (
        <LoaderCircle aria-hidden className="size-5 shrink-0 animate-girar" />
      ) : (
        Icone && <Icone aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />
      )}
      <span>{children}</span>
      {Depois && !carregando && <Depois aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />}
    </>
  );
}

export type BotaoProps = AparenciaBotao & ComponentProps<"button"> & { carregando?: boolean };

export function Botao({ variante, tamanho, icone, iconeDepois, largo, carregando, className, children, type = "button", disabled, ...resto }: BotaoProps) {
  return (
    <button
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={cx(classesBotao({ variante, tamanho, largo }), className)}
      {...resto}
    >
      <Miolo icone={icone} iconeDepois={iconeDepois} carregando={carregando}>
        {children}
      </Miolo>
    </button>
  );
}

export type LinkBotaoProps = AparenciaBotao & Omit<ComponentProps<typeof Link>, "href"> & { href: string; externo?: boolean };

/** Mesma aparência do Botao, para navegar. `externo` abre em nova aba com segurança. */
export function LinkBotao({ variante, tamanho, icone, iconeDepois, largo, externo, className, children, href, ...resto }: LinkBotaoProps) {
  const classes = cx(classesBotao({ variante, tamanho, largo }), className);
  const miolo = (
    <Miolo icone={icone} iconeDepois={iconeDepois}>
      {children as ReactNode}
      {externo && <span className="sr-only"> (abre em outra janela)</span>}
    </Miolo>
  );
  if (externo) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {miolo}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...resto}>
      {miolo}
    </Link>
  );
}

/** Só ícone, com nome acessível obrigatório. Área de toque de 44px ou mais. */
export function BotaoIcone({ icone: Icone, rotulo, className, type = "button", ...resto }: ComponentProps<"button"> & { icone: LucideIcon; rotulo: string }) {
  return (
    <button
      type={type}
      aria-label={rotulo}
      title={rotulo}
      className={cx("inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-areia/30", className)}
      {...resto}
    >
      <Icone aria-hidden className="size-[1.375rem]" strokeWidth={1.8} />
    </button>
  );
}
