"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { CampoArea, MensagemErro } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { acaoExcluirPedido, acaoMarcarRespondido } from "@/server/acoes/oracao";

/** O que só quem fez o pedido pode fazer: contar que Deus respondeu e apagar. */
export function AcoesDoAutor({ id, respondido, privado }: { id: string; respondido: boolean; privado: boolean }) {
  const router = useRouter();
  const confirmar = useConfirmar();
  const [aberto, setAberto] = useState(false);
  const responder = useAcao(acaoMarcarRespondido, {
    toastErro: false,
    mensagem: false,
    aoSucesso: () => {
      setAberto(false);
      router.push(`/oracao?pedido=${encodeURIComponent(id)}&festa=1`);
    },
  });
  const apagar = useAcao(acaoExcluirPedido, { aoSucesso: () => router.replace("/oracao?ver=meus") });
  const geral = responder.erro && !responder.campos.resposta ? responder.erro : null;

  return (
    <>
      {!respondido && (
        <Botao variante="contorno" onClick={() => setAberto(true)} aria-haspopup="dialog">
          Deus respondeu
        </Botao>
      )}
      <Botao
        variante="texto"
        tamanho="pequeno"
        icone={Trash2}
        carregando={apagar.enviando}
        onClick={async () => {
          if (await confirmar({ titulo: "Apagar este pedido?", texto: "Ele some junto com as orações e as palavras de apoio. Não dá para desfazer.", confirmar: "Apagar", perigo: true })) apagar.executar({ id });
        }}
      >
        Apagar
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} travado={responder.enviando} titulo="Glória a Deus! Conte como foi" texto={privado ? "Quem orou por você em segredo vai receber essa notícia." : "Quem orou por você vai receber essa notícia."}>
        <Formulario erros={responder.campos} className="space-y-6" aoEnviar={(d) => responder.executar({ id, resposta: String(d.get("resposta") ?? "") })}>
          <CampoArea rotulo="O que aconteceu?" nome="resposta" rows={4} maxLength={1500} contador opcional erro={responder.campos.resposta} ajuda={privado ? "Continua reservado: só a liderança e a intercessão leem." : "Aparece no mural, junto do seu pedido."} />
          <div role="alert">
            <MensagemErro>{geral}</MensagemErro>
          </div>
          <Botao type="submit" tamanho="grande" largo carregando={responder.enviando}>
            Marcar que Deus respondeu
          </Botao>
        </Formulario>
      </Modal>
    </>
  );
}
