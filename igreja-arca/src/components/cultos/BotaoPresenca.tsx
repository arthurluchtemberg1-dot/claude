"use client";

import { CircleCheckBig } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { linkConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, type TamanhoBotao, type VarianteBotao } from "@/components/ui/Botao";
import { useAcao } from "@/components/ui/useAcao";
import { primeiroNome } from "@/lib/dominio";
import { acaoConfirmarPresenca } from "@/server/acoes/cultos";
import { JanelaPresenca, type ModoJanela } from "./JanelaPresenca";
import { useProxima } from "./useProxima";
import type { CultoNaTela, PresencaNaTela } from "./tipos";

export interface BotaoPresencaProps {
  culto: CultoNaTela;
  /** Presenças já confirmadas neste culto. */
  presencas: PresencaNaTela[];
  agora: Date;
  /** Data escolhida. Padrão: a próxima. */
  data?: string;
  /** Voltou do login para confirmar: abre a janela pedindo o último toque. */
  abrirAoChegar?: boolean;
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  largo?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Um toque confirma. Depois, a celebração pergunta quem vem junto. */
export function BotaoPresenca({ culto, presencas, agora, data: escolhida, abrirAoChegar, variante = "primario", tamanho = "grande", largo, className, children = "Confirmar presença" }: BotaoPresencaProps) {
  const idBotao = useId();
  const sessao = useSessao();
  const router = useRouter();
  const proxima = useProxima(culto, agora);
  const data = escolhida ?? proxima.data;
  const minha = presencas.find((p) => p.data === data) ?? null;
  // A janela guarda a data com que foi aberta: não muda se o relógio virar no meio.
  const [janela, setJanela] = useState<{ modo: ModoJanela; data: string; inicial: PresencaNaTela | null } | null>(
    abrirAoChegar && sessao ? { modo: minha ? "gerir" : "confirmar", data, inicial: minha } : null,
  );
  const { executar, enviando } = useAcao(acaoConfirmarPresenca, {
    mensagem: false,
    aoSucesso: (p) => setJanela({ modo: "festa", data: p.data, inicial: p }),
  });

  useEffect(() => {
    // O pedido de confirmar na URL vale uma vez só.
    if (abrirAoChegar) window.history.replaceState(null, "", window.location.pathname + window.location.hash);
  }, [abrirAoChegar]);

  function fechar() {
    setJanela(null);
    // Durante o envio o botão fica desligado e perde o foco; aqui ele volta para quem usa teclado.
    requestAnimationFrame(() => document.getElementById(idBotao)?.focus({ preventScroll: true }));
  }

  function tocar() {
    if (!sessao) {
      router.push(linkConta("/entrar", `/cultos?confirmar=${culto.id}&data=${data}#${culto.id}`, "presenca"));
    } else if (minha) {
      setJanela({ modo: "gerir", data, inicial: minha });
    } else {
      executar({ cultoId: culto.id, data });
    }
  }

  return (
    <>
      <Botao id={idBotao} variante={variante} tamanho={tamanho} largo={largo} className={className} icone={minha ? CircleCheckBig : undefined} carregando={enviando} aria-haspopup={minha ? "dialog" : undefined} onClick={tocar}>
        {minha ? "Presença confirmada" : children}
        {minha && <span className="sr-only"> no {culto.nome}. Ver detalhes ou desmarcar</span>}
      </Botao>
      {janela && sessao && (
        <JanelaPresenca
          key={`${janela.modo}-${janela.data}`}
          culto={culto}
          data={janela.data}
          modo={janela.modo}
          inicial={janela.inicial}
          nome={primeiroNome(sessao.nome)}
          aoConfirmar={(p) => setJanela({ modo: "festa", data: p.data, inicial: p })}
          aoFechar={fechar}
        />
      )}
    </>
  );
}
