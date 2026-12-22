import { ChevronDown, MapPin, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { AgendaCulto } from "@/components/cultos/AgendaCulto";
import { paraTela } from "@/components/cultos/tipos";
import { fraseDuracao } from "@/components/inicio/PrimeiraVezNaHome";
import { LinkBotao } from "@/components/ui/Botao";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { cx } from "@/components/ui/cx";
import { FotoArco } from "@/components/ui/Foto";
import { IconeInstagram } from "@/components/ui/IconeInstagram";
import { Recipiente, Secao } from "@/components/ui/Texto";
import type { NomeFoto } from "@/lib/fotos";
import { formatarHora, nomeDiaSemana } from "@/lib/tempo";
import { obterConfig, TEXTO_ENDERECO_PENDENTE, urlComoChegar, urlWhatsapp } from "@/server/config";
import { listarCultos, minhasPresencas } from "@/server/cultos";
import { atorAtual } from "@/server/sessao";

export const metadata: Metadata = {
  title: "Primeira vez na Arca",
  description: "O que esperar do seu primeiro culto na Igreja Arca: como é a chegada, quanto tempo dura, o espaço das crianças e quem vai te receber.",
  alternates: { canonical: "/primeira-vez" },
};

const MOMENTOS: { quando: string; titulo: string; texto: string; foto?: NomeFoto }[] = [
  { quando: "Antes", titulo: "Você decide vir, e isso já é muito", texto: "Não precisa se preparar, decorar nada nem resolver a vida primeiro. Se quiser, confirme presença por aqui, e a equipe já fica sabendo que tem gente chegando." },
  { quando: "Na chegada", titulo: "Alguém te recebe na porta", texto: "A equipe de acolhimento chega antes de todo mundo para isso. Diga que é a sua primeira vez: eles te mostram onde fica cada coisa e sentam com você, se você quiser companhia.", foto: "familia" },
  { quando: "No louvor", titulo: "A casa canta junto", texto: "As letras aparecem na projeção. Tem gente que levanta as mãos, tem gente que fecha os olhos, tem gente que só escuta. Fique como for melhor para você.", foto: "voz" },
  { quando: "Na Palavra", titulo: "Uma mensagem para a vida de verdade", texto: "A gente abre a Bíblia e conversa sobre o que ela diz para a semana que está começando. Se não tiver uma Bíblia, venha assim mesmo." },
  { quando: "Na oração", titulo: "Se quiser, alguém ora com você", texto: "Há sempre espaço para orar por quem precisa. Você pode pedir, pode ficar no seu lugar e pode chorar também. Ninguém vai estranhar.", foto: "maosOracao" },
  { quando: "Depois", titulo: "Ninguém vai embora correndo", texto: "É a hora de conhecer gente, trocar uma ideia e tirar dúvidas. Fique o tempo que quiser." },
];

export default async function PaginaPrimeiraVez() {
  const agora = new Date();
  const eu = await atorAtual();
  const [cfg, cultos, minhas] = await Promise.all([obterConfig(), listarCultos(), eu ? minhasPresencas(eu, agora) : null]);
  const mapa = urlComoChegar(cfg);
  const zap = urlWhatsapp(cfg, "Oi! Quero conhecer a Igreja Arca. É a minha primeira vez.");
  // O culto em que as várias gerações se encontram é o mais tranquilo para quem vem conhecer.
  const sugerido = cultos.find((c) => c.id === "domingo-manha") ?? cultos.find((c) => c.diaSemana === 0) ?? cultos[0];

  const perguntas: [string, string][] = [
    ["Que roupa eu uso?", "A que te deixa à vontade. Bermuda, vestido, uniforme do trabalho: tudo bem. A gente repara em você, não na roupa."],
    ["Quanto tempo dura um culto?", `${fraseDuracao(cultos.map((c) => c.duracaoMin))} Se precisar sair antes, saia tranquilo.`],
    ["Tem lugar para as crianças?", "Tem, e elas são muito bem-vindas. Existe um espaço preparado para elas, com gente que ama cuidar. Ao confirmar presença, conte quantas crianças vêm, e a equipe se organiza."],
    ["Posso ir sozinho?", "Pode. Muita gente chega só. Procure alguém do acolhimento na entrada, e você não vai ficar sem companhia."],
    ["Nunca fui a uma igreja. Vou me sentir perdido?", "Talvez um pouquinho no começo, e é normal. Ninguém espera que você saiba o que fazer. Observe, pergunte, participe só do que fizer sentido."],
    ["Estou afastado há muito tempo. Posso voltar?", "A porta nunca fechou. Você não precisa explicar por onde andou para ser recebido com carinho."],
  ];

  return (
    <>
      <CabecalhoPagina
        forma="portal"
        foto="comunhao"
        titulo="Venha como você está"
        texto="Se é a sua primeira vez na Arca, esta página é um abraço adiantado. Aqui você descobre como tudo acontece, para chegar já se sentindo em casa."
        acoes={
          <>
            <LinkBotao href="#vir" tamanho="grande">
              Escolher o dia de vir
            </LinkBotao>
            <LinkBotao href="#perguntas" variante="texto" tamanho="grande">
              Tenho dúvidas
            </LinkBotao>
          </>
        }
      />

      <Secao id="como-e" titulo="Do portão ao último abraço" texto="É mais ou menos assim que acontece.">
        <ol>
          {MOMENTOS.map((m, i) => (
            <li key={m.quando} className="grid gap-x-12 gap-y-2 border-t-[1.5px] border-areia py-8 sm:py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_10.5rem] lg:gap-x-20">
              <p className="text-[clamp(1.75rem,1.3rem+1.8vw,3rem)] font-extrabold leading-none tracking-[-0.05em] text-marrom/55">{m.quando}</p>
              <div className={cx(m.foto && "max-md:grid max-md:grid-cols-[1fr_6.5rem] max-md:gap-5")}>
                <div>
                  <h3 className="text-secao text-marrom">{m.titulo}</h3>
                  <p className="mt-2.5 max-w-[52ch] text-suave">{m.texto}</p>
                </div>
                {m.foto && <FotoArco foto={m.foto} proporcao="3/4" tamanhos="7rem" classeCaixa="md:hidden" />}
              </div>
              {m.foto && <FotoArco foto={m.foto} proporcao="3/4" tamanhos="11rem" classeCaixa={cx("ao-rolar max-md:hidden", i % 2 === 1 ? "-my-4" : "-my-4")} />}
            </li>
          ))}
        </ol>
      </Secao>

      <Secao id="perguntas" tom="bege" arco>
        <div className="grid gap-x-20 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <h2 className="text-titulo text-marrom">Pode perguntar</h2>
            <p className="mt-3.5 max-w-[36ch] text-guia text-marrom">Toda dúvida é boa. Estas são as que passam pela cabeça de quase todo mundo.</p>
          </div>
          <div className="border-t-[1.5px] border-areia">
            {perguntas.map(([p, r]) => (
              <details key={p} className="group border-b-[1.5px] border-areia">
                <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 text-cartao text-marrom [&::-webkit-details-marker]:hidden">
                  {p}
                  <ChevronDown aria-hidden className="size-6 shrink-0 transition-transform duration-300 ease-casa group-open:rotate-180" strokeWidth={1.8} />
                </summary>
                <p className="max-w-[58ch] pb-6">{r}</p>
              </details>
            ))}
          </div>
        </div>
      </Secao>

      <section id="vir" aria-labelledby="vir-titulo" className="pt-16 sm:pt-24 lg:pt-28">
        <Recipiente className="grid items-start gap-x-20 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 id="vir-titulo" className="text-titulo text-marrom">
              Tem um lugar esperando por você
            </h2>
            {sugerido && (
              <>
                <p className="mt-4 max-w-[48ch] text-guia text-suave">
                  Para conhecer a família, a gente sugere o {sugerido.nome}, {nomeDiaSemana(sugerido.diaSemana).toLowerCase()} às {formatarHora(sugerido.hora)}.
                </p>
                <div className="mt-7 rounded-cartao bg-branco p-5 shadow-suave sm:p-7">
                  <AgendaCulto
                    culto={paraTela(sugerido)}
                    agora={agora}
                    presencas={(minhas?.proximas ?? []).filter((p) => p.cultoId === sugerido.id).map((p) => ({ data: p.data, acompanhantes: p.acompanhantes, criancas: p.criancas }))}
                  />
                </div>
              </>
            )}
            <LinkBotao href="/cultos" variante="texto" className="mt-5">
              Prefiro outro dia ou horário
            </LinkBotao>
          </div>
          <div className="tom-escuro arco-baixo bg-profundo px-7 pb-9 pt-16 sm:px-11 sm:pb-12 sm:pt-20">
            <h3 className="text-secao">Como chegar e falar com a gente</h3>
            <p className="mt-6 flex items-start gap-3">
              <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-dourado" strokeWidth={1.8} />
              <span>
                {cfg.endereco || TEXTO_ENDERECO_PENDENTE}
                {cfg.endereco && cfg.enderecoComplemento && <span className="block text-suave">{cfg.enderecoComplemento}</span>}
              </span>
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {mapa && (
                <LinkBotao href={mapa} externo variante="claro">
                  Como chegar
                </LinkBotao>
              )}
              {zap && (
                <LinkBotao href={zap} externo variante="contorno" icone={MessageCircle}>
                  Mandar um oi no WhatsApp
                </LinkBotao>
              )}
              {cfg.instagram && (
                <a href={`https://www.instagram.com/${encodeURIComponent(cfg.instagram)}/`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2.5 font-semibold underline decoration-dourado decoration-2 underline-offset-[6px]">
                  <IconeInstagram className="size-5" />@{cfg.instagram}
                  <span className="sr-only"> (abre em outra janela)</span>
                </a>
              )}
            </div>
            <p className="mt-8 border-t border-linha pt-6 text-suave">Chegue uns minutinhos antes. Assim dá tempo de respirar, conhecer alguém e escolher o seu lugar com calma.</p>
          </div>
        </Recipiente>
      </section>
    </>
  );
}
