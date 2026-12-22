import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoSimbolo } from "@/components/marca/Logo";
import { Foto } from "@/components/ui/Foto";
import type { NomeFoto } from "@/lib/fotos";

export interface MolduraContaProps {
  foto: NomeFoto;
  titulo: ReactNode;
  texto?: ReactNode;
  /** Logo abaixo do título, antes do formulário. */
  antes?: ReactNode;
  children: ReactNode;
}

/**
 * Telas de conta. Celular: a foto no alto e o formulário subindo como um arco.
 * Desktop: formulário à esquerda e a foto num grande arco apoiado no chão da página.
 */
export function MolduraConta({ foto, titulo, texto, antes, children }: MolduraContaProps) {
  return (
    <main id="conteudo" tabIndex={-1} className="relative min-h-dvh outline-none lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between px-[clamp(1rem,4.5vw,3rem)] max-lg:text-creme lg:h-24">
        <Link href="/" aria-label="Igreja Arca, ir para o início" className="flex min-h-11 items-center gap-2.5 rounded-xl pr-2 max-lg:focus-visible:outline-bege">
          <LogoSimbolo variante="clara" decorativa className="h-9 lg:hidden" />
          <LogoSimbolo variante="escura" decorativa className="hidden h-12 lg:block" />
          <span className="text-[1.0625rem] font-bold tracking-[-0.03em] lg:text-lg">Igreja Arca</span>
        </Link>
        <Link href="/" className="flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold max-lg:focus-visible:outline-bege lg:hidden">
          <ArrowLeft aria-hidden className="size-5" />
          Início
        </Link>
      </div>

      <div className="relative h-[30svh] min-h-52 md:h-[44svh] overflow-hidden bg-profundo lg:order-2 lg:h-auto lg:bg-transparent">
        <div className="arco-caixa size-full lg:sticky lg:top-0 lg:h-dvh lg:pl-6 lg:pr-[clamp(1.5rem,4vw,4.5rem)] lg:pt-14">
          <div className="relative size-full overflow-hidden lg:rounded-t-[50vw]">
            <Foto foto={foto} corte="topo" prioridade tamanhos="(min-width: 64rem) 46vw, 100vw" className="lg:object-[var(--pos-m)]!" />
            <span aria-hidden className="absolute inset-0 bg-linear-to-b from-preto/65 via-preto/10 to-profundo/30 lg:from-transparent lg:to-profundo/25" />
          </div>
        </div>
      </div>

      <div className="arco-baixo-reto relative -mt-12 bg-creme px-[clamp(1.125rem,4.5vw,3rem)] pb-14 pt-14 lg:order-1 lg:mt-0 lg:flex lg:items-center lg:rounded-none lg:pb-20 lg:pt-32">
        <div className="mx-auto w-full max-w-[33rem]">
          <h1 className="text-titulo text-marrom">{titulo}</h1>
          {texto && <div className="mt-3.5 text-guia text-suave">{texto}</div>}
          {antes && <div className="mt-5">{antes}</div>}
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </main>
  );
}
