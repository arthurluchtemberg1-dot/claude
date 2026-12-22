import Link from "next/link";
import { SeloExemplo } from "@/components/ui/Selo";
import { ROTULO_CATEGORIA_AVISO } from "@/lib/dominio";
import type { Aviso } from "@/server/avisos";
import { ConfirmarRapido } from "./ConfirmarEncontro";
import { DataGrande } from "./DataGrande";
import { ImagemAviso, temImagem } from "./ImagemAviso";
import { paraEncontro } from "./paraEncontro";
import { esperados, maiuscula, quandoPorExtenso } from "./quando";

/** Um encontro na agenda: data grande, o convite e a confirmação. */
export function LinhaAgenda({ a, agora, voltar, comFoto = true }: { a: Aviso; agora: Date; /** Caminho atual, para voltar aqui depois do login. */ voltar: string; comFoto?: boolean }) {
  if (!a.eventoEm) return null;
  const foto = comFoto && temImagem(a);
  return (
    <li id={`encontro-${a.id}`} className="group relative flex gap-4 border-t-[1.5px] border-areia py-7 sm:gap-8 sm:py-9">
      <DataGrande quando={a.eventoEm} className="text-marrom" />
      <div className="min-w-0 flex-1">
        <h3 className="text-secao text-marrom">
          <Link href={`/avisos/${a.id}`} className="underline decoration-transparent decoration-2 underline-offset-[5px] transition-colors group-hover:decoration-dourado">
            {a.titulo}
          </Link>
        </h3>
        <p className="mt-2 font-semibold">{maiuscula(quandoPorExtenso(a.eventoEm, a.eventoFimEm, agora))}</p>
        <p className="mt-0.5 text-suave">
          {ROTULO_CATEGORIA_AVISO[a.categoria]}
          {a.local && `, ${a.local}`}
          {a.permiteInteresse && a.totalInteressados > 0 && `, ${esperados(a.totalInteressados)}`}
        </p>
        {a.exemplo && <SeloExemplo className="mt-2" />}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          {a.permiteInteresse && <ConfirmarRapido e={paraEncontro(a, agora)} voltar={`${voltar}#encontro-${a.id}`} />}
          <Link href={`/avisos/${a.id}`} className="inline-flex min-h-11 items-center font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-[6px]">
            Saber mais<span className="sr-only"> sobre {a.titulo}</span>
          </Link>
        </div>
      </div>
      {foto && (
        <div className="arco-caixa hidden w-32 shrink-0 self-center md:block lg:w-40">
          <div className="arco aspect-[4/5] overflow-hidden bg-areia">
            <ImagemAviso a={a} corte="retrato" tamanhos="10rem" />
          </div>
        </div>
      )}
    </li>
  );
}
