import { ArrowRight } from "lucide-react";
import { LinkBotao } from "@/components/ui/Botao";
import { SeloExemplo } from "@/components/ui/Selo";
import { Recipiente } from "@/components/ui/Texto";
import { ROTULO_CATEGORIA_TESTEMUNHO } from "@/lib/dominio";
import type { Testemunho } from "@/server/testemunhos";

/** As primeiras frases, sem cortar no meio. */
function comeco(historia: string, limite = 330): string {
  const texto = historia.replace(/\s+/g, " ").trim();
  if (texto.length <= limite) return texto;
  const corte = texto.slice(0, limite);
  const ponto = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf("! "), corte.lastIndexOf("? "));
  return ponto > limite * 0.45 ? corte.slice(0, ponto + 1) : `${corte.slice(0, corte.lastIndexOf(" "))}...`;
}

/** Uma história da casa, contada em letras grandes. As fotos ficam de fora: história e rosto não se misturam. */
export function TestemunhoEmDestaque({ testemunho: t }: { testemunho: Testemunho | null }) {
  return (
    <section aria-labelledby="testemunho-titulo" className="arco-baixo-reto bg-bege pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-28 lg:pt-48">
      <Recipiente>
        {t ? (
          <article className="grid gap-x-20 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div>
              <p className="text-guia font-semibold text-marrom">O que Deus tem feito: {ROTULO_CATEGORIA_TESTEMUNHO[t.categoria].toLowerCase()}</p>
              <h2 id="testemunho-titulo" className="mt-4 text-[clamp(2.25rem,1.3rem+4vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.05em] text-marrom">
                {t.titulo}
              </h2>
            </div>
            <div className="lg:pt-14">
              <p className="text-guia leading-relaxed">{comeco(t.historia)}</p>
              <p className="mt-5 font-bold">{t.nome}</p>
              {t.exemplo && <SeloExemplo className="mt-1 text-marrom!" />}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <LinkBotao href={`/testemunhos/${t.id}`} iconeDepois={ArrowRight} tamanho="grande">
                  Ler a história inteira
                </LinkBotao>
                <LinkBotao href="/testemunhos" variante="texto">
                  Ver o mural
                </LinkBotao>
              </div>
            </div>
          </article>
        ) : (
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="testemunho-titulo" className="text-titulo text-marrom">
              A sua história pode ser a primeira daqui
            </h2>
            <p className="mt-4 text-guia text-marrom">O que Deus fez por você pode ser a esperança que alguém procura hoje.</p>
            <LinkBotao href="/testemunhos" className="mt-7">
              Contar o que Deus fez
            </LinkBotao>
          </div>
        )}
      </Recipiente>
    </section>
  );
}
