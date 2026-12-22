import { ArrowLeft, Clock3 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApagarTestemunho } from "@/components/testemunhos/ApagarTestemunho";
import { MARCA_OFFLINE } from "@/components/pwa/rotas";
import { BotaoContar } from "@/components/testemunhos/BotaoContar";
import { BotaoGloria } from "@/components/testemunhos/BotaoGloria";
import { minutosDeLeitura, paragrafos } from "@/components/testemunhos/texto";
import { BotaoCompartilhar } from "@/components/ui/BotaoCompartilhar";
import { SeloExemplo } from "@/components/ui/Selo";
import { Recipiente, Secao } from "@/components/ui/Texto";
import { ROTULO_CATEGORIA_TESTEMUNHO } from "@/lib/dominio";
import { imagemCompartilhamento } from "@/lib/fotos";
import { formatarDia } from "@/lib/tempo";
import { atorAtual } from "@/server/sessao";
import { listarTestemunhos, meusTestemunhos, obterTestemunho } from "@/server/testemunhos";

type Props = { params: Promise<{ id: string }> };
const buscar = cache(async (id: string) => obterTestemunho(await atorAtual(), id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await buscar((await params).id);
  if (!t) return { title: "Testemunho" };
  if (t.status !== "aprovado") return { title: t.titulo, robots: { index: false } };
  const resumo = `${(paragrafos(t.historia)[0] ?? "").slice(0, 155).trimEnd()}...`;
  return {
    title: t.titulo,
    description: resumo,
    // Exemplo não vai para os buscadores.
    robots: t.exemplo ? { index: false } : undefined,
    other: MARCA_OFFLINE,
    openGraph: { type: "article", title: t.titulo, description: resumo, images: [{ url: imagemCompartilhamento.src, width: imagemCompartilhamento.largura, height: imagemCompartilhamento.altura, alt: imagemCompartilhamento.alt }] },
  };
}

export default async function LerTestemunho({ params }: Props) {
  const { id } = await params;
  const eu = await atorAtual();
  const t = await buscar(id);
  if (!t) notFound();
  const publico = t.status === "aprovado";
  const [daCategoria, recentes, motivo] = await Promise.all([
    listarTestemunhos(eu, { categoria: t.categoria, porPagina: 4 }),
    listarTestemunhos(eu, { porPagina: 6 }),
    t.meu && t.status === "recusado" ? meusTestemunhos(eu).then((l) => l.find((x) => x.id === t.id)?.motivoRecusa ?? "") : "",
  ]);
  const vistos = new Set([t.id]);
  const outras = [...daCategoria.itens, ...recentes.itens].filter((x) => !vistos.has(x.id) && vistos.add(x.id)).slice(0, 3);

  const acoes = publico && (
    <>
      <BotaoGloria id={t.id} glorias={t.glorias} jaGlorifiquei={t.jaGlorifiquei} grande ancora="celebrar" className="text-marrom" />
      <BotaoCompartilhar texto={`Leia esta história da família Arca: “${t.titulo}”`} caminho={`/testemunhos/${t.id}`} titulo={t.titulo} tituloJanela="Enviar esta história" variante="suave" tamanho="grande" />
    </>
  );

  return (
    <>
      <article className="pb-16 pt-6 sm:pb-24 sm:pt-10">
        <Recipiente>
          <Link href="/testemunhos" className="inline-flex min-h-11 items-center gap-2 font-semibold text-marrom">
            <ArrowLeft aria-hidden className="size-5" strokeWidth={1.9} />
            Testemunhos
          </Link>

          {!publico && (
            <div className="mt-5 max-w-3xl rounded-cartao border-[1.5px] border-dashed border-campo px-5 py-4 sm:px-7">
              <p className="flex items-center gap-2.5 font-semibold">
                <Clock3 aria-hidden className="size-5 shrink-0 text-marrom" />
                {t.status === "pendente" ? "Aguardando aprovação" : "Esta história não foi publicada"}
              </p>
              <p className="mt-1.5 text-suave">
                {t.status === "pendente"
                  ? t.meu
                    ? "Só você e a liderança enxergam esta página por enquanto. Você recebe um aviso quando ela for para o mural."
                    : "Só quem escreveu e a administração enxergam esta página por enquanto."
                  : motivo
                    ? `Recado da liderança: ${motivo}`
                    : "Procure a liderança para conversar. A gente quer ouvir você."}
              </p>
            </div>
          )}

          <header className="mt-7 max-w-5xl sm:mt-10">
            <h1 className="text-exibir text-marrom [overflow-wrap:anywhere]">{t.titulo}</h1>
            <p className="mt-7 text-guia">
              <span className="font-semibold">{t.nome}</span>
              <span className="text-suave">, {formatarDia(t.data)}</span>
            </p>
            <p className="mt-1 text-suave">
              {publico ? (
                <Link href={`/testemunhos?categoria=${t.categoria}`} className="font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4">
                  {ROTULO_CATEGORIA_TESTEMUNHO[t.categoria]}
                </Link>
              ) : (
                ROTULO_CATEGORIA_TESTEMUNHO[t.categoria]
              )}
              , {minutosDeLeitura(t.historia)}
            </p>
            {t.exemplo && <SeloExemplo className="mt-3" />}
          </header>

          {t.fotoUrl && (
            <div className="arco-baixo mt-10 max-w-5xl overflow-hidden bg-areia">
              {/* eslint-disable-next-line @next/next/no-img-element -- foto enviada com o testemunho, servida por rota que confere a moderação */}
              <img src={t.fotoUrl} alt="Foto enviada junto com este testemunho" className="max-h-[44rem] w-full object-cover object-[50%_28%]" />
            </div>
          )}

          <div className="mt-10 grid gap-12 sm:mt-14 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)] lg:gap-20">
            <div>
              <div className="space-y-6 text-[1.1875rem] leading-[1.75] sm:text-[1.25rem]">
                {paragrafos(t.historia).map((par, i) => (
                  <p key={i} className={i === 0 ? "whitespace-pre-line first-letter:float-left first-letter:mr-3 first-letter:mt-1.5 first-letter:text-[4.6rem] first-letter:font-extrabold first-letter:leading-[0.76] first-letter:text-marrom" : "whitespace-pre-line"}>
                    {par}
                  </p>
                ))}
              </div>
              <div id="celebrar" className="mt-11 flex flex-wrap items-center gap-3 border-t-[1.5px] border-linha pt-8">
                {acoes}
                {t.meu && <ApagarTestemunho id={t.id} />}
              </div>
            </div>
            {t.versiculo && (
              <aside aria-label="Versículo desta história" className="arco-caixa w-full max-w-sm justify-self-center lg:sticky lg:top-[calc(var(--altura-topo)+2rem)] lg:self-start lg:justify-self-end">
                <div className="arco flex min-h-[26rem] flex-col items-center justify-end bg-bege px-8 pb-10 pt-36 text-center">
                  <p className="text-[1.375rem] font-semibold leading-[1.35] tracking-[-0.015em] text-marrom">{t.versiculo}</p>
                  {t.versiculoRef && <p className="mt-5 border-t-[1.5px] border-dourado pt-4 font-semibold">{t.versiculoRef}</p>}
                </div>
              </aside>
            )}
          </div>
        </Recipiente>
      </article>

      <Secao titulo={outras.length ? "Continue ouvindo a casa" : undefined} id="outras" className="pt-4!">
        {outras.length > 0 && (
          <ul className="border-t-[1.5px] border-areia">
            {outras.map((o) => (
              <li key={o.id} className="border-b-[1.5px] border-areia">
                <Link href={`/testemunhos/${o.id}`} className="group grid gap-x-10 gap-y-2 py-7 transition-colors sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] sm:items-end sm:py-9">
                  <span className="text-secao text-marrom underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors group-hover:decoration-dourado">{o.titulo}</span>
                  <span className="text-suave sm:text-right">
                    {o.nome}, {ROTULO_CATEGORIA_TESTEMUNHO[o.categoria]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-[24ch] text-secao text-marrom">E na sua vida, o que Deus tem feito?</p>
          <BotaoContar />
        </div>
      </Secao>
    </>
  );
}
