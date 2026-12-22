import { BotaoProximaPresenca } from "@/components/inicio/ProximoNaHome";
import { ProximoCulto } from "@/components/cultos/ProximoCulto";
import { Logo } from "@/components/marca/Logo";
import { LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { Foto } from "@/components/ui/Foto";
import { Manuscrita, Recipiente } from "@/components/ui/Texto";
import { CONFIG_PADRAO } from "@/server/config";
import e from "./inicio.module.css";
import type { CultoDaSemana } from "./ProximoNaHome";
import { VideoHero } from "./VideoHero";

/** Tela cheia: a porta se abre, a frase da casa e dois caminhos. No computador, a foto fica nítida dentro do arco. */
export function HeroCasa({ frase, cultos, agora }: { frase: string; cultos: CultoDaSemana[]; agora: Date }) {
  return (
    <section data-topo="escuro" aria-label="Boas-vindas" className="tom-escuro relative isolate flex min-h-[max(100svh,34rem)] items-end overflow-hidden bg-profundo lg:min-h-[max(100svh,44rem)] lg:items-stretch">
      <VideoHero />
      <Recipiente className="grid items-end gap-x-14 pb-[calc(var(--altura-barra)+env(safe-area-inset-bottom,0px)+1.5rem)] pt-[calc(var(--altura-topo)+min(26svh,58vw))] fonte-maior:max-sm:pt-[calc(var(--altura-topo)+20svh)] lg:grid-cols-[minmax(0,1fr)_minmax(0,clamp(23rem,36vw,33rem))] lg:pb-0 lg:pt-[calc(var(--altura-topo)+1rem)] xl:gap-x-20">
        <div className={cx(e.chegar, "lg:self-center lg:pb-28")}>
          {/* No celular a logo já está no alto da tela, longe do rosto de quem adora. */}
          <Logo variante="clara" className="-ml-1.5 mb-6 w-34 max-lg:hidden [@media(max-height:52rem)]:hidden" />
          {frase === CONFIG_PADRAO.fraseDaCasa ? (
            <h1 className="text-[clamp(2.5rem,1.2rem+5.6vw,5rem)] font-extrabold leading-[0.96] tracking-[-0.05em] fonte-maior:max-sm:text-[2.2rem] lg:text-[clamp(3.25rem,0.6rem+4.9vw,5.25rem)]">
              <span className="whitespace-nowrap">Arca é casa,</span> <br />
              <span className="whitespace-nowrap">
                Arca é <Manuscrita>família</Manuscrita>,
              </span>{" "}
              <br />
              <span className="mt-[0.45em] block text-[clamp(1.25rem,1rem+1.5vw,2rem)] font-semibold leading-tight tracking-[-0.03em]">um lugar para pertencer.</span>
            </h1>
          ) : (
            <h1 className="max-w-[16ch] text-exibir">{frase}</h1>
          )}
          <div className="mt-5 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3">
            {cultos.length > 0 && <BotaoProximaPresenca cultos={cultos} agora={agora} />}
            <LinkBotao href="/primeira-vez" variante={cultos.length > 0 ? "contorno" : "claro"} tamanho="grande" className={cx("max-sm:min-h-13", cultos.length > 0 && "bg-preto/20")}>
              É minha primeira vez
            </LinkBotao>
          </div>
          {cultos.length > 0 && (
            <>
              <ProximoCulto cultos={cultos} agora={agora} formato="linha" className="mt-5 border-l-2 border-dourado pl-4 text-[0.9375rem] leading-snug lg:hidden" />
              <ProximoCulto cultos={cultos} agora={agora} className="mt-9 max-w-md border-l-2 border-dourado pl-6 max-lg:hidden" />
            </>
          )}
        </div>
        <div className={cx("arco-caixa relative h-full max-lg:hidden", e.arcoDaPorta)}>
          <span aria-hidden className="arco absolute -inset-x-4 -bottom-4 -top-4 border-[1.5px] border-dourado/70 [--pe-do-arco:0px]" style={{ borderTopLeftRadius: "calc(50cqw + 1rem)", borderTopRightRadius: "calc(50cqw + 1rem)" }} />
          <div className="arco absolute inset-0 overflow-hidden [--pe-do-arco:0px]">
            {/* Decorativa: a mesma cena já foi descrita na imagem de fundo. Sem prioridade para o celular não a baixar. */}
            <Foto foto="hero" decorativa posicao="50% 45%" tamanhos="(min-width: 64rem) 36vw, 1px" />
            <span aria-hidden className="absolute inset-0 bg-linear-to-t from-profundo/45 to-transparent to-35%" />
          </div>
        </div>
      </Recipiente>
      <span aria-hidden className="arco-baixo-reto absolute inset-x-0 bottom-[clamp(-5.5rem,-6vw,-2rem)] h-[clamp(3.75rem,11vw,10rem)] bg-creme max-lg:hidden" />
    </section>
  );
}
