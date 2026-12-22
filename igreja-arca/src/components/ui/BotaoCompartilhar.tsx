"use client";

import { Check, Copy, MessageCircle, Share2, Smartphone } from "lucide-react";
import { useState } from "react";
import { Botao, type AparenciaBotao } from "./Botao";
import { Modal } from "./Modal";
import { useToast } from "./Toast";

export interface BotaoCompartilharProps extends AparenciaBotao {
  /** Texto do convite, sem o link (ele entra no fim). */
  texto: string;
  /** Caminho interno, ex.: "/cultos". Vira endereço completo ao compartilhar. */
  caminho: string;
  /** Título usado pelo compartilhamento do aparelho. */
  titulo?: string;
  /** Título da janela. Padrão: "Compartilhar com alguém". */
  tituloJanela?: string;
  className?: string;
  children?: React.ReactNode;
}

/** Abre as opções: WhatsApp, copiar link e o menu do próprio celular (quando existe). */
export function BotaoCompartilhar({ texto, caminho, titulo = "Igreja Arca", tituloJanela = "Compartilhar com alguém", children = "Compartilhar", icone = Share2, variante = "contorno", ...resto }: BotaoCompartilharProps) {
  const [aberto, setAberto] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const toast = useToast();
  const url = aberto ? new URL(caminho, window.location.origin).toString() : "";
  const completo = `${texto}\n${url}`;
  const doAparelho = aberto && typeof navigator.share === "function";

  async function copiar() {
    try {
      await navigator.clipboard.writeText(completo);
      setCopiado(true);
      toast.sucesso("Convite copiado. Agora é só colar na conversa.");
    } catch {
      toast.erro("Não deu para copiar por aqui. Selecione o texto e copie manualmente.");
    }
  }
  async function peloAparelho() {
    try {
      await navigator.share({ title: titulo, text: texto, url });
      setAberto(false);
    } catch {
      // A pessoa fechou o menu do celular: tudo bem.
    }
  }

  return (
    <>
      <Botao
        icone={icone}
        variante={variante}
        aria-haspopup="dialog"
        onClick={() => {
          setCopiado(false);
          setAberto(true);
        }}
        {...resto}
      >
        {children}
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo={tituloJanela} tamanho="pequeno">
        <p className="select-all whitespace-pre-line rounded-cartao bg-bege/60 p-4 text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]">{completo}</p>
        <div className="mt-5 grid gap-2.5">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(completo)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-marrom px-6 font-semibold text-creme transition-colors hover:bg-profundo"
          >
            <MessageCircle aria-hidden className="size-5" />
            Enviar pelo WhatsApp
          </a>
          <Botao variante="suave" tamanho="grande" icone={copiado ? Check : Copy} onClick={copiar}>
            {copiado ? "Copiado" : "Copiar convite e link"}
          </Botao>
          {doAparelho && (
            <Botao variante="texto" icone={Smartphone} onClick={peloAparelho}>
              Outros aplicativos
            </Botao>
          )}
        </div>
      </Modal>
    </>
  );
}
