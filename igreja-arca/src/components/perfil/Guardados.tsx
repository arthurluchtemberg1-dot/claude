import { BookHeart, CalendarCheck, HandHeart, HeartHandshake, MessageCircleHeart } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { StatusSolicitacao } from "@/components/batismo/StatusSolicitacao";
import { MinhasInscricoes } from "@/components/servir/MinhasInscricoes";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { LinkBotao } from "@/components/ui/Botao";
import { Abas } from "@/components/ui/Abas";
import { Selo, SeloExemplo, TOM_STATUS } from "@/components/ui/Selo";
import { ROTULO_CATEGORIA_TESTEMUNHO, ROTULO_STATUS_MODERACAO, ROTULO_TIPO_SOLICITACAO } from "@/lib/dominio";
import { formatarDataLonga, formatarDia, horaDoInstante } from "@/lib/tempo";
import type { MeuPerfil } from "@/server/perfil";

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function Lista({ children }: { children: ReactNode }) {
  return <ul className="divide-y-[1.5px] divide-bege">{children}</ul>;
}

/** Tudo o que a pessoa já deixou na casa, em abas. */
export function Guardados({ p }: { p: MeuPerfil }) {
  const anteriores = p.presencas.anteriores;
  return (
    <Abas
      rotulo="O que você guardou na casa"
      abas={[
        {
          id: "pedidos",
          rotulo: "Pedidos de oração",
          contagem: p.pedidos.length,
          conteudo: p.pedidos.length ? (
            <Lista>
              {p.pedidos.map((x) => (
                <li key={x.id} className="py-6 first:pt-0">
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <Selo tom={x.status === "respondido" ? "feito" : "neutro"}>{x.status === "respondido" ? "Deus respondeu" : x.status === "arquivado" ? "Arquivado" : x.privado ? "Reservado à liderança e intercessão" : "A família está orando"}</Selo>
                    {x.urgente && x.status === "ativo" && <Selo tom="alerta">Urgente</Selo>}
                    {x.exemplo && <SeloExemplo />}
                  </div>
                  <p className="line-clamp-4 max-w-[62ch] whitespace-pre-line text-guia">{x.texto}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 text-[0.9375rem] text-suave">
                    <span>
                      {formatarDia(x.criadoEm)}. {x.oracoes === 0 ? "Seu pedido já está na casa" : x.oracoes === 1 ? "1 pessoa orou por você" : `${x.oracoes} pessoas oraram por você`}
                      {x.comentarios > 0 && `, ${plural(x.comentarios, "palavra de apoio", "palavras de apoio")}`}
                    </span>
                    <Link href={`/oracao?pedido=${x.id}`} className="inline-flex min-h-11 items-center font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4">
                      Abrir o pedido
                    </Link>
                  </p>
                </li>
              ))}
            </Lista>
          ) : (
            <EstadoVazio icone={HandHeart} titulo="Ninguém ora sozinho aqui" texto="Quando você pedir oração, o pedido fica guardado neste lugar, com quem orou por você." acao={<LinkBotao href="/oracao">Pedir oração</LinkBotao>} />
          ),
        },
        {
          id: "testemunhos",
          rotulo: "Testemunhos",
          contagem: p.testemunhos.length,
          conteudo: p.testemunhos.length ? (
            <Lista>
              {p.testemunhos.map((t) => (
                <li key={t.id} className="py-6 first:pt-0">
                  <Selo tom={TOM_STATUS[t.status]}>{ROTULO_STATUS_MODERACAO[t.status]}</Selo>
                  <h3 className="mt-3 text-secao text-marrom">
                    <Link href={`/testemunhos/${t.id}`} className="decoration-dourado decoration-2 underline-offset-4 hover:underline">
                      {t.titulo}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-[0.9375rem] text-suave">
                    {ROTULO_CATEGORIA_TESTEMUNHO[t.categoria]}, {formatarDia(t.data)}
                    {t.anonimo && ". Publicado sem o seu nome"}
                    {t.glorias > 0 && `. ${plural(t.glorias, "Glória a Deus", "vezes Glória a Deus")}`}
                  </p>
                  {t.status === "recusado" && t.motivoRecusa && <p className="mt-3 max-w-[60ch] border-l-[3px] border-dourado pl-4">{t.motivoRecusa}</p>}
                </li>
              ))}
            </Lista>
          ) : (
            <EstadoVazio icone={BookHeart} titulo="A sua história pode acender a fé de alguém" texto="O que Deus já fez por você? Conte com as suas palavras." acao={<LinkBotao href="/testemunhos">Contar meu testemunho</LinkBotao>} />
          ),
        },
        {
          id: "inscricoes",
          rotulo: "Inscrições para servir",
          contagem: p.candidaturas.length,
          conteudo: p.candidaturas.length ? (
            <MinhasInscricoes candidaturas={p.candidaturas} />
          ) : (
            <EstadoVazio icone={HeartHandshake} titulo="Tem um lugar esperando as suas mãos" texto="Conheça os ministérios e conte onde você gostaria de servir." acao={<LinkBotao href="/servir">Conhecer os ministérios</LinkBotao>} />
          ),
        },
        {
          id: "lideranca",
          rotulo: "Com a liderança",
          contagem: p.solicitacoes.length,
          conteudo: p.solicitacoes.length ? (
            <ul className="space-y-10">
              {p.solicitacoes.map((s) => (
                <li key={s.id}>
                  <h3 className="text-cartao text-marrom">{ROTULO_TIPO_SOLICITACAO[s.tipo]}</h3>
                  <StatusSolicitacao s={s} />
                </li>
              ))}
            </ul>
          ) : (
            <EstadoVazio icone={MessageCircleHeart} titulo="A liderança está a uma mensagem daqui" texto="Batismo, membresia, um recomeço ou só uma conversa. Escolha por onde começar." acao={<LinkBotao href="/batismo#passos">Ver os próximos passos</LinkBotao>} />
          ),
        },
        {
          id: "historico",
          rotulo: "Cultos anteriores",
          contagem: anteriores.length,
          conteudo: anteriores.length ? (
            <Lista>
              {anteriores.map((x) => (
                <li key={x.id} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4 first:pt-0">
                  <span className="font-bold">{x.cultoNome}</span>
                  <span className="inline-block text-suave first-letter:uppercase">
                    {formatarDataLonga(x.data, true)}, às {horaDoInstante(x.inicio)}
                  </span>
                </li>
              ))}
            </Lista>
          ) : (
            <EstadoVazio icone={CalendarCheck} titulo="A sua história com os cultos começa aqui" texto="Depois que um culto confirmado por você acontece, ele fica guardado nesta lista." acao={<LinkBotao href="/cultos">Ver os cultos</LinkBotao>} />
          ),
        },
      ]}
    />
  );
}
