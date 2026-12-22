import { ArrowRight } from "lucide-react";
import { LinkBotao } from "@/components/ui/Botao";
import { SeloExemplo } from "@/components/ui/Selo";
import { Recipiente } from "@/components/ui/Texto";
import { ROTULO_CATEGORIA_TESTEMUNHO } from "@/lib/dominio";
import type { Testemunho } from "@/server/testemunhos";
import { BotaoGloria } from "./BotaoGloria";
import { entreAspas, paragrafos, trechoFinal } from "./texto";

/** A história em destaque, só com palavras: nenhuma foto da casa acompanha, para não sugerir de quem é. */
export function Capa({ t }: { t: Testemunho }) {
  const chamada = trechoFinal(t.historia, 60, 240);
  return (
    <Recipiente>
      <article id={`t-${t.id}`} className="arco-baixo tom-escuro relative isolate overflow-hidden bg-profundo px-6 pb-9 pt-16 sm:px-12 sm:pb-14 sm:pt-24 lg:px-16 lg:pb-16 lg:pt-28">
        <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 mx-auto h-[88%] w-[min(130%,60rem)] rounded-t-full border-[1.5px] border-b-0 border-dourado/35 lg:mr-[-8%]" />
        <div className="grid gap-9 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <blockquote className="text-[clamp(1.625rem,1.1rem+2.4vw,3rem)] font-semibold leading-[1.14] tracking-[-0.03em] text-areia">{entreAspas(chamada || t.titulo)}</blockquote>
          <div>
            <h2 className="text-secao">{t.titulo}</h2>
            <p className="mt-3 line-clamp-3">{paragrafos(t.historia)[0]}</p>
            <p className="mt-4 text-[0.9375rem] font-semibold">
              {t.nome} <span className="font-normal text-suave">em {ROTULO_CATEGORIA_TESTEMUNHO[t.categoria]}</span>
            </p>
            {t.exemplo && <SeloExemplo className="mt-2" />}
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkBotao href={`/testemunhos/${t.id}`} variante="claro" iconeDepois={ArrowRight}>
                Ler a história
              </LinkBotao>
              <BotaoGloria id={t.id} glorias={t.glorias} jaGlorifiquei={t.jaGlorifiquei} ancora={`t-${t.id}`} className="min-h-12!" />
            </div>
          </div>
        </div>
      </article>
    </Recipiente>
  );
}
