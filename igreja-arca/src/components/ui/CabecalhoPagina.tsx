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
      {texto && <div className={cx("mt-5 max-w-[46ch] text-guia", sobreFoto ? "font-medium" : "text-suave", centro && "mx-auto")}>{texto}</div>}
      {acoes && <div className={cx("mt-8 flex flex-wrap gap-3", centro && "justify-center")}>{acoes}</div>}
      {children && <div className="mt-9">{children}</div>}
    </>
  );
}

export function CabecalhoPagina(p: CabecalhoPaginaProps) {
  const base: Base = { titulo: p.titulo, texto: p.texto, acoes: p.acoes, children: p.children };

  if (p.forma === "imersivo") {
    return (
      <header data-topo="escuro" className={cx("tom-escuro relative isolate flex items-end overflow-hidden bg-profundo", p.altura === "media" ? "min-h-[68svh]" : "min-h-[92svh]")}>
        <Foto foto={p.foto} corte="auto" prioridade className="absolute inset-0 -z-10" />
        <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-profundo via-profundo/50 via-50% to-preto/25" />
        <span aria-hidden className="absolute inset-0 -z-10 hidden bg-linear-to-r from-profundo/65 to-transparent to-60% lg:block" />
        <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-44 bg-linear-to-b from-preto/65 to-transparent" />
        <Recipiente className="pb-20 pt-[calc(var(--altura-topo)+6rem)] sm:pb-24">
          <div className="max-w-3xl animate-surgir">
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
