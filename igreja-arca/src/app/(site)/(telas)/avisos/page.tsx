import { CalendarHeart, ChevronDown, Megaphone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Fixado } from "@/components/avisos/Fixado";
import { ImagemAviso, temImagem } from "@/components/avisos/ImagemAviso";
import { LinhaAgenda } from "@/components/avisos/LinhaAgenda";
import { maiuscula, quandoPorExtenso } from "@/components/avisos/quando";
import { MostrarAtivo } from "@/components/testemunhos/MostrarAtivo";
import { Filtros } from "@/components/ui/Abas";
import { LinkBotao } from "@/components/ui/Botao";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { SeloExemplo } from "@/components/ui/Selo";
import { Recipiente } from "@/components/ui/Texto";
import { CATEGORIAS_AVISO, ROTULO_CATEGORIA_AVISO } from "@/lib/dominio";
import { haQuantoTempo, MESES, partesSP } from "@/lib/tempo";
import { listarAvisos, type Aviso } from "@/server/avisos";
import { atorAtual } from "@/server/sessao";

export const metadata: Metadata = {
  title: "Avisos",
  description: "Encontros, Santa Ceia, batismos e recados da semana na Igreja Arca. Veja o que vem aí e confirme a sua presença.",
};

function porMes(eventos: Aviso[]): { mes: string; itens: Aviso[] }[] {
  const meses: { mes: string; itens: Aviso[] }[] = [];
  for (const a of eventos) {
    const p = partesSP(a.eventoEm!);
    const mes = `${maiuscula(MESES[p.mes - 1]!)} de ${p.ano}`;
    const ultimo = meses.at(-1);
    if (ultimo?.mes === mes) ultimo.itens.push(a);
    else meses.push({ mes, itens: [a] });
  }
  return meses;
}

export default async function Avisos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await searchParams;
  const categoria = CATEGORIAS_AVISO.find((c) => c === p.categoria) ?? null;
  const agora = new Date();
  const eu = await atorAtual();
  const todos = await listarAvisos(eu, { categoria, limite: 120 }, agora);

  const abertos = todos.filter((a) => !a.encerrado);
  const fixados = abertos.filter((a) => a.fixado);
  const agenda = porMes(abertos.filter((a) => !a.fixado && a.eventoEm).sort((x, y) => x.eventoEm!.getTime() - y.eventoEm!.getTime()));
  const recados = abertos.filter((a) => !a.fixado && !a.eventoEm);
  const passados = todos.filter((a) => a.encerrado).sort((x, y) => y.eventoEm!.getTime() - x.eventoEm!.getTime());
  const aqui = categoria ? `/avisos?categoria=${categoria}` : "/avisos";
  const opcoes = [{ valor: "", rotulo: "Tudo", href: "/avisos" }, ...CATEGORIAS_AVISO.map((c) => ({ valor: c, rotulo: ROTULO_CATEGORIA_AVISO[c], href: `/avisos?categoria=${c}` }))];

  return (
    <>
      <CabecalhoPagina forma="simples" titulo="O que está acontecendo na casa" texto="Encontros, celebrações e recados da semana. Escolha onde você quer estar e avise que vem.">
        <MostrarAtivo>
          <Filtros rotulo="Filtrar avisos por categoria" valor={categoria ?? ""} opcoes={opcoes} className="lg:w-[70rem] lg:max-w-[calc(100vw-6rem)]" />
        </MostrarAtivo>
      </CabecalhoPagina>

      <Recipiente className="space-y-14 pb-20 pt-8 sm:space-y-20 sm:pb-28">
        {fixados.length > 0 && (
          <div className="space-y-5">
            {fixados.map((a, i) => (
              <Fixado key={a.id} a={a} agora={agora} voltar={aqui} prioridade={i === 0} />
            ))}
          </div>
        )}

        {agenda.length > 0 && (
          <section aria-labelledby="agenda-titulo">
            <h2 id="agenda-titulo" className="text-titulo text-marrom">
              Na nossa agenda
            </h2>
            <div className="mt-8 space-y-12 sm:mt-10">
              {agenda.map((m) => (
                <div key={m.mes} className="grid gap-x-12 lg:grid-cols-[13rem_minmax(0,1fr)]">
                  <p className="mb-4 text-cartao text-suave lg:sticky lg:top-[calc(var(--altura-topo)+1.5rem)] lg:mb-0 lg:self-start lg:border-t-[1.5px] lg:border-areia lg:pt-9">{m.mes}</p>
                  <ul>
                    {m.itens.map((a) => (
                      <LinhaAgenda key={a.id} a={a} agora={agora} voltar={aqui} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {recados.length > 0 && (
          <section aria-labelledby="recados-titulo">
            <h2 id="recados-titulo" className="text-titulo text-marrom">
              Recados da casa
            </h2>
            <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:gap-7">
              {recados.map((a) => (
                <li key={a.id} className="group relative flex flex-col overflow-hidden rounded-cartao bg-bege transition-transform duration-300 ease-casa hover:-translate-y-1">
                  {temImagem(a) && (
                    <div className="h-48 overflow-hidden sm:h-56">
                      <ImagemAviso a={a} corte="faixa" tamanhos="(min-width: 48rem) 45vw, 100vw" />
                    </div>
                  )}
                  <div className="p-6 sm:p-8">
                    <h3 className="text-secao text-marrom">
                      <Link href={`/avisos/${a.id}`} className="outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-anel">
                        {a.titulo}
                      </Link>
                    </h3>
                    <p className="mt-3 line-clamp-3">{a.texto.split(/\n\s*\n/)[0]}</p>
                    <p className="mt-5 text-[0.9375rem] text-marrom">
                      {ROTULO_CATEGORIA_AVISO[a.categoria]}, {haQuantoTempo(a.criadoEm, agora)}
                    </p>
                    {a.exemplo && <SeloExemplo className="mt-2 text-marrom!" />}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {abertos.length === 0 && (
          <EstadoVazio
            icone={categoria ? CalendarHeart : Megaphone}
            titulo={categoria ? "Nada marcado por aqui, por enquanto" : "A casa está em silêncio esta semana"}
            texto="Quando a liderança publicar algo novo, você vê aqui. Enquanto isso, os cultos da semana continuam de portas abertas."
            acao={
              <>
                <LinkBotao href="/cultos">Ver os cultos</LinkBotao>
                {categoria && (
                  <LinkBotao href="/avisos" scroll={false} variante="suave">
                    Ver todos os avisos
                  </LinkBotao>
                )}
              </>
            }
          />
        )}

        {passados.length > 0 && (
          <details className="group/passados border-t-[1.5px] border-areia pt-2">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 text-cartao text-marrom [&::-webkit-details-marker]:hidden">
              O que já vivemos juntos
              <ChevronDown aria-hidden className="size-6 transition-transform duration-300 group-open/passados:rotate-180" />
            </summary>
            <ul className="pb-4">
              {passados.map((a) => (
                <li key={a.id}>
                  <Link href={`/avisos/${a.id}`} className="flex min-h-12 flex-wrap items-baseline justify-between gap-x-6 py-2.5">
                    <span className="font-semibold underline decoration-areia decoration-2 underline-offset-4">{a.titulo}</span>
                    <span className="text-suave">{maiuscula(quandoPorExtenso(a.eventoEm!, null, agora))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Recipiente>
    </>
  );
}
