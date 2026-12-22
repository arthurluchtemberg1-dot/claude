import { ArrowRight, Pin } from "lucide-react";
import Link from "next/link";
import { LinkBotao } from "@/components/ui/Botao";
import { SeloExemplo } from "@/components/ui/Selo";
import { cx } from "@/components/ui/cx";
import { ROTULO_CATEGORIA_AVISO } from "@/lib/dominio";
import type { Aviso } from "@/server/avisos";
import { ConfirmarRapido } from "./ConfirmarEncontro";
import { ImagemAviso, temImagem } from "./ImagemAviso";
import { paraEncontro } from "./paraEncontro";
import { maiuscula, quandoPorExtenso } from "./quando";

/** Recado preso no alto do mural pela liderança. */
export function Fixado({ a, agora, voltar, prioridade }: { a: Aviso; agora: Date; voltar: string; prioridade?: boolean }) {
  const foto = temImagem(a);
  return (
    <article id={`encontro-${a.id}`} className={cx("tom-escuro relative overflow-hidden rounded-cartao bg-profundo", foto && "grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]")}>
      {foto && (
        <div className="relative h-60 overflow-hidden sm:h-80 md:h-auto md:min-h-[26rem]">
          <div className="absolute inset-0 md:inset-y-0 md:-left-[12%] md:right-0 md:overflow-hidden md:rounded-r-[50%_50%]">
            <ImagemAviso a={a} corte="auto" tamanhos="(min-width: 48rem) 45vw, 100vw" prioridade={prioridade} />
          </div>
        </div>
      )}
      <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14">
        <h2 className="text-titulo">
          <Link href={`/avisos/${a.id}`}>{a.titulo}</Link>
        </h2>
        {a.eventoEm && <p className="mt-4 text-guia font-semibold text-areia">{maiuscula(quandoPorExtenso(a.eventoEm, a.eventoFimEm, agora))}</p>}
        <p className="mt-4 line-clamp-4 whitespace-pre-line">{a.texto.split(/\n\s*\n/)[0]}</p>
        <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.9375rem] text-suave">
          <span className="inline-flex items-center gap-2">
            <Pin aria-hidden className="size-4" strokeWidth={1.9} />
            Fixado pela liderança
          </span>
          <span>{ROTULO_CATEGORIA_AVISO[a.categoria]}</span>
          {a.exemplo && <SeloExemplo />}
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {a.permiteInteresse && !a.encerrado && <ConfirmarRapido e={paraEncontro(a, agora)} voltar={`${voltar}#encontro-${a.id}`} className="bg-creme! text-profundo!" />}
          <LinkBotao href={`/avisos/${a.id}`} variante="contorno" tamanho="pequeno" iconeDepois={ArrowRight}>
            Ler tudo<span className="sr-only">: {a.titulo}</span>
          </LinkBotao>
        </div>
      </div>
    </article>
  );
}
