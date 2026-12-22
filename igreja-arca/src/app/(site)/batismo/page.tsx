import { CalendarHeart } from "lucide-react";
import Link from "next/link";
import { NivelDaAgua, Reflexo } from "@/components/batismo/Aguas";
import { PassosDeFe } from "@/components/batismo/PassosDeFe";
import { Trilha } from "@/components/batismo/Trilha";
import { linkConta } from "@/components/conta/motivos";
import { classesBotao, Foto, FotoArco, LinkBotao, Manuscrita, Recipiente, Secao, SeloExemplo } from "@/components/ui";
import { INFO_PASSO_TRILHA, PASSOS_TRILHA } from "@/lib/dominio";
import { formatarDataHora } from "@/lib/tempo";
import { proximosEventos } from "@/server/avisos";
import { minhasSolicitacoes, minhaTrilha, type PassoDaTrilha } from "@/server/pastoral";
import { atorAtual } from "@/server/sessao";

export const metadata = { title: "Batismo & Família", description: "O que significa o batismo, como se preparar e quais são os próximos passos de fé na Igreja Arca." };

const MOMENTOS = [
  { momento: "descer", titulo: "Você desce", texto: "Entrar na água é deixar para trás quem você era sem Jesus. A culpa, o medo e a velha história não precisam sair dali com você." },
  { momento: "agua", titulo: "A água te cobre", texto: "É um instante só, mas diz muito: assim como Jesus foi sepultado, a vida antiga também fica ali. Você não está sozinho, tem gente te segurando." },
  { momento: "subir", titulo: "Você sobe", texto: "E sobe para uma vida nova, com a igreja em volta celebrando. É festa de família, porque alguém da casa nasceu de novo." },
] as const;

const DIA = [
  ["Antes", "Alguém da liderança conversa com você, ouve a sua história e combina a data, o horário e o local."],
  ["Na hora", "Diante da igreja, você declara a sua fé e entra na água com quem vai te batizar. É simples, e ninguém esquece."],
  ["Depois", "A casa celebra com você. E a caminhada continua, com a família por perto."],
] as const;

const LEVAR = ["Uma toalha", "Uma muda de roupa completa, inclusive a de baixo", "Roupa confortável, que possa molhar e não fique transparente", "Chinelo e uma sacola para a roupa molhada", "Quem você ama, para celebrar junto"];

const TRILHA_ABERTA: PassoDaTrilha[] = PASSOS_TRILHA.map((passo) => ({ passo, ...INFO_PASSO_TRILHA[passo], concluido: false, emAndamento: false, podeDesmarcar: false }));

