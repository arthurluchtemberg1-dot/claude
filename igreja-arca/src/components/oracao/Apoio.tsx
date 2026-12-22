"use client";

import { Trash2 } from "lucide-react";
import { useRef } from "react";
import { linkConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, BotaoIcone, LinkBotao } from "@/components/ui/Botao";
import { CampoArea, MensagemErro } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { acaoComentarPedido, acaoExcluirComentario } from "@/server/acoes/oracao";

export function EscreverApoio({ pedidoId, meu }: { pedidoId: string; meu: boolean }) {
  const sessao = useSessao();
  const form = useRef<HTMLFormElement | null>(null);
  const { executar, enviando, erro, campos } = useAcao(acaoComentarPedido, {
    toastErro: false,
    aoSucesso: () => {
      const area = form.current?.elements.namedItem("texto");
      form.current?.reset();
      // O contador de letras acompanha o campo vazio.
      if (area instanceof HTMLTextAreaElement) area.dispatchEvent(new Event("input", { bubbles: true }));
    },
  });
  if (!sessao) {
    return (
      <div className="rounded-cartao bg-bege p-6 sm:p-8">
        <p className="text-cartao text-marrom">Quer deixar uma palavra de apoio?</p>
        <LinkBotao href={linkConta("/entrar", `/oracao?pedido=${encodeURIComponent(pedidoId)}#apoio`, "oracao")} className="mt-4">
          Entrar e escrever
        </LinkBotao>
      </div>
    );
  }
  return (
    <Formulario
      erros={campos}
      className="rounded-cartao bg-bege p-5 sm:p-8"
      aoEnviar={(d, f) => {
        form.current = f;
        executar({ pedidoId, texto: String(d.get("texto") ?? "") });
      }}
    >
      <CampoArea rotulo={meu ? "Dê notícias para quem está orando" : "Deixe uma palavra de apoio"} nome="texto" rows={3} maxLength={400} required erro={campos.texto} />
      <div role="alert">
        <MensagemErro>{erro && !campos.texto ? erro : null}</MensagemErro>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Botao type="submit" carregando={enviando}>
          Enviar com carinho
        </Botao>
        {sessao.papel !== "admin" && <p className="min-w-0 flex-1 basis-52 text-[0.9375rem] leading-snug text-marrom">A liderança lê antes de publicar, para cuidar de todo mundo.</p>}
      </div>
    </Formulario>
  );
}

export function ApagarApoio({ id }: { id: string }) {
  const confirmar = useConfirmar();
  const { executar, enviando } = useAcao(acaoExcluirComentario);
  return (
    <BotaoIcone
      icone={Trash2}
      rotulo="Apagar esta mensagem"
      disabled={enviando}
      className="text-marrom"
      onClick={async () => {
        if (await confirmar({ titulo: "Apagar esta mensagem?", confirmar: "Apagar", perigo: true })) executar({ id });
      }}
    />
  );
}
