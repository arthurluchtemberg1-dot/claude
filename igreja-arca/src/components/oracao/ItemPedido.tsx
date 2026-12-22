import { LockKeyhole, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { cx } from "@/components/ui/cx";
import { haQuantoTempo } from "@/lib/tempo";
import type { PedidoOracao } from "@/server/oracao";
import { AcoesDoAutor } from "./AcoesDoAutor";
import { BotaoOrei } from "./BotaoOrei";

export const linkPedido = (id: string) => `/oracao?pedido=${encodeURIComponent(id)}`;

export function QuemPediu({ p, agora, className }: { p: PedidoOracao; agora: Date; className?: string }) {
  return (
    <div className={cx("flex items-center gap-3", className)}>
      <Avatar nome={p.anonimo ? null : p.nome} foto={p.avatarUrl} />
      <div className="min-w-0 leading-snug">
        <p className="font-semibold">
          {p.nome}
          {p.meu && <span className="font-normal text-suave"> (você)</span>}
        </p>
        <p className="text-[0.9375rem] text-suave">{haQuantoTempo(p.criadoEm, agora)}</p>
      </div>
    </div>
  );
}

function linkApoio(p: PedidoOracao) {
  const n = p.comentarios;
  return (
    <Link href={`${linkPedido(p.id)}#apoio`} className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-dourado decoration-2 underline-offset-[6px]">
      <MessageCircle aria-hidden className="size-5" strokeWidth={1.8} />
      {n === 0 ? (p.meu ? "Abrir" : "Deixar uma palavra") : n === 1 ? "1 palavra de apoio" : `${n} palavras de apoio`}
    </Link>
  );
}

/** Página de caderno: o pedido em letra grande, sem caixa em volta. Urgentes entram no painel escuro. */
export function ItemPedido({ p, agora, className }: { p: PedidoOracao; agora: Date; className?: string }) {
  const ancora = `pedido-${p.id}`;
  return (
    <li id={ancora} className={cx("py-8 sm:py-10", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <QuemPediu p={p} agora={agora} />
        <div className="flex flex-wrap gap-2">
          {p.privado && (
            <Selo tom="espera" icone={LockKeyhole}>
              Reservado
            </Selo>
          )}
          {p.urgente && <Selo tom="claro">Urgente</Selo>}
          {p.status === "arquivado" && <Selo>Fora do mural</Selo>}
        </div>
      </div>
      <p className="mt-5 line-clamp-6 max-w-[46ch] whitespace-pre-line text-[1.25rem] font-medium leading-[1.5] tracking-[-0.012em] [overflow-wrap:anywhere] sm:text-[1.375rem]">{p.texto}</p>
      {p.exemplo && <SeloExemplo className="mt-3" />}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <BotaoOrei id={p.id} oracoes={p.oracoes} euOrei={p.euOrei} meu={p.meu} privado={p.privado} ancora={ancora} />
        {linkApoio(p)}
        {p.meu && <AcoesDoAutor id={p.id} respondido={p.status !== "ativo"} privado={p.privado} />}
      </div>
    </li>
  );
}

/** Pedido respondido: o que era clamor fica pequeno, a resposta toma o espaço. */
export function PedidoRespondido({ p, agora, como: Como = "li" }: { p: PedidoOracao; agora: Date; como?: "li" | "div" }) {
  return (
    <Como id={`pedido-${p.id}`} className="grid overflow-hidden rounded-cartao bg-bege md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="border-b-[1.5px] border-areia p-6 sm:p-8 md:border-b-0 md:border-r-[1.5px]">
        <QuemPediu p={p} agora={agora} className="[&>span]:bg-creme! [&>span]:text-marrom! [&_.text-suave]:text-marrom" />
        <p className="mt-4 whitespace-pre-line [overflow-wrap:anywhere]">{p.texto}</p>
        {p.exemplo && <SeloExemplo className="mt-3 text-marrom!" />}
      </div>
      <div className="flex flex-col p-6 sm:p-8">
        <p className="font-semibold text-marrom">
          Deus respondeu{p.respondidoEm && ` ${haQuantoTempo(p.respondidoEm, agora)}`}
        </p>
        <p className="mt-3 whitespace-pre-line text-[1.375rem] font-semibold leading-[1.35] tracking-[-0.02em] text-marrom [overflow-wrap:anywhere] sm:text-[1.625rem]">{p.respostaTexto || "Glória a Deus por esta resposta!"}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6 text-profundo">
          <BotaoOrei id={p.id} oracoes={p.oracoes} euOrei={p.euOrei} meu={p.meu} privado={p.privado} respondido ancora={`pedido-${p.id}`} />
          {p.testemunhoId ? (
            <Link href={`/testemunhos/${p.testemunhoId}`} className="inline-flex min-h-11 items-center font-semibold underline decoration-dourado decoration-2 underline-offset-[6px]">
              Ler o testemunho
            </Link>
          ) : (
            p.meu && (
              <Link href={`/testemunhos/novo?pedido=${encodeURIComponent(p.id)}`} className="inline-flex min-h-11 items-center font-semibold underline decoration-dourado decoration-2 underline-offset-[6px]">
                Contar como testemunho
              </Link>
            )
          )}
          {linkApoio(p)}
        </div>
      </div>
    </Como>
  );
}
