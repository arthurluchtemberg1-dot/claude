import { CalendarHeart, HandHeart, LockKeyhole, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { LinhaAgenda } from "@/components/avisos/LinhaAgenda";
import { linkConta } from "@/components/conta/motivos";
import { ItemPedido, PedidoRespondido } from "@/components/oracao/ItemPedido";
import { PedirOracao } from "@/components/oracao/PedirOracao";
import { PedidoIndisponivel, TelaPedido } from "@/components/oracao/TelaPedido";
import { MostrarAtivo } from "@/components/testemunhos/MostrarAtivo";
import { Filtros } from "@/components/ui/Abas";
import { LinkBotao } from "@/components/ui/Botao";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Recipiente, Secao } from "@/components/ui/Texto";
import { FILTROS_PEDIDO, ROTULO_FILTRO_PEDIDO, temPapel, type FiltroPedido } from "@/lib/dominio";
import { podeVerPrivados } from "@/server/auth";
import { proximosEncontros } from "@/server/avisos";
import { listarPedidos, listarPedidosPrivados, meusPedidos, obterPedido, type PedidoOracao } from "@/server/oracao";
import { atorAtual } from "@/server/sessao";

export const metadata: Metadata = {
  title: "Oração",
  description: "Escreva o seu pedido e deixe a família Arca orar com você. Você escolhe quem pode ver.",
};

const VAZIO: Record<string, { titulo: string; texto: string; pedir: boolean }> = {
  recentes: { titulo: "O mural está em silêncio", texto: "Se tem algo pesando aí dentro, comece você. A família ora junto.", pedir: true },
  urgentes: { titulo: "Nenhum pedido urgente agora", texto: "Graças a Deus. Que tal orar por um dos pedidos recentes?", pedir: false },
  respondidos: { titulo: "As respostas vão aparecer aqui", texto: "Quando alguém marcar que Deus respondeu, a casa inteira comemora nesta página.", pedir: false },
  meus: { titulo: "Você ainda não fez nenhum pedido", texto: "Pode ser grande ou pequeno. Ninguém ora sozinho nesta casa.", pedir: true },
  reservados: { titulo: "Nenhum pedido reservado esperando", texto: "Quando alguém confiar um pedido à equipe, ele aparece só aqui.", pedir: false },
};

function Lista({ pedidos, agora }: { pedidos: PedidoOracao[]; agora: Date }) {
  const respondidos = pedidos.filter((p) => p.status === "respondido");
  const urgentes = pedidos.filter((p) => p.status === "ativo" && p.urgente);
  const demais = pedidos.filter((p) => p.status !== "respondido" && !urgentes.includes(p));
  return (
    <>
      {urgentes.length > 0 && (
        <section aria-labelledby="urgentes-titulo" className="tom-escuro arco-baixo bg-profundo px-5 pb-4 pt-14 sm:px-10 sm:pb-6 sm:pt-20">
          <h3 id="urgentes-titulo" className="text-secao text-areia">
            Precisam de oração agora
          </h3>
          <ul className="divide-y divide-linha">
            {urgentes.map((p) => (
              <ItemPedido key={p.id} p={p} agora={agora} />
            ))}
          </ul>
        </section>
      )}
      {demais.length > 0 && (
        <ul className="divide-y-[1.5px] divide-areia">
          {demais.map((p) => (
            <ItemPedido key={p.id} p={p} agora={agora} />
          ))}
        </ul>
      )}
      {respondidos.length > 0 && (
        <ul className="space-y-6 pt-6 first:pt-0">
          {respondidos.map((p) => (
            <PedidoRespondido key={p.id} p={p} agora={agora} />
          ))}
        </ul>
      )}
    </>
  );
}

function QuemVe({ icone, titulo, children }: { icone: ReactNode; titulo: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span aria-hidden className="flex h-12 w-10 shrink-0 items-end justify-center rounded-t-full rounded-b-lg bg-bege pb-2.5 text-marrom">
        {icone}
      </span>
      <div>
        <p className="font-semibold">{titulo}</p>
        <p className="mt-1 text-[0.9375rem] leading-relaxed text-suave">{children}</p>
      </div>
    </div>
  );
}

