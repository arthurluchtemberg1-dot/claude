import { Clock3, PenLine, SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BotaoContar } from "@/components/testemunhos/BotaoContar";
import { Busca } from "@/components/testemunhos/Busca";
import { Capa } from "@/components/testemunhos/Capa";
import { MostrarAtivo } from "@/components/testemunhos/MostrarAtivo";
import { Mural } from "@/components/testemunhos/Mural";
import { Filtros } from "@/components/ui/Abas";
import { LinkBotao } from "@/components/ui/Botao";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Recipiente } from "@/components/ui/Texto";
import { CATEGORIAS_TESTEMUNHO, ROTULO_CATEGORIA_TESTEMUNHO, type CategoriaTestemunho } from "@/lib/dominio";
import { imagemCompartilhamento } from "@/lib/fotos";
import { atorAtual } from "@/server/sessao";
import { estadoDoMural, listarTestemunhos, meusTestemunhos, testemunhoEmDestaque } from "@/server/testemunhos";

const DESCRICAO = "Recomeços, curas, famílias que voltaram para a mesma mesa. O mural de testemunhos da Igreja Arca.";
export const metadata: Metadata = {
  title: "Testemunhos",
  description: DESCRICAO,
  openGraph: { title: "O que Deus tem feito entre nós", description: DESCRICAO, images: [{ url: imagemCompartilhamento.src, width: imagemCompartilhamento.largura, height: imagemCompartilhamento.altura, alt: imagemCompartilhamento.alt }] },
};

const POR_PAGINA = 12;
const MAX_PAGINAS = 40;
type Parametros = Promise<Record<string, string | string[] | undefined>>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function endereco(p: { categoria?: string | null; busca?: string; pagina?: number }): string {
  const q = new URLSearchParams();
  if (p.categoria) q.set("categoria", p.categoria);
  if (p.busca) q.set("busca", p.busca);
  if (p.pagina && p.pagina > 1) q.set("pagina", String(p.pagina));
  const s = q.toString();
  return s ? `/testemunhos?${s}` : "/testemunhos";
}

const ABERTURA = {
  real: "Ninguém aqui tem uma vida perfeita. Temos histórias, e elas são contadas por quem viveu.",
  exemplos: "Ninguém aqui tem uma vida perfeita, e toda história conta. Por enquanto, as do mural são exemplos escritos para mostrar como ele funciona. A primeira de verdade pode ser a sua.",
  vazio: "Ninguém aqui tem uma vida perfeita, e toda história conta. A primeira deste mural pode ser a sua.",
};

