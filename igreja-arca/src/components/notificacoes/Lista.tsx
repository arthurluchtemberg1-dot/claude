"use client";

import { CalendarClock, CalendarRange, CheckCheck, HandHeart, HeartHandshake, KeyRound, Megaphone, MessageCircleHeart, PenLine, ShieldCheck, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Botao, BotaoIcone } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { useAcao } from "@/components/ui/useAcao";
import type { TipoNotificacao } from "@/lib/dominio";
import { acaoExcluirNotificacao, acaoMarcarLida, acaoMarcarTodasLidas } from "@/server/acoes/notificacoes";

const ICONES: Record<TipoNotificacao, LucideIcon> = {
  aviso: Megaphone,
  culto: CalendarClock,
  testemunho: PenLine,
  oracao: HandHeart,
  servir: HeartHandshake,
  escala: CalendarRange,
  pastoral: MessageCircleHeart,
  conta: KeyRound,
  moderacao: ShieldCheck,
};

export interface ItemNotificacao {
  id: string;
  tipo: TipoNotificacao;
  titulo: string;
  texto: string;
  link: string;
  lida: boolean;
  quando: string;
}

function Item({ n, lida, aoLer, aoTirar }: { n: ItemNotificacao; lida: boolean; aoLer: () => void; aoTirar: () => void }) {
  const Icone = ICONES[n.tipo] ?? Megaphone;
  const miolo = (
    <>
      <span className={cx("block text-cartao", lida && "font-semibold!")}>
        {!lida && <span className="sr-only">Nova: </span>}
        {n.titulo}
      </span>
      {n.texto && <span className="mt-1 block">{n.texto}</span>}
      <span className={cx("mt-1.5 block text-[0.9375rem]", lida ? "text-suave" : "text-marrom")}>{n.quando}</span>
    </>
  );
  return (
    <li className={cx("relative flex items-start gap-4 rounded-cartao px-4 py-5 transition-colors duration-300 sm:gap-5 sm:px-6", lida ? "hover:bg-bege/40" : "bg-bege")}>
      <span aria-hidden className={cx("flex h-14 w-12 shrink-0 items-end justify-center rounded-t-full rounded-b-xl pb-3", lida ? "border-[1.5px] border-areia text-marrom" : "bg-marrom text-creme")}>
        <Icone className="size-6" strokeWidth={1.7} />
      </span>
      {n.link ? (
        <Link href={n.link} onClick={aoLer} className="min-w-0 flex-1 outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-anel">
          {miolo}
        </Link>
      ) : (
        <button type="button" onClick={aoLer} className="min-w-0 flex-1 text-left">
          {miolo}
        </button>
      )}
      <BotaoIcone icone={X} rotulo={`Tirar da lista: ${n.titulo}`} onClick={aoTirar} className="relative z-10 -mr-2 -mt-2 text-marrom" />
    </li>
  );
}

export function ListaNotificacoes({ grupos, naoLidas }: { grupos: { titulo: string; itens: ItemNotificacao[] }[]; naoLidas: number }) {
  // Respondem na hora ao toque; o servidor confirma em seguida.
  const [lidas, setLidas] = useState<ReadonlySet<string>>(new Set());
  const [tiradas, setTiradas] = useState<ReadonlySet<string>>(new Set());
  const ler = useAcao(acaoMarcarLida, { mensagem: false, toastErro: false });
  const todas = useAcao(acaoMarcarTodasLidas);
  const tirar = useAcao(acaoExcluirNotificacao, { mensagem: false, aoErro: () => setTiradas(new Set()) });

  return (
    <>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-guia">
          {naoLidas === 0 ? "Você está em dia." : naoLidas === 1 ? "1 recado novo" : `${naoLidas} recados novos`}
        </p>
        {naoLidas > 0 && (
          <Botao variante="contorno" tamanho="pequeno" icone={CheckCheck} carregando={todas.enviando} onClick={() => todas.executar(undefined)} className="text-marrom">
            Marcar tudo como lido
          </Botao>
        )}
      </div>
      <div className="mt-8 space-y-11">
        {grupos.map((g) => {
          const itens = g.itens.filter((n) => !tiradas.has(n.id));
          if (!itens.length) return null;
          return (
            <section key={g.titulo} aria-label={g.titulo}>
              <h2 className="mb-4 text-secao text-marrom">{g.titulo}</h2>
              <ul className="space-y-2">
                {itens.map((n) => (
                  <Item
                    key={n.id}
                    n={n}
                    lida={n.lida || lidas.has(n.id)}
                    aoLer={() => {
                      if (n.lida || lidas.has(n.id)) return;
                      setLidas((s) => new Set(s).add(n.id));
                      ler.executar({ id: n.id });
                    }}
                    aoTirar={() => {
                      setTiradas((s) => new Set(s).add(n.id));
                      tirar.executar({ id: n.id });
                    }}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
