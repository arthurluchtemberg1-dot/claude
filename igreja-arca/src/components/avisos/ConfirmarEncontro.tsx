"use client";

import { CalendarPlus, Check, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { linkConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, BotaoIcone, classesBotao, LinkBotao } from "@/components/ui/Botao";
import { BotaoCompartilhar } from "@/components/ui/BotaoCompartilhar";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { cx } from "@/components/ui/cx";
import { useAcao } from "@/components/ui/useAcao";
import { acaoCancelarInteresse, acaoConfirmarInteresse } from "@/server/acoes/avisos";
import { esperados } from "./quando";

export interface Encontro {
  id: string;
  titulo: string;
  euVou: boolean;
  acompanhantes: number;
  total: number;
  /** "Domingo, 27 de dezembro, às 20h", para o convite. */
  quando: string;
}

/** Só o necessário para uma lista: confirmar com um toque ou ver que já confirmou. */
export function ConfirmarRapido({ e, voltar, className }: { e: Encontro; /** Caminho com âncora, para voltar ao mesmo ponto depois do login. */ voltar: string; className?: string }) {
  const sessao = useSessao();
  const { executar, enviando } = useAcao(acaoConfirmarInteresse, { mensagem: `Combinado. Seu lugar em “${e.titulo}” está guardado.` });
  if (e.euVou) {
    return (
      <Link href={`/avisos/${e.id}`} className={cx("inline-flex min-h-11 animate-clarear items-center gap-2 rounded-full bg-areia px-5 font-semibold text-profundo", className)}>
        <Check aria-hidden className="size-5" strokeWidth={2.4} />
        Você vai{e.acompanhantes > 0 && ` com mais ${e.acompanhantes}`}
      </Link>
    );
  }
  if (!sessao) {
    return (
      <LinkBotao href={linkConta("/entrar", voltar, "encontro")} tamanho="pequeno" className={className}>
        Eu vou<span className="sr-only">: {e.titulo}</span>
      </LinkBotao>
    );
  }
  return (
    <Botao tamanho="pequeno" carregando={enviando} onClick={() => executar({ avisoId: e.id })} className={className}>
      Eu vou<span className="sr-only">: {e.titulo}</span>
    </Botao>
  );
}

function linkCalendario(id: string) {
  return `/api/calendario/aviso/${encodeURIComponent(id)}`;
}

/** Painel completo da página do encontro: confirmar, quem vem junto, calendário, convite e desistência. */
export function ConfirmarEncontro({ e }: { e: Encontro }) {
  const sessao = useSessao();
  const confirmar = useConfirmar();
  const [extra, setExtra] = useState<number | null>(null);
  const [festa, setFesta] = useState(false);
  const ir = useAcao(acaoConfirmarInteresse, { mensagem: false, aoSucesso: () => setExtra(null), aoErro: () => setExtra(null) });
  const desistir = useAcao(acaoCancelarInteresse, { aoSucesso: () => setFesta(false) });
  const juntos = extra ?? e.acompanhantes;

  const mudar = (n: number) => {
    setExtra(n);
    ir.executar({ avisoId: e.id, acompanhantes: n });
  };
  const calendario = (
    <a href={linkCalendario(e.id)} download className={classesBotao({ variante: "contorno" })}>
      <CalendarPlus aria-hidden className="size-5" strokeWidth={1.9} />
      Pôr no calendário
    </a>
  );
  const convite = (
    <BotaoCompartilhar texto={`Vem comigo? ${e.titulo}, na Igreja Arca. ${e.quando}.`} caminho={`/avisos/${e.id}`} titulo={e.titulo} tituloJanela="Convidar alguém">
      Convidar alguém
    </BotaoCompartilhar>
  );

  if (!e.euVou) {
    return (
      <div>
        <p className="text-secao">Posso contar com você?</p>
        <p className="mt-2 text-suave">Confirmar ajuda a casa a preparar tudo do tamanho certo.{e.total > 0 && ` Até agora, ${esperados(e.total)}.`}</p>
        <div className="mt-6 grid gap-3">
          {sessao ? (
            <Botao
              variante="claro"
              tamanho="grande"
              carregando={ir.enviando}
              onClick={() => {
                setFesta(true);
                ir.executar({ avisoId: e.id });
              }}
            >
              Eu vou
            </Botao>
          ) : (
            <LinkBotao href={linkConta("/entrar", `/avisos/${e.id}#presenca`, "encontro")} variante="claro" tamanho="grande">
              Eu vou
            </LinkBotao>
          )}
          {calendario}
          {convite}
        </div>
      </div>
    );
  }

  return (
    <div className={festa ? "animate-surgir" : undefined}>
      <span aria-hidden className="flex h-16 w-14 items-end justify-center rounded-t-full rounded-b-xl bg-areia pb-3 text-profundo">
        <Check className="size-7" strokeWidth={2.4} />
      </span>
      <p role="status" className="mt-5 text-secao">
        Seu lugar está guardado
      </p>
      <p className="mt-2 text-suave">{esperados(e.total)} até agora, contando com você.</p>
      <div className="mt-6 flex items-center justify-between gap-4 border-y border-linha py-4">
        <p id="acompanhantes" className="font-semibold">
          Quem vem com você?
        </p>
        <div role="group" aria-labelledby="acompanhantes" className="flex items-center gap-1">
          <BotaoIcone icone={Minus} rotulo="Uma pessoa a menos" disabled={juntos <= 0 || ir.enviando} onClick={() => mudar(juntos - 1)} className="border-[1.5px] border-current disabled:opacity-40" />
          <span aria-live="polite" className="w-11 text-center text-xl font-bold tabular-nums">
            {juntos}
            <span className="sr-only">{juntos === 1 ? " acompanhante" : " acompanhantes"}</span>
          </span>
          <BotaoIcone icone={Plus} rotulo="Mais uma pessoa" disabled={juntos >= 20 || ir.enviando} onClick={() => mudar(juntos + 1)} className="border-[1.5px] border-current disabled:opacity-40" />
        </div>
      </div>
      <div className="mt-6 grid gap-3">
        {calendario}
        {convite}
        <Botao
          variante="texto"
          carregando={desistir.enviando}
          onClick={async () => {
            if (await confirmar({ titulo: "Não vai mais poder ir?", texto: "Sem problema. A gente libera o seu lugar e espera você no próximo.", confirmar: "Cancelar presença", cancelar: "Eu vou, sim" })) desistir.executar({ avisoId: e.id });
          }}
        >
          Não vou poder ir
        </Botao>
      </div>
    </div>
  );
}