export default async function Testemunhos({ searchParams }: { searchParams: Parametros }) {
  const p = await searchParams;
  const pedida = um(p.categoria);
  const categoria = CATEGORIAS_TESTEMUNHO.find((c) => c === pedida) ?? null;
  const busca = um(p.busca).trim().slice(0, 80);
  const pagina = Math.min(Math.max(Math.trunc(Number(um(p.pagina))) || 1, 1), MAX_PAGINAS);
  const filtrando = !!categoria || !!busca;

  const eu = await atorAtual();
  const [paginas, destaque, meus, mural] = await Promise.all([
    Promise.all(Array.from({ length: pagina }, (_, i) => listarTestemunhos(eu, { categoria, busca, pagina: i + 1, porPagina: POR_PAGINA }))),
    filtrando ? null : testemunhoEmDestaque(eu),
    eu ? meusTestemunhos(eu) : [],
    estadoDoMural(),
  ]);
  const total = paginas[0]?.total ?? 0;
  const temMais = !!paginas.at(-1)?.temMais && pagina < MAX_PAGINAS;
  const esperando = meus.filter((t) => t.status === "pendente");
  const edicoes = paginas.map((x) => x.itens.filter((t) => t.id !== destaque?.id)).filter((x) => x.length);

  const opcoes = [{ valor: "", rotulo: "Todas", href: endereco({ busca }) }, ...CATEGORIAS_TESTEMUNHO.map((c: CategoriaTestemunho) => ({ valor: c, rotulo: ROTULO_CATEGORIA_TESTEMUNHO[c], href: endereco({ categoria: c, busca }) }))];

  return (
    <>
      <CabecalhoPagina forma="trio" fotos={["voz", "comunhao", "maosOracao"]} titulo="O que Deus tem feito entre nós" texto={ABERTURA[mural]} acoes={<BotaoContar />} />

      {esperando.length > 0 && (
        <Recipiente className="pt-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-cartao border-[1.5px] border-dashed border-campo px-5 py-4 sm:px-7">
            <Clock3 aria-hidden className="size-6 shrink-0 text-marrom" strokeWidth={1.7} />
            <p className="min-w-0 flex-1 basis-60">
              <strong className="font-semibold">{esperando.length === 1 ? "A sua história está aguardando aprovação." : `Você tem ${esperando.length} histórias aguardando aprovação.`}</strong> {esperando.length === 1 ? "Assim que a liderança ler, ela aparece aqui." : "Assim que a liderança ler, elas aparecem aqui."}
            </p>
            <span className="flex flex-wrap gap-x-5">
              {esperando.slice(0, 3).map((t) => (
                <Link key={t.id} href={`/testemunhos/${t.id}`} className="inline-flex min-h-11 items-center font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4">
                  {esperando.length === 1 ? "Ver a minha história" : t.titulo}
                </Link>
              ))}
            </span>
          </div>
        </Recipiente>
      )}

      <section aria-labelledby="mural-titulo" className="pb-20 pt-12 sm:pb-28 sm:pt-16">
        <h2 id="mural-titulo" className="sr-only">
          Mural de testemunhos
        </h2>
        <Recipiente className="mb-9 grid gap-5 sm:mb-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
          <MostrarAtivo className="min-w-0">
            <Filtros rotulo="Filtrar por categoria" valor={categoria ?? ""} opcoes={opcoes} />
          </MostrarAtivo>
          <Busca caminho="/testemunhos" valor={busca} guardar={{ categoria: categoria ?? undefined }} linkLimpar={endereco({ categoria })} rotulo="Buscar nos testemunhos" exemplo="Procure por uma palavra" className="max-lg:row-start-1" />
        </Recipiente>

        {filtrando && (
          <Recipiente className="mb-8">
            <p role="status" className="text-guia">
              {total === 0 ? "Nenhuma história" : total === 1 ? "1 história" : `${total} histórias`}
              {categoria && <> em {ROTULO_CATEGORIA_TESTEMUNHO[categoria]}</>}
              {busca && <> com a palavra “{busca}”</>}
            </p>
          </Recipiente>
        )}

        {destaque && (
          <div className="mb-10 sm:mb-14">
            <Capa t={destaque} />
          </div>
        )}

        {edicoes.length > 0 ? (
          <Recipiente>
            {edicoes.map((itens, i) => (
              <Mural key={i} itens={itens} edicao={i} comConvite={i === 0 && !filtrando} />
            ))}
            {temMais && (
              <div className="mt-6 text-center">
                <LinkBotao href={endereco({ categoria, busca, pagina: pagina + 1 })} scroll={false} variante="contorno" tamanho="grande" className="text-marrom">
                  Ler mais histórias
                </LinkBotao>
              </div>
            )}
            <p className="mt-10 max-w-[60ch] text-[0.9375rem] text-suave">As fotos do mural são de cultos da Arca. Elas não mostram as pessoas que escreveram os testemunhos, a não ser quando a própria pessoa envia uma foto com a sua história.</p>
          </Recipiente>
        ) : (
          !destaque && (
            <Recipiente>
              {filtrando ? (
                <EstadoVazio
                  icone={SearchX}
                  titulo={busca ? "Não encontramos essa palavra por aqui" : "Esta página ainda está em branco"}
                  texto={busca ? "Tente uma palavra mais curta ou olhe todas as histórias." : "Se Deus fez algo assim na sua vida, a sua história pode ser a primeira."}
                  acao={
                    <>
                      <LinkBotao href="/testemunhos" scroll={false} variante="suave">
                        Ver todas as histórias
                      </LinkBotao>
                      {!busca && <BotaoContar />}
                    </>
                  }
                />
              ) : (
                <EstadoVazio icone={PenLine} titulo="O mural espera a primeira história" texto="Deus tem feito muita coisa nesta casa. Que tal começar pela sua?" acao={<BotaoContar />} />
              )}
            </Recipiente>
          )
        )}
      </section>
    </>
  );
}
