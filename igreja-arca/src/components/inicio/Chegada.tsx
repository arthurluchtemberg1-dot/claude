import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { linkConta } from "@/components/conta/motivos";
import { LinkBotao } from "@/components/ui/Botao";
import { Recipiente } from "@/components/ui/Texto";
import type { ProximoPasso } from "@/server/perfil";
import { PortaDoCulto, type CultoDaSemana } from "./ProximoNaHome";
import { Saudacao } from "./Saudacao";

/** Logo depois da porta: alguém te cumprimenta pelo nome e mostra o próximo culto. */
export function Chegada({ nome, boasVindas, passo, cultos, agora }: { nome: string | null; boasVindas: string; passo: ProximoPasso | null; cultos: CultoDaSemana[]; agora: Date }) {
  return (
    <section aria-labelledby="chegada-titulo" className="pb-16 pt-14 sm:pb-24 sm:pt-20 lg:pt-14">
      <Recipiente className="grid items-center gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-x-28">
        <div>
          <h2 id="chegada-titulo" className="text-titulo text-marrom">
            <Saudacao nome={nome} agora={agora} /> <br />
            {nome ? "Que bom te ver aqui." : "A porta está aberta pra você."}
          </h2>
          {nome ? (
            <p className="mt-5 max-w-[46ch] text-guia text-suave">Você faz parte desta casa. Aqui está o que a família vai viver nesta semana.</p>
          ) : (
            <p className="mt-5 max-w-[48ch] whitespace-pre-line text-guia text-suave">{boasVindas}</p>
          )}
          {passo ? (
            <Link href={passo.link} className="group mt-9 block max-w-xl border-t-[1.5px] border-areia pt-6">
              <span className="block text-suave">Seu próximo passo na família</span>
              <span className="mt-1 flex items-start justify-between gap-4 text-secao text-marrom">
                {passo.titulo}
                <ArrowRight aria-hidden className="mt-1 size-7 shrink-0 transition-transform duration-300 ease-casa group-hover:translate-x-1.5" strokeWidth={1.8} />
              </span>
              <span className="mt-2 block max-w-[50ch]">{passo.texto}</span>
              <span className="mt-3 inline-block font-semibold underline decoration-dourado decoration-2 underline-offset-[6px]">{passo.chamada}</span>
            </Link>
          ) : (
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <LinkBotao href={linkConta("/cadastro")} tamanho="grande">
                Quero fazer parte
              </LinkBotao>
              <LinkBotao href={linkConta("/entrar")} variante="texto">
                Já tenho conta
              </LinkBotao>
            </div>
          )}
        </div>
        {cultos.length > 0 && (
          <div className="mx-auto w-full max-w-[31rem] px-2.5 sm:px-4 lg:px-0">
            <PortaDoCulto cultos={cultos} agora={agora} />
          </div>
        )}
      </Recipiente>
    </section>
  );
}