export default async function Oracao({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await searchParams;
  const agora = new Date();
  const eu = await atorAtual();

  if (typeof p.pedido === "string" && p.pedido) {
    const pedido = await obterPedido(eu, p.pedido);
    if (!pedido) return <PedidoIndisponivel id={p.pedido} logado={!!eu} />;
    return <TelaPedido key={pedido.id} p={pedido} agora={agora} festa={p.festa === "1"} admin={temPapel(eu?.papel, "admin")} />;
  }

  const equipe = podeVerPrivados(eu);
  if (!eu && (p.ver === "meus" || p.ver === "reservados")) redirect(linkConta("/entrar", `/oracao?ver=${p.ver}`, "oracao"));
  const filtro: FiltroPedido = FILTROS_PEDIDO.find((f) => f === p.filtro) ?? "recentes";
  const vista = eu && p.ver === "meus" ? "meus" : equipe && p.ver === "reservados" ? "reservados" : filtro;

  const [pedidos, encontros] = await Promise.all([
    vista === "meus" ? meusPedidos(eu) : vista === "reservados" ? listarPedidosPrivados(eu, true) : listarPedidos(eu, { filtro, limite: 60 }),
    proximosEncontros(eu),
  ]);

  const opcoes = [
    ...FILTROS_PEDIDO.map((f) => ({ valor: f as string, rotulo: ROTULO_FILTRO_PEDIDO[f], href: f === "recentes" ? "/oracao" : `/oracao?filtro=${f}` })),
    ...(eu ? [{ valor: "meus", rotulo: "Meus pedidos", href: "/oracao?ver=meus" }] : []),
    ...(equipe ? [{ valor: "reservados", rotulo: "Reservados", href: "/oracao?ver=reservados" }] : []),
  ];
  const aqui = vista === "meus" || vista === "reservados" ? `/oracao?ver=${vista}` : vista === "recentes" ? "/oracao" : `/oracao?filtro=${vista}`;
  const vazio = VAZIO[vista]!;

  return (
    <>
      <CabecalhoPagina
        forma="imersivo"
        altura="media"
        foto="joelhos"
        titulo="Ninguém ora sozinho nesta casa"
        texto="Escreva o que está no seu coração. A família dobra os joelhos com você."
        acoes={
          <>
            <PedirOracao variante="claro" abrirSozinho={p.pedir === "1"} />
            <LinkBotao href="#comunhao" variante="contorno" tamanho="grande">
              Próximos encontros
            </LinkBotao>
          </>
        }
      />

      <section aria-labelledby="mural-titulo" className="pb-20 pt-8 sm:pb-28 sm:pt-12">
        <Recipiente>
          <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-x-24">
            <div className="min-w-0">
              <h2 id="mural-titulo" className="text-titulo text-marrom">
                {vista === "meus" ? "Os seus pedidos" : vista === "reservados" ? "Confiados à equipe" : vista === "respondidos" ? "Deus respondeu" : "Vamos orar uns pelos outros"}
              </h2>
              <MostrarAtivo className="mt-6">
                <Filtros rotulo="Filtrar pedidos" valor={vista} opcoes={opcoes} />
              </MostrarAtivo>
              {vista === "reservados" && (
                <p className="mt-6 flex items-start gap-3 rounded-campo bg-bege px-5 py-4">
                  <LockKeyhole aria-hidden className="mt-0.5 size-5 shrink-0 text-marrom" strokeWidth={1.8} />
                  Só a liderança e a intercessão enxergam esta lista. O que está aqui não se comenta fora daqui.
                </p>
              )}
              <div className="mt-7">
                {pedidos.length > 0 ? (
                  <Lista pedidos={pedidos} agora={agora} />
                ) : (
                  <EstadoVazio
                    icone={HandHeart}
                    titulo={vazio.titulo}
                    texto={vazio.texto}
                    acao={
                      vazio.pedir ? (
                        <PedirOracao />
                      ) : (
                        <LinkBotao href="/oracao" scroll={false} variante="suave">
                          Ver os pedidos recentes
                        </LinkBotao>
                      )
                    }
                  />
                )}
              </div>
            </div>

            <aside aria-label="Quem pode ver os pedidos" className="space-y-7 border-t-[1.5px] border-areia pt-8 lg:sticky lg:top-[calc(var(--altura-topo)+2rem)] lg:self-start lg:border-l-[1.5px] lg:border-t-0 lg:pl-9 lg:pt-1">
              <p className="text-secao text-marrom">Você escolhe quem vê</p>
              <QuemVe icone={<UsersRound className="size-5" strokeWidth={1.8} />} titulo="Pedido público">
                Fica no mural para toda a família orar. Quem não tem conta também lê, mas vê só o primeiro nome.
              </QuemVe>
              <QuemVe icone={<LockKeyhole className="size-5" strokeWidth={1.8} />} titulo="Pedido reservado">
                Não aparece no mural. Só a liderança e a equipe de intercessão conseguem abrir.
              </QuemVe>
              <p className="text-[0.9375rem] leading-relaxed text-suave">Nos dois casos você pode esconder o seu nome. Só a administração fica sabendo quem pediu, para poder cuidar de você.</p>
              <PedirOracao variante="primario" className="w-full" />
            </aside>
          </div>
        </Recipiente>
      </section>

      <Secao id="comunhao" tom="bege" arco className="-mb-[calc(4rem+clamp(3.75rem,11vw,10rem))] pb-[calc(3.5rem+clamp(3.75rem,11vw,10rem))]! sm:-mb-[calc(6rem+clamp(3.75rem,11vw,10rem))] [&_.text-guia]:text-marrom" titulo="A gente também ora com a mesa posta" texto="Santa Ceia, encontro de mulheres, encontro de homens. Tem lugar para você em cada um deles.">
        {encontros.length > 0 ? (
          <ul className="border-b-[1.5px] border-areia [&_.text-suave]:text-marrom">
            {encontros.map((a) => (
              <LinhaAgenda key={a.id} a={a} agora={agora} voltar={aqui} />
            ))}
          </ul>
        ) : (
          <EstadoVazio
            icone={CalendarHeart}
            titulo="O próximo encontro ainda não tem data"
            texto="Assim que a liderança marcar, você confirma presença por aqui. Os cultos da semana seguem de portas abertas."
            acao={<LinkBotao href="/cultos">Ver os cultos</LinkBotao>}
            className="[&_.text-suave]:text-marrom"
          />
        )}
      </Secao>
    </>
  );
}
