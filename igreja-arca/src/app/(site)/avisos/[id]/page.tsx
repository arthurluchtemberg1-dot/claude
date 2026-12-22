import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ConfirmarEncontro } from "@/components/avisos/ConfirmarEncontro";
import { DataGrande } from "@/components/avisos/DataGrande";
import { ImagemAviso, temImagem } from "@/components/avisos/ImagemAviso";
import { paraEncontro } from "@/components/avisos/paraEncontro";
import { maiuscula, quandoPorExtenso } from "@/components/avisos/quando";
import { MARCA_OFFLINE } from "@/components/pwa/rotas";
import { LinkBotao, classesBotao } from "@/components/ui/Botao";
import { BotaoCompartilhar } from "@/components/ui/BotaoCompartilhar";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { Recipiente } from "@/components/ui/Texto";
import { cx } from "@/components/ui/cx";
import { ROTULO_CATEGORIA_AVISO } from "@/lib/dominio";
import { imagemCompartilhamento } from "@/lib/fotos";
import { haQuantoTempo } from "@/lib/tempo";
import { listarAvisos, obterAviso, proximosEventos } from "@/server/avisos";
import { atorAtual } from "@/server/sessao";

type Props = { params: Promise<{ id: string }> };
const buscar = cache(async (id: string) => obterAviso(await atorAtual(), id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await buscar((await params).id);
  if (!a) return { title: "Aviso" };
  const resumo = a.eventoEm ? `${maiuscula(quandoPorExtenso(a.eventoEm, null, new Date()))}. ${a.texto}` : a.texto;
  const description = resumo.replace(/\s+/g, " ").slice(0, 158);
  return {
    title: a.titulo,
    description,
    robots: !a.publicado || a.exemplo ? { index: false } : undefined,
    other: a.publicado ? MARCA_OFFLINE : undefined,
    openGraph: { type: "article", title: a.titulo, description, images: [{ url: imagemCompartilhamento.src, width: imagemCompartilhamento.largura, height: imagemCompartilhamento.altura, alt: imagemCompartilhamento.alt }] },
  };
}

export default async function LerAviso({ params }: Props) {
  const { id } = await params;
  const agora = new Date();
  const [a, eu] = await Promise.all([buscar(id), atorAtual()]);
  if (!a) notFound();
  const eventos = a.eventoEm ? await proximosEventos(eu, undefined, 4, agora) : [];
  const daAgenda = eventos.some((x) => x.id !== a.id);
  const outros = (daAgenda ? eventos : await listarAvisos(eu, { semEncerrados: true, limite: 5 }, agora)).filter((x) => x.id !== a.id).slice(0, 3);
  const foto = temImagem(a);

  return (
    <>
      <Recipiente className="pb-16 pt-6 sm:pb-24 sm:pt-10">
        <Link href="/avisos" className="inline-flex min-h-11 items-center gap-2 font-semibold text-marrom">
          <ArrowLeft aria-hidden className="size-5" strokeWidth={1.9} />
          Avisos
        </Link>
        <article className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(20rem,1fr)] lg:gap-16">
          <div>
            {foto && (
              <div className="arco-baixo aspect-[4/3] overflow-hidden bg-areia sm:aspect-[16/9]">
                <ImagemAviso a={a} corte="faixa" tamanhos="(min-width: 64rem) 46rem, 100vw" prioridade />
              </div>
            )}
            <h1 className={cx("text-titulo text-marrom [overflow-wrap:anywhere]", foto && "mt-8 sm:mt-10")}>{a.titulo}</h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-suave">
              <Link href={`/avisos?categoria=${a.categoria}`} className="font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4">
                {ROTULO_CATEGORIA_AVISO[a.categoria]}
              </Link>
              <span>Publicado {haQuantoTempo(a.criadoEm, agora)}</span>
              {a.exemplo && <SeloExemplo />}
              {!a.publicado && <Selo tom="espera">Rascunho, só a administração vê</Selo>}
            </p>
            <div className="mt-7 max-w-[62ch] space-y-5 whitespace-pre-line text-[1.125rem] leading-[1.7]">{a.texto}</div>
          </div>

          <aside id="presenca" aria-label={a.eventoEm ? "Data e presença" : "Compartilhar"} className="lg:sticky lg:top-[calc(var(--altura-topo)+2rem)] lg:self-start">
            {a.eventoEm ? (
              <div className="tom-escuro arco-baixo bg-profundo px-6 pb-8 pt-14 sm:px-9 sm:pb-10 sm:pt-16">
                <div className="flex items-center gap-5">
                  <DataGrande quando={a.eventoEm} className="text-areia" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">{maiuscula(quandoPorExtenso(a.eventoEm, a.eventoFimEm, agora))}</p>
                    {a.local && (
                      <p className="mt-2 flex items-start gap-2 text-suave">
                        <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
                        {a.local}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-7 border-t border-linha pt-7">
                  {a.encerrado ? (
                    <>
                      <p className="text-secao">Já aconteceu</p>
                      <p className="mt-2 text-suave">Obrigado a quem esteve com a gente. O próximo encontro já deve estar na agenda.</p>
                      <LinkBotao href="/avisos" variante="claro" className="mt-6">
                        Ver a agenda
                      </LinkBotao>
                    </>
                  ) : a.permiteInteresse && a.publicado ? (
                    <ConfirmarEncontro e={paraEncontro(a, agora)} />
                  ) : (
                    <>
                      <p className="text-secao">É só chegar</p>
                      <p className="mt-2 text-suave">Este encontro não precisa de confirmação.</p>
                      <div className="mt-6 grid gap-3">
                        <a href={`/api/calendario/aviso/${encodeURIComponent(a.id)}`} download className={classesBotao({ variante: "claro" })}>
                          Pôr no calendário
                        </a>
                        <BotaoCompartilhar texto={`Vem comigo? ${a.titulo}, na Igreja Arca.`} caminho={`/avisos/${a.id}`} titulo={a.titulo} tituloJanela="Convidar alguém">
                          Convidar alguém
                        </BotaoCompartilhar>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-cartao bg-bege p-6 sm:p-8">
                <p className="text-cartao text-marrom">Conhece alguém que precisa saber disto?</p>
                <BotaoCompartilhar texto={`${a.titulo}, na Igreja Arca`} caminho={`/avisos/${a.id}`} titulo={a.titulo} variante="primario" className="mt-4">
                  Enviar para alguém
                </BotaoCompartilhar>
              </div>
            )}
          </aside>
        </article>

        {outros.length > 0 && (
          <section aria-labelledby="outros-titulo" className="mt-16 sm:mt-24">
            <h2 id="outros-titulo" className="text-secao text-marrom">
              {daAgenda ? "Também está na agenda" : "Outras notícias da casa"}
            </h2>
            <ul className="mt-5 border-t-[1.5px] border-areia">
              {outros.map((o) => (
                <li key={o.id} className="border-b-[1.5px] border-areia">
                  <Link href={`/avisos/${o.id}`} className="group flex min-h-16 items-center justify-between gap-5 py-4">
                    <span>
                      <span className="block text-cartao">{o.titulo}</span>
                      <span className="mt-0.5 block text-suave">{o.eventoEm ? maiuscula(quandoPorExtenso(o.eventoEm, null, agora)) : ROTULO_CATEGORIA_AVISO[o.categoria]}</span>
                    </span>
                    <ArrowRight aria-hidden className="size-6 shrink-0 text-marrom transition-transform duration-200 ease-casa group-hover:translate-x-1" strokeWidth={1.7} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Recipiente>
    </>
  );
}
