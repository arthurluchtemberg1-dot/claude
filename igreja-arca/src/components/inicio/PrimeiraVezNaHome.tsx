import { ArrowRight } from "lucide-react";
import { textoDuracao } from "@/components/cultos/CapituloCulto";
import { LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { FotoArco } from "@/components/ui/Foto";
import { Recipiente } from "@/components/ui/Texto";
import type { NomeFoto } from "@/lib/fotos";

/** Frase honesta sobre a duração, a partir dos cultos cadastrados. */
export function fraseDuracao(duracoes: number[]): string {
  if (duracoes.length === 0) return "A equipe te conta quando você chegar.";
  const menor = Math.min(...duracoes);
  const maior = Math.max(...duracoes);
  return menor === maior ? `Mais ou menos ${textoDuracao(maior)}.` : `De ${textoDuracao(menor)} a ${textoDuracao(maior)}, conforme o culto.`;
}

/** Para quem nunca veio: o que esperar, sem mistério. */
export function PrimeiraVezNaHome({ foto, duracoes, destaque }: { foto: NomeFoto; duracoes: number[]; destaque: boolean }) {
  const respostas = [
    ["Que roupa eu uso?", "A que você já está usando. Aqui ninguém repara nisso."],
    ["Quanto tempo dura?", `${fraseDuracao(duracoes)} Tem louvor, Palavra e oração.`],
    ["Posso levar as crianças?", "Pode e deve. Elas têm um espaço preparado com carinho."],
    ["E se eu for sozinho?", "Alguém da equipe de acolhimento te recebe na porta e fica por perto."],
  ];
  return (
    <section aria-labelledby="primeira-titulo" className={cx("overflow-hidden", destaque ? "arco-baixo-reto bg-bege pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-28 lg:pt-44" : "pb-6 pt-16 sm:pt-24")}>
      <Recipiente className="grid items-center gap-x-20 gap-y-12 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-x-28">
        <FotoArco foto={foto} forma="janela" proporcao="4/5" tamanhos="(min-width: 78rem) 30rem, (min-width: 48rem) 40vw, 80vw" classeCaixa="ao-rolar mx-auto w-[76%] md:w-full" />
        <div>
          <h2 id="primeira-titulo" className="text-titulo text-marrom">
            Primeira vez na Arca?
          </h2>
          <p className={cx("mt-3.5 max-w-[46ch] text-guia", destaque ? "text-marrom" : "text-suave")}>Dá um friozinho na barriga entrar em um lugar novo. Por isso, a gente já te conta como é.</p>
          <dl className={cx("mt-8 grid gap-x-10 gap-y-6 border-t-[1.5px] pt-7 xl:grid-cols-2", "border-areia")}>
            {respostas.map(([p, r]) => (
              <div key={p}>
                <dt className="text-cartao text-marrom">{p}</dt>
                <dd className={cx("mt-1", destaque ? "text-marrom" : "text-suave")}>{r}</dd>
              </div>
            ))}
          </dl>
          <LinkBotao href="/primeira-vez" tamanho="grande" iconeDepois={ArrowRight} className="mt-9">
            Ver como é um culto
          </LinkBotao>
        </div>
      </Recipiente>
    </section>
  );
}
