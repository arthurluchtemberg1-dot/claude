import { LinkBotao } from "@/components/ui/Botao";
import { FotoArco } from "@/components/ui/Foto";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { Recipiente } from "@/components/ui/Texto";
import { haQuantoTempo } from "@/lib/tempo";
import type { PedidoOracao } from "@/server/oracao";
import { BotaoOrei } from "./BotaoOrei";

const orando = (n: number) => (n === 0 ? "Seja a primeira pessoa a orar" : n === 1 ? "1 pessoa já orou" : `${n} pessoas já oraram`);

/** Pedidos da família em uma lista tranquila, cada um com o seu "Orei por você". */
export function PedidosRecentes({ pedidos, agora }: { pedidos: PedidoOracao[]; agora: Date }) {
  return (
    <section aria-labelledby="pedidos-titulo" className="py-16 sm:py-24 lg:py-28">
      <Recipiente className="grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="lg:sticky lg:top-[calc(var(--altura-topo)+2rem)] lg:self-start">
          <div className="flex items-end gap-6 lg:block">
            <div>
              <h2 id="pedidos-titulo" className="text-titulo text-marrom">
                Ninguém ora sozinho aqui
              </h2>
              <p className="mt-3.5 max-w-[40ch] text-guia text-suave">Leia com calma, feche os olhos um instante e leve o nome de alguém a Deus.</p>
              <LinkBotao href="/oracao" className="mt-6">
                Pedir oração
              </LinkBotao>
            </div>
            <FotoArco foto="igreja" tamanhos="(min-width: 64rem) 20rem, 34vw" proporcao="3/4" classeCaixa="w-[34%] max-w-44 shrink-0 max-sm:hidden lg:mt-10 lg:w-full lg:max-w-[17rem]" />
          </div>
        </div>
        {pedidos.length === 0 ? (
          <p className="self-center text-secao text-marrom">Hoje não há pedidos abertos no mural. Se algo pesa no seu coração, conte pra gente.</p>
        ) : (
          <ul className="border-t-[1.5px] border-areia">
            {pedidos.map((p) => (
              <li key={p.id} className="border-b-[1.5px] border-areia py-7 sm:py-8">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <p className="font-bold">{p.nome}</p>
                  <p className="text-[0.9375rem] text-suave">{haQuantoTempo(p.criadoEm, agora)}</p>
                  {p.urgente && <Selo tom="alerta">Urgente</Selo>}
                </div>
                <p className="mt-2.5 line-clamp-5 text-guia font-medium leading-relaxed">{p.texto}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <BotaoOrei id={p.id} euOrei={p.euOrei} nome={p.nome} />
                  <p className="text-[0.9375rem] text-suave">{orando(p.oracoes)}</p>
                  {p.exemplo && <SeloExemplo className="ml-auto" />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Recipiente>
    </section>
  );
}