export default async function Pagina() {
  const eu = await atorAtual();
  const [solicitacoes, trilha, batismos] = await Promise.all([eu ? minhasSolicitacoes(eu) : [], eu ? minhaTrilha(eu) : TRILHA_ABERTA, proximosEventos(eu, ["batismo"], 1)]);
  const proximo = batismos[0];

  return (
    <>
      <header data-topo="escuro" className="tom-escuro relative isolate overflow-hidden bg-profundo">
        <Recipiente className="pt-[calc(var(--altura-topo)+2.75rem)] text-center sm:pt-[calc(var(--altura-topo)+4rem)]">
          <h1 className="mx-auto max-w-[15ch] text-exibir">
            Um novo começo, com a <Manuscrita>família</Manuscrita> por perto
          </h1>
          <p className="mx-auto mt-6 max-w-[46ch] text-guia font-medium">O batismo é o dia em que você diz diante de todos: eu pertenço a Jesus. E ninguém precisa dizer isso sozinho.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {/* <a> comum: a âncora abre o formulário certo na própria página. */}
            <a href="#batizar" className={classesBotao({ variante: "claro", tamanho: "grande" })}>
              Quero me batizar
            </a>
            <a href="#passos" className={classesBotao({ variante: "contorno", tamanho: "grande" })}>
              Dar outro passo
            </a>
          </div>
          <div className="arco-caixa mx-auto mt-12 max-w-[46rem] sm:mt-16">
            <div className="relative aspect-[1/0.86] overflow-hidden rounded-t-full sm:aspect-[2/1.12]">
              <Foto foto="familia" corte="auto" prioridade tamanhos="(min-width: 48rem) 46rem, 92vw" className="absolute inset-0" />
              <span aria-hidden className="absolute inset-0 bg-linear-to-t from-profundo/70 via-transparent to-transparent" />
            </div>
          </div>
        </Recipiente>
        <Reflexo className="block h-32 w-full sm:h-48" />
      </header>

      <Secao titulo="O que acontece quando alguém desce às águas">
        <ol className="grid gap-12 md:grid-cols-3 md:gap-10 lg:gap-16">
          {MOMENTOS.map((m) => (
            <li key={m.momento} className="ao-rolar flex items-start gap-6 md:block">
              <NivelDaAgua momento={m.momento} className="w-20 shrink-0 md:w-32" />
              <div className="md:mt-7">
                <h3 className="text-secao text-marrom">{m.titulo}</h3>
                <p className="mt-2 text-suave md:mt-3 md:text-guia">{m.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </Secao>

      <Recipiente className="grid items-center gap-12 pb-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24 lg:pb-28">
        <FotoArco foto="comunhao" forma="janela" proporcao="4/5" tamanhos="(min-width: 64rem) 28rem, 80vw" classeCaixa="mx-auto w-[min(80%,24rem)] lg:w-full lg:max-w-[28rem]" />
        <div>
          <h2 className="text-titulo text-marrom">Por que se batizar</h2>
          <div className="mt-6 space-y-5 text-guia">
            <p>Porque Jesus também foi batizado, e pediu que quem decidisse segui-lo desse este mesmo passo.</p>
            <p>A água não faz mágica. Ela mostra por fora o que Jesus já começou por dentro. É como uma aliança: não cria o amor, mas conta para o mundo que ele existe.</p>
            <p>E batismo não é prêmio para quem já acertou tudo. É começo. Se você está esperando ficar pronto, talvez já tenha esperado demais.</p>
          </div>
          <blockquote className="mt-9 border-l-[3px] border-dourado pl-6">
            <p className="text-secao text-marrom">Fomos sepultados com Cristo no batismo para que, assim como ele ressuscitou, a gente também viva uma vida nova.</p>
            <footer className="mt-3 text-[0.9375rem] text-suave">Romanos 6.4, em paráfrase livre</footer>
          </blockquote>
        </div>
      </Recipiente>

      <Secao tom="escuro" arco>
        <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-24">
          <div>
            <h2 className="text-titulo">Como costuma ser o dia</h2>
            <dl className="mt-8 divide-y divide-linha border-y border-linha">
              {DIA.map(([quando, texto]) => (
                <div key={quando} className="grid gap-1 py-6 sm:grid-cols-[7.5rem_1fr] sm:gap-6">
                  <dt className="text-cartao text-areia">{quando}</dt>
                  <dd className="text-guia">{texto}</dd>
                </div>
              ))}
            </dl>
            {proximo?.eventoEm && (
              <p className="mt-8 flex items-start gap-4">
                <CalendarHeart aria-hidden className="mt-0.5 size-6 shrink-0 text-dourado" strokeWidth={1.7} />
                <span>
                  <Link href={`/avisos/${proximo.id}`} className="font-bold underline decoration-dourado decoration-2 underline-offset-4 hover:decoration-current">
                    {proximo.titulo}
                  </Link>
                  <span className="block text-suave first-letter:uppercase">{formatarDataHora(proximo.eventoEm)}</span>
                  {proximo.exemplo && <SeloExemplo />}
                </span>
              </p>
            )}
          </div>
          <div className="arco-baixo tom-claro self-start bg-bege px-7 pb-9 pt-14 sm:px-10">
            <h2 className="text-secao text-marrom">O que costuma ajudar</h2>
            <ul className="mt-5 divide-y-[1.5px] divide-areia">
              {LEVAR.map((item) => (
                <li key={item} className="py-3.5 font-medium">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[0.9375rem]">É só uma sugestão para você se organizar. A equipe confirma com você tudo o que vai precisar e os detalhes do dia.</p>
          </div>
        </div>
      </Secao>

      <Secao id="passos" tom="bege" titulo="Qual é o seu próximo passo?" texto={<span className="text-preto">Escolha um. Cada pedido vai direto para a liderança, e alguém fala com você.</span>}>
        <PassosDeFe solicitacoes={solicitacoes} telefone={eu?.telefone ?? ""} />
      </Secao>

      <Secao id="trilha">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-titulo text-marrom">A trilha de quem está começando</h2>
            <p className="mt-4 max-w-[42ch] text-guia text-suave">{eu ? "Vá no seu tempo. O app marca sozinho o que já sabe, e você marca o que viveu fora daqui." : "Cinco passos, sem pressa e sem prova no final. Com uma conta, você acompanha a sua caminhada por aqui."}</p>
            {!eu && (
              <LinkBotao href={linkConta("/cadastro", "/perfil#trilha")} className="mt-7">
                Começar a minha trilha
              </LinkBotao>
            )}
          </div>
          <Trilha passos={trilha} interativa={!!eu} />
        </div>
      </Secao>
    </>
  );
}
