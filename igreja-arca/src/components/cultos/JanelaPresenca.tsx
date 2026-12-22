"use client";

import { BellRing, CalendarPlus, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Botao, classesBotao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/Campo";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { dataSP, formatarDataLonga, formatarHora } from "@/lib/tempo";
import { acaoCancelarPresenca, acaoConfirmarPresenca } from "@/server/acoes/cultos";
import { Contador } from "./Contador";
import { textoConvite } from "./convite";
import { PortaAberta } from "./PortaAberta";
import type { CultoNaTela, PresencaNaTela } from "./tipos";

/** confirmar: voltou do login, falta um toque. festa: acabou de confirmar. gerir: já estava confirmada. */
export type ModoJanela = "confirmar" | "festa" | "gerir";

export interface JanelaPresencaProps {
  culto: CultoNaTela;
  data: string;
  modo: ModoJanela;
  inicial: PresencaNaTela | null;
  nome: string;
  aoConfirmar: (p: PresencaNaTela) => void;
  aoFechar: () => void;
}

export function JanelaPresenca({ culto, data, modo, inicial, nome, aoConfirmar, aoFechar }: JanelaPresencaProps) {
  const [salvo, setSalvo] = useState({ acompanhantes: inicial?.acompanhantes ?? 0, criancas: inicial?.criancas ?? 0 });
  const [acompanhantes, setAcompanhantes] = useState(salvo.acompanhantes);
  const [criancas, setCriancas] = useState(salvo.criancas);
  const [desmarcando, setDesmarcando] = useState(false);
  const mudou = acompanhantes !== salvo.acompanhantes || criancas !== salvo.criancas;

  const confirmar = useAcao(acaoConfirmarPresenca, {
    toastErro: false,
    mensagem: modo === "confirmar" ? false : "Anotado. A equipe já sabe quantos vocês são.",
    aoSucesso: (p) => {
      setSalvo({ acompanhantes: p.acompanhantes, criancas: p.criancas });
      if (modo === "confirmar") aoConfirmar(p);
    },
  });
  const cancelar = useAcao(acaoCancelarPresenca, { toastErro: false, aoSucesso: aoFechar });
  const enviando = confirmar.enviando || cancelar.enviando;
  const erro = confirmar.erro ?? cancelar.erro;
  const dia = `${formatarDataLonga(data)}, às ${formatarHora(culto.hora)}`;

  const titulo = modo === "confirmar" ? `Só falta um toque, ${nome}` : modo === "festa" ? `Seu lugar está guardado, ${nome}` : "A gente te espera";
  const convite = `${textoConvite(culto, data, new Date())}\n${new URL(`/cultos#${culto.id}`, window.location.origin)}`;

  return (
    <Modal aberto aoFechar={aoFechar} travado={enviando} titulo={titulo} texto={`${culto.nome}, ${dia}.`} tamanho="medio">
      {modo === "festa" && (
        <div className="overflow-hidden pb-5 pt-4">
          <PortaAberta />
        </div>
      )}

      <div className="rounded-cartao bg-branco px-5 py-1.5 shadow-suave">
        <Contador
          rotulo="Quantas pessoas vêm com você?"
          ajuda="Conte adultos e crianças"
          valor={acompanhantes}
          desativado={enviando}
          aoMudar={(n) => {
            setAcompanhantes(n);
            if (criancas > n) setCriancas(n);
          }}
        />
        <div className="border-t border-bege">
          <Contador
            rotulo="Desses, quantas crianças?"
            ajuda="Para o espaço delas ficar pronto"
            valor={criancas}
            desativado={enviando}
            aoMudar={(n) => {
              setCriancas(n);
              if (n > acompanhantes) setAcompanhantes(n);
            }}
          />
        </div>
      </div>

      {erro && (
        <div role="alert" className="mt-3">
          <MensagemErro>{erro}</MensagemErro>
        </div>
      )}

      {(modo === "confirmar" || mudou) && (
        <Botao tamanho="grande" largo className="mt-4 animate-surgir" carregando={confirmar.enviando} disabled={enviando} onClick={() => confirmar.executar({ cultoId: culto.id, data, acompanhantes, criancas })}>
          {modo === "confirmar" ? "Confirmar minha presença" : "Guardar os lugares"}
        </Botao>
      )}

      {modo !== "confirmar" && (
        <>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(convite)}`} target="_blank" rel="noopener noreferrer" className={classesBotao({ variante: mudou ? "suave" : "primario", tamanho: "grande" })}>
              <MessageCircle aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />
              Convidar alguém
              <span className="sr-only"> pelo WhatsApp (abre em outra janela)</span>
            </a>
            <a href={`/api/calendario/culto/${encodeURIComponent(culto.id)}?data=${data}`} download className={classesBotao({ variante: "suave", tamanho: "grande" })}>
              <CalendarPlus aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />
              Pôr no calendário
            </a>
          </div>
          {data > dataSP(new Date()) && (
            <p className="mt-4 flex items-start justify-center gap-2.5 text-[0.9375rem] text-suave">
              <BellRing aria-hidden className="mt-0.5 size-4.5 shrink-0" strokeWidth={1.8} />
              Um dia antes, um lembrete aparece nas suas notificações aqui no app.
            </p>
          )}
          <div className="mt-3 text-center">
            {desmarcando ? (
              <div role="group" aria-label="Desmarcar presença" className="animate-surgir rounded-cartao border-[1.5px] border-areia p-4">
                <p className="font-semibold">Quer mesmo desmarcar?</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2.5">
                  <Botao variante="suave" autoFocus disabled={enviando} onClick={() => setDesmarcando(false)}>
                    Não, eu vou
                  </Botao>
                  <Botao variante="perigo" carregando={cancelar.enviando} disabled={enviando} onClick={() => cancelar.executar({ cultoId: culto.id, data })}>
                    Sim, desmarcar
                  </Botao>
                </div>
              </div>
            ) : (
              <Botao variante="texto" disabled={enviando} onClick={() => setDesmarcando(true)}>
                Não vou conseguir ir
              </Botao>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
