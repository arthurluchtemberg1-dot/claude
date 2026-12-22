"use client";

import { LockKeyhole, UsersRound } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { linkConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, LinkBotao, type VarianteBotao } from "@/components/ui/Botao";
import { CampoArea, CampoMarcacao, GrupoRadio, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { acaoCriarPedido } from "@/server/acoes/oracao";

const QUEM_VE = [
  { valor: "publico", rotulo: "Toda a família ora", descricao: "Aparece no mural. Quem não tem conta também lê, mas vê só o seu primeiro nome.", icone: UsersRound },
  { valor: "privado", rotulo: "Só a liderança e a intercessão", descricao: "Não aparece no mural. Só quem cuida da oração na casa consegue abrir.", icone: LockKeyhole },
];

function Formular({ aoTerminar, aoOcupar }: { aoTerminar: (d: { id: string; privado: boolean }) => void; aoOcupar: (sim: boolean) => void }) {
  const sessao = useSessao();
  const [visibilidade, setVisibilidade] = useState("");
  const [urgente, setUrgente] = useState(false);
  const { executar, enviando, erro, campos } = useAcao(acaoCriarPedido, { mensagem: false, toastErro: false, aoSucesso: aoTerminar });
  useEffect(() => aoOcupar(enviando), [enviando, aoOcupar]);
  const geral = erro && Object.keys(campos).length === 0 ? erro : null;
  const privado = visibilidade === "privado";

  return (
    <Formulario
      erros={campos}
      className="space-y-6"
      aoEnviar={(d) =>
        executar({
          texto: String(d.get("texto") ?? ""),
          // Sem escolha, o servidor pede para escolher: ninguém publica sem perceber.
          privado: (visibilidade ? privado : undefined) as boolean,
          anonimo: d.get("anonimo") === "on",
          urgente,
        })
      }
    >
      <CampoArea rotulo="Pelo que a gente pode orar?" nome="texto" rows={5} maxLength={1500} contador required erro={campos.texto} ajuda="Pode ser uma frase só. Deus conhece o resto." />
      <GrupoRadio legenda="Quem pode ver este pedido?" nome="privado" opcoes={QUEM_VE} valor={visibilidade} aoMudar={setVisibilidade} obrigatorio erro={visibilidade ? null : campos.privado} />
      <div className="space-y-2">
        <CampoMarcacao
          rotulo="Não mostrar o meu nome"
          nome="anonimo"
          erro={campos.anonimo}
          ajuda={privado ? "A equipe vai ler “Alguém da família”. Só a administração sabe quem pediu." : `No lugar de ${sessao?.nome.split(" ")[0] ?? "seu nome"}, vai aparecer “Alguém da família”. Só a administração sabe quem pediu.`}
        />
        <CampoMarcacao rotulo="É urgente" nome="urgente" checked={urgente} onChange={(e) => setUrgente(e.target.checked)} ajuda="A liderança e a intercessão recebem um aviso agora." />
        {urgente && (
          <p className="ml-9 animate-clarear rounded-campo bg-bege px-4 py-3 text-[0.9375rem] leading-snug">
            Se alguém corre risco neste momento, ligue <a href="tel:192" className="font-bold underline underline-offset-2">192</a> (Samu). Para conversar a qualquer hora, o CVV atende de graça no <a href="tel:188" className="font-bold underline underline-offset-2">188</a>.
          </p>
        )}
      </div>
      <div role="alert">
        <MensagemErro>{geral}</MensagemErro>
      </div>
      <Botao type="submit" tamanho="grande" largo carregando={enviando}>
        {enviando ? "Entregando o seu pedido..." : privado ? "Entregar em segredo" : "Pedir oração"}
      </Botao>
    </Formulario>
  );
}

/** Botão que abre o formulário. `abrirSozinho`: a pessoa veio de um atalho ou acabou de entrar na conta. */
export function PedirOracao({ variante, children = "Pedir oração", abrirSozinho, className }: { variante?: VarianteBotao; children?: string; abrirSozinho?: boolean; className?: string }) {
  const sessao = useSessao();
  const router = useRouter();
  const caminho = usePathname();
  const [aberto, setAberto] = useState(!!abrirSozinho && !!sessao);
  const [ocupado, setOcupado] = useState(false);
  const [feito, setFeito] = useState<{ id: string; privado: boolean } | null>(null);
  const titulo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (feito) titulo.current?.focus();
  }, [feito]);

  function fechar() {
    setAberto(false);
    setFeito(null);
    // Tira o ?pedir=1 do endereço para a janela não reabrir ao recarregar.
    if (abrirSozinho) router.replace(caminho, { scroll: false });
  }

  return (
    <>
      <Botao
        variante={variante}
        tamanho="grande"
        aria-haspopup={sessao ? "dialog" : undefined}
        className={className}
        onClick={() => {
          if (sessao) setAberto(true);
          else router.push(linkConta("/entrar", "/oracao?pedir=1", "oracao"));
        }}
      >
        {children}
      </Botao>
      <Modal aberto={aberto} aoFechar={fechar} travado={ocupado} titulo={feito ? (feito.privado ? "Seu pedido está guardado" : "A família vai orar com você") : "Você não precisa carregar isso só"}>
        {feito ? (
          <div ref={titulo} tabIndex={-1} className="pb-2 text-center outline-none">
            <p className="mx-auto max-w-[40ch] text-guia">{feito.privado ? "Só a liderança e a equipe de intercessão conseguem ler. Você acompanha tudo em “Meus pedidos”." : "O seu pedido já está no mural. Quando alguém orar ou deixar uma palavra, você recebe um aviso."}</p>
            <div className="mt-7 grid gap-3">
              <LinkBotao href={`/oracao?pedido=${feito.id}`} tamanho="grande" onClick={() => setAberto(false)}>
                Ver o meu pedido
              </LinkBotao>
              <Botao variante="texto" onClick={fechar}>
                Fechar
              </Botao>
            </div>
          </div>
        ) : (
          <Formular aoTerminar={setFeito} aoOcupar={setOcupado} />
        )}
      </Modal>
    </>
  );
}
