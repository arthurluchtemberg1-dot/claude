import { BotaoProximaPresenca } from "@/components/inicio/ProximoNaHome";
import { ProximoCulto } from "@/components/cultos/ProximoCulto";
import { Logo } from "@/components/marca/Logo";
import { LinkBotao } from "@/components/ui/Botao";
import { Manuscrita, Recipiente } from "@/components/ui/Texto";
import { CONFIG_PADRAO } from "@/server/config";
import e from "./inicio.module.css";
import type { CultoDaSemana } from "./ProximoNaHome";
import { VideoHero } from "./VideoHero";

/** Tela cheia: a porta se abre, a frase da casa e dois caminhos. */
export function HeroCasa({ frase, cultos, agora }: { frase: string; cultos: CultoDaSemana[]; agora: Date }) {
  return (
    <section data-topo="escuro" aria-label="Boas-vindas" className="tom-escuro relative isolate flex min-h-[max(100svh,34rem)] items-end overflow-hidden bg-profundo">
      <VideoHero />
      <Recipiente className="grid items-end gap-x-16 gap-y-7 pb-[calc(var(--altura-barra)+clamp(3rem,7vw,5.5rem))] pt-[calc(var(--altura-topo)+2.5rem)] lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className={e.chegar}>
          <Logo variante="clara" className="-ml-1.5 mb-4 w-26 sm:mb-6 sm:w-32 lg:w-38" />
          {frase === CONFIG_PADRAO.fraseDaCasa ? (
            <h1 className="text-[clamp(2.5rem,1.2rem+5.6vw,6.25rem)] font-extrabold leading-[0.96] tracking-[-0.05em]">
              Arca é casa, <br />
              Arca é <Manuscrita>família</Manuscrita>, <br />
              <span className="mt-[0.45em] block text-[clamp(1.3125rem,1rem+1.5vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em]">um lugar para pertencer.</span>
            </h1>
          ) : (
            <h1 className="max-w-[16ch] text-exibir">{frase}</h1>
          )}
          <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
            {cultos.length > 0 && <BotaoProximaPresenca cultos={cultos} agora={agora} />}
            <LinkBotao href="/primeira-vez" variante={cultos.length > 0 ? "contorno" : "claro"} tamanho="grande" className={cultos.length > 0 ? "bg-preto/20 backdrop-blur-xs" : undefined}>
              É minha primeira vez
            </LinkBotao>
          </div>
        </div>
        {cultos.length > 0 && (
          <>
            <ProximoCulto cultos={cultos} agora={agora} formato="linha" className="border-l-2 border-dourado pl-4 text-[0.9375rem] leading-snug lg:hidden" />
            <ProximoCulto cultos={cultos} agora={agora} className="hidden w-88 border-l-2 border-dourado pl-7 lg:block" />
          </>
        )}
      </Recipiente>
      <span aria-hidden className="arco-baixo-reto absolute inset-x-0 bottom-[clamp(-5.5rem,-6vw,-2rem)] h-[clamp(3.75rem,11vw,10rem)] bg-creme max-lg:hidden" />
    </section>
  );
}
