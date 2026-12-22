import type { ReactNode } from "react";
import type { NomeFoto } from "@/lib/fotos";
import { cx } from "./cx";
import { Foto, FotoArco } from "./Foto";
import { Recipiente } from "./Texto";

interface Base {
  titulo: ReactNode;
  texto?: ReactNode;
  /** Botões. No imersivo use variante "claro" e "contorno". */
  acoes?: ReactNode;
  /** Conteúdo extra abaixo das ações (contagem, busca, filtros). */
  children?: ReactNode;
}

export type CabecalhoPaginaProps =
  | (Base & {
      /** imersivo: foto ocupando a tela, texto embaixo, barra do topo transparente. */
      forma: "imersivo";
      foto: NomeFoto;
      altura?: "alta" | "media";
    })
  | (Base & {
      /** portal: texto de um lado, foto em arco do outro. No celular a foto vem primeiro. */
      forma: "portal";
      foto: NomeFoto;
      /** Foto à esquerda no desktop. */
      invertido?: boolean;
    })
  | (Base & {
      /** soleira: faixa marrom que termina em arco, sem foto. */
      forma: "soleira";
    })
  | (Base & {
      /** simples: título no creme, para listas e telas de trabalho. */
      forma: "simples";
    })
  | (Base & {
      /** trio: título centralizado acima de três fotos em arco. */
      forma: "trio";
      fotos: readonly [NomeFoto, NomeFoto, NomeFoto];
    });

function Bloco({ titulo, texto, acoes, children, classeTitulo, centro, sobreFoto }: Base & { classeTitulo: string; centro?: boolean; sobreFoto?: boolean }) {
  return (
    <>
      <h1 className={classeTitulo}>{titulo}</h1>
      {texto && <div className={cx("mt-5 max-w-[46ch] text-guia", sobreFoto ? "font-medium" : "text-suave", centro && "mx-auto text-balance")}>{texto}</div>}
      {acoes && <div className={cx("mt-8 flex flex-wrap gap-3", centro && "justify-center")}>{acoes}</div>}
      {children && <div className="mt-9">{children}</div>}
    </>
  );
}

export function CabecalhoPagina(p: CabecalhoPaginaProps) {
  const base: Base = { titulo: p.titulo, texto: p.texto, acoes: p.acoes, children: p.children };

  if (p.forma === "imersivo") {
    return (
      <header data-topo="escuro" className={cx("tom-escuro relative isolate flex items-end overflow-hidden bg-profundo lg:items-center", p.altura === "media" ? "lg:min-h-[74svh]" : "min-h-[92svh]")}>
        {/* No computador a mesma foto, bem desfocada, dá o ambiente; a nítida fica no meio arco da direita, sem esticar. */}
        <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden opacity-35 max-lg:hidden">
          <Foto foto={p.foto} corte="topo" decorativa tamanhos="20rem" className="scale-110 blur-2xl" />
        </div>
        <div className="absolute inset-x-0 top-0 -z-10 h-[min(62svh,125vw)] overflow-hidden lg:left-auto lg:h-full lg:w-[46%] lg:rounded-tl-[min(23vw,48svh)]">
          <Foto foto={p.foto} corte="topo" prioridade tamanhos="(min-width: 64rem) 46vw, 100vw" />
          <span aria-hidden className="absolute -inset-px bg-linear-to-t from-profundo from-6% via-profundo/70 via-26% to-transparent to-58% lg:from-profundo/60 lg:from-0% lg:via-transparent lg:via-40%" />
        </div>
        <span aria-hidden className="absolute inset-x-0 top-[calc(min(62svh,125vw)-4px)] -z-10 h-2 bg-profundo lg:hidden" />
        <span aria-hidden className="absolute -top-4 bottom-0 right-0 -z-10 w-[calc(46%+1rem)] rounded-tl-[min(24vw,50svh)] border-l-[1.5px] border-t-[1.5px] border-dourado/60 max-lg:hidden" />
        <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-28 bg-linear-to-b from-preto/60 to-transparent" />
        <Recipiente className="pb-16 pt-[min(38svh,80vw)] sm:pb-20 lg:pb-36 lg:pt-[calc(var(--altura-topo)+3.5rem)]">
          <div className="max-w-3xl animate-surgir lg:max-w-[min(50%,38rem)]">
            <Bloco {...base} sobreFoto classeTitulo="text-exibir" />
          </div>
        </Recipiente>
        {/* A página entra por baixo como um arco. */}
        <span aria-hidden className="arco-baixo-reto absolute inset-x-0 bottom-[clamp(-5.5rem,-6vw,-2rem)] h-[clamp(3.75rem,11vw,10rem)] bg-creme" />
      </header>
    );
  }

  if (p.forma === "portal") {
    return (
      <Recipiente className="pb-6 pt-8 sm:pt-12 lg:pb-12 lg:pt-16">
        <header className={cx("grid items-center gap-9 md:gap-14 lg:gap-20", p.invertido ? "md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]" : "md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]")}>
          <div className={cx("max-md:order-2", p.invertido && "md:order-2")}>
            <Bloco {...base} classeTitulo="text-exibir text-marrom md:max-lg:text-titulo" />
          </div>
          <FotoArco foto={p.foto} forma="janela" proporcao="4/5" prioridade tamanhos="(min-width: 64rem) 32rem, 78vw" classeCaixa="mx-auto w-[min(76%,21rem)] animate-surgir md:w-full lg:max-w-[28rem]" />
        </header>
      </Recipiente>
    );
  }

  if (p.forma === "soleira") {
    return (
      <header data-topo="escuro" className="tom-escuro relative isolate overflow-hidden bg-profundo">
        <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 mx-auto h-[86%] w-[min(120%,58rem)] rounded-t-full border-[1.5px] border-b-0 border-dourado/40" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 mx-auto h-[68%] w-[min(92%,44rem)] rounded-t-full bg-marrom/45" />
        <Recipiente className="pb-16 pt-[calc(var(--altura-topo)+3.5rem)] text-center sm:pb-20 sm:pt-[calc(var(--altura-topo)+5rem)]">
          <div className="mx-auto max-w-3xl">
            <Bloco {...base} centro classeTitulo="text-exibir" />
          </div>
        </Recipiente>
      </header>
    );
  }

  if (p.forma === "trio") {
    return (
      <Recipiente className="pb-4 pt-10 sm:pt-16">
        <header>
          <div className="mx-auto max-w-4xl text-center">
            <Bloco {...base} centro classeTitulo="text-exibir text-marrom" />
          </div>
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-[1fr_1.25fr_1fr] items-end gap-3 sm:mt-14 sm:gap-7">
            {p.fotos.map((f, i) => (
              <FotoArco key={f} foto={f} proporcao={i === 1 ? "3/4" : "4/5"} prioridade={i === 1} tamanhos="(min-width: 64rem) 24rem, 38vw" />
            ))}
          </div>
        </header>
      </Recipiente>
    );
  }

  return (
    <Recipiente className="pb-2 pt-9 sm:pt-14">
      <header className="max-w-3xl">
        <Bloco {...base} classeTitulo="text-titulo text-marrom" />
      </header>
    </Recipiente>
  );
}
