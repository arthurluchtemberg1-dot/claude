import type { ComponentProps, ElementType, ReactNode } from "react";
import { cx } from "./cx";

export interface CardProps {
  /** branco: padrão. bege: destaque suave. contorno: sem fundo. escuro: marrom profundo. */
  tom?: "branco" | "bege" | "contorno" | "escuro";
  /** reto: cantos de 24px. arco: topo em arco abatido (deixe o conteúdo respirar no alto). */
  forma?: "reto" | "arco";
  /** Remove o espaço interno (para fotos que encostam na borda). */
  semRespiro?: boolean;
  /** Levanta no toque/hover. Use só quando o card inteiro leva a algum lugar. */
  interativo?: boolean;
  como?: ElementType;
  className?: string;
  children: ReactNode;
}

const TONS = {
  branco: "bg-branco shadow-suave",
  bege: "bg-bege",
  contorno: "border-[1.5px] border-areia",
  escuro: "tom-escuro bg-profundo shadow-alta",
} as const;

export function Card({ tom = "branco", forma = "reto", semRespiro, interativo, como: Como = "div", className, children, ...resto }: CardProps & Omit<ComponentProps<"div">, keyof CardProps>) {
  return (
    <Como
      className={cx(
        "relative overflow-hidden",
        forma === "arco" ? "arco-baixo" : "rounded-cartao",
        TONS[tom],
        !semRespiro && (forma === "arco" ? "px-5 pb-6 pt-11 sm:px-7 sm:pb-8 sm:pt-14" : "p-5 sm:p-7"),
        interativo && "transition-[transform,box-shadow] duration-300 ease-casa hover:-translate-y-1 hover:shadow-alta active:translate-y-0 active:scale-[0.99]",
        className,
      )}
      {...resto}
    >
      {children}
    </Como>
  );
}
