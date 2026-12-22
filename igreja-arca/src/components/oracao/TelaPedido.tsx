import { ArrowLeft, HeartHandshake, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { linkConta } from "@/components/conta/motivos";
import { Avatar } from "@/components/ui/Avatar";
import { LinkBotao } from "@/components/ui/Botao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { Recipiente } from "@/components/ui/Texto";
import { haQuantoTempo } from "@/lib/tempo";
import type { PedidoCompleto } from "@/server/oracao";
import { AcoesDoAutor } from "./AcoesDoAutor";
import { ApagarApoio, EscreverApoio } from "./Apoio";
import { BotaoOrei } from "./BotaoOrei";
import { linkPedido, QuemPediu } from "./ItemPedido";

function Voltar({ href = "/oracao" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 font-semibold text-marrom">
      <ArrowLeft aria-hidden className="size-5" strokeWidth={1.9} />
      Voltar ao mural
    </Link>
  );
}

/** A mesma resposta para pedido apagado, inexistente ou reservado: não confirma que ele existe. */
export function PedidoIndisponivel({ id, logado }: { id: string; logado: boolean }) {
  return (
    <Recipiente estreito className="py-10 sm:py-16">
      <h1 className="sr-only">Pedido de oração</h1>
      <EstadoVazio
        icone={HeartHandshake}
        titulo="Este pedido não está aberto para você"
        texto="Ele pode ter sido apagado ou estar guardado com a intercessão. O mural continua cheio de gente precisando da sua oração."
        acao={
          <>
            <LinkBotao href="/oracao">Orar pelo mural</LinkBotao>
            {!logado && (
              <LinkBotao href={linkConta("/entrar", linkPedido(id), "oracao")} variante="suave">
                Entrar na minha conta
              </LinkBotao>
            )}
          </>
        }
      />
    </Recipiente>
  );
}

export function TelaPedido({ p, agora, festa, admin }: { p: PedidoCompleto; agora: Date; /** Acabou de marcar "Deus respondeu". */ festa: boolean; admin: boolean }) {
  const respondido = !!p.respondidoEm && p.status === "respondido";
  const podeContar = p.meu && respondido && !p.testemunhoId;
  return (
    <Recipiente estreito className="pb-20 pt-6 sm:pb-28 sm:pt-10">
      <Voltar href={p.privado ? (p.meu ? "/oracao?ver=meus" : "/oracao?ver=reservados") : "/oracao"} />
      <h1 className="sr-only">Pedido de oração de {p.nome}</h1>

      {festa && podeContar && (
        <div className="arco-baixo tom-escuro mt-5 animate-surgir bg-profundo px-6 pb-10 pt-16 text-center sm:px-12 sm:pb-12 sm:pt-20">
          <p role="status" className="text-titulo">
            Glória a Deus!
          </p>
          <p className="mx-auto mt-4 max-w-[42ch] text-guia">Avisamos quem orou por você. Essa resposta também pode fortalecer a fé de alguém que ainda está esperando.</p>
          <LinkBotao href={`/testemunhos/novo?pedido=${encodeURIComponent(p.id)}`} variante="claro" tamanho="grande" className="mt-7">
            Contar como testemunho
          </LinkBotao>
          {(p.privado || p.anonimo) && <p className="mx-auto mt-5 max-w-[44ch] text-[0.9375rem] text-suave">O formulário já abre sem o seu nome. Você decide o que mostrar.</p>}
        </div>
      )}

      <article className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <QuemPediu p={p} agora={agora} />
          <div className="flex flex-wrap gap-2">
            {p.urgente && !respondido && <Selo tom="alerta">Urgente</Selo>}
            {respondido && <Selo tom="feito">Deus respondeu</Selo>}
            {p.status === "arquivado" && <Selo>Fora do mural</Selo>}
          </div>
        </div>
        <p className="mt-7 whitespace-pre-line text-[1.5rem] font-medium leading-[1.42] tracking-[-0.018em] [overflow-wrap:anywhere] sm:text-[1.875rem]">{p.texto}</p>
        {p.exemplo && <SeloExemplo className="mt-4" />}
        {p.privado && (
          <p className="mt-6 flex items-start gap-3 rounded-campo border-[1.5px] border-dashed border-campo px-5 py-4">
            <LockKeyhole aria-hidden className="mt-0.5 size-5 shrink-0 text-marrom" strokeWidth={1.8} />
            {p.meu ? "Pedido reservado. Além de você, só a liderança e a equipe de intercessão conseguem ler." : "Pedido reservado. O que está escrito aqui fica entre a equipe e Deus."}
          </p>
        )}
        {respondido && (
          <div className="mt-8 rounded-cartao bg-bege p-6 sm:p-9">
            <p className="font-semibold text-marrom">Deus respondeu {haQuantoTempo(p.respondidoEm!, agora)}</p>
            <p className="mt-3 whitespace-pre-line text-secao text-marrom [overflow-wrap:anywhere]">{p.respostaTexto || "Glória a Deus por esta resposta!"}</p>
            {p.testemunhoId && (
              <LinkBotao href={`/testemunhos/${p.testemunhoId}`} variante="contorno" className="mt-6 text-marrom">
                Ler o testemunho
              </LinkBotao>
            )}
            {podeContar && !festa && (
              <LinkBotao href={`/testemunhos/novo?pedido=${encodeURIComponent(p.id)}`} className="mt-6">
                Contar como testemunho
              </LinkBotao>
            )}
          </div>
        )}
        <div id="orar" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <BotaoOrei id={p.id} oracoes={p.oracoes} euOrei={p.euOrei} meu={p.meu} privado={p.privado} respondido={respondido} ancora="orar" />
          {p.meu && <AcoesDoAutor id={p.id} respondido={respondido} privado={p.privado} />}
        </div>
      </article>

      <section id="apoio" aria-labelledby="apoio-titulo" className="mt-14 border-t-[1.5px] border-areia pt-10">
        <h2 id="apoio-titulo" className="text-secao text-marrom">
          {p.listaComentarios.length ? "Palavras de apoio" : p.meu ? "As palavras de apoio aparecem aqui" : "Uma palavra sua pode sustentar alguém hoje"}
        </h2>
        {p.listaComentarios.length > 0 && (
          <ul className="mt-7 space-y-7">
            {p.listaComentarios.map((c) => (
              <li key={c.id} className="flex gap-4">
                <Avatar nome={c.doAutor && p.anonimo ? null : c.nome} foto={c.avatarUrl} tamanho="pequeno" className="mt-1" />
                <div className="min-w-0 flex-1">
                  <p className="leading-snug">
                    <span className="font-semibold">{c.nome}</span>
                    {c.doAutor && !p.anonimo && <span className="text-suave"> (quem pediu)</span>}
                    <span className="text-[0.9375rem] text-suave">, {haQuantoTempo(c.criadoEm, agora)}</span>
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-[1.0625rem] [overflow-wrap:anywhere]">{c.texto}</p>
                  {c.exemplo && <SeloExemplo className="mt-2" />}
                  {c.status === "pendente" && (
                    <Selo tom="espera" className="mt-2.5">
                      Aguardando aprovação, só você vê
                    </Selo>
                  )}
                </div>
                {(c.meu || admin) && <ApagarApoio id={c.id} />}
              </li>
            ))}
          </ul>
        )}
        {p.status !== "arquivado" && (
          <div className="mt-9">
            <EscreverApoio pedidoId={p.id} meu={p.meu} />
          </div>
        )}
      </section>
    </Recipiente>
  );
}
