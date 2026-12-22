"use client";

import { Download, LogOut } from "lucide-react";
import { useState } from "react";
import { ControleFonte } from "@/components/shell/Fonte";
import { limparCaches, useSair } from "@/components/shell/useSair";
import { Botao, classesBotao } from "@/components/ui/Botao";
import { CampoSenha, CampoTexto, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { acaoAlterarSenha, acaoExcluirConta } from "@/server/acoes/conta";

function Linha({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <div className="grid items-center gap-x-8 gap-y-3 py-6 sm:grid-cols-[1fr_auto]">
      <div>
        <h3 className="text-cartao text-marrom">{titulo}</h3>
        <p className="mt-1 max-w-[52ch] text-suave">{texto}</p>
      </div>
      {children}
    </div>
  );
}

export function ContaECuidados({ email }: { email: string }) {
  const [janela, setJanela] = useState<"senha" | "excluir" | null>(null);
  const { sair, saindo } = useSair();
  const fechar = () => setJanela(null);
  return (
    <div className="divide-y-[1.5px] divide-bege border-y-[1.5px] border-bege">
      <div className="py-3">
        <ControleFonte className="-mx-3 w-[calc(100%+1.5rem)]! text-marrom" />
      </div>
      <Linha titulo="Senha" texto={`Você entra com ${email}. Ao trocar a senha, os outros aparelhos são desconectados.`}>
        <Botao variante="contorno" className="w-fit" onClick={() => setJanela("senha")}>
          Trocar senha
        </Botao>
      </Linha>
      <Linha titulo="Meus dados" texto="Baixe uma cópia do seu perfil e do que você registrou aqui, quando quiser.">
        <a href="/api/meus-dados" download className={classesBotao({ variante: "contorno" }) + " w-fit"}>
          <Download aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />
          Baixar meus dados
        </a>
      </Linha>
      <Linha titulo="Sair deste aparelho" texto="Bom para quando o celular ou o computador não é só seu.">
        <Botao variante="contorno" icone={LogOut} className="w-fit" onClick={sair} carregando={saindo}>
          {saindo ? "Saindo..." : "Sair"}
        </Botao>
      </Linha>
      <Linha titulo="Excluir minha conta" texto="Apaga a sua conta e o que você deixou no app. Não dá para desfazer.">
        <Botao variante="perigo" className="w-fit" onClick={() => setJanela("excluir")}>
          Excluir conta
        </Botao>
      </Linha>
      {janela === "senha" && <JanelaSenha aoFechar={fechar} />}
      {janela === "excluir" && <JanelaExcluir aoFechar={fechar} />}
    </div>
  );
}

function JanelaSenha({ aoFechar }: { aoFechar: () => void }) {
  const [diferente, setDiferente] = useState<Record<string, string>>({});
  const { executar, enviando, erro, campos } = useAcao(acaoAlterarSenha, { toastErro: false, aoSucesso: aoFechar });
  const erros = Object.keys(diferente).length ? diferente : campos;
  return (
    <Modal aberto aoFechar={aoFechar} travado={enviando} tamanho="pequeno" titulo="Trocar a senha">
      <Formulario
        erros={erros}
        className="space-y-5"
        aoEnviar={(d) => {
          if (d.get("novaSenha") !== d.get("repetir")) return setDiferente({ repetir: "As duas senhas precisam ser iguais." });
          setDiferente({});
          executar({ senhaAtual: String(d.get("senhaAtual")), novaSenha: String(d.get("novaSenha")) });
        }}
      >
        <CampoSenha rotulo="Senha atual" nome="senhaAtual" autoComplete="current-password" required erro={erros.senhaAtual} />
        <CampoSenha rotulo="Senha nova" nome="novaSenha" autoComplete="new-password" required ajuda="Pelo menos 8 caracteres, com letras e números." erro={erros.novaSenha} />
        <CampoSenha rotulo="Repita a senha nova" nome="repetir" autoComplete="new-password" required erro={erros.repetir} />
        <div role="alert">
          <MensagemErro>{Object.keys(erros).length === 0 ? erro : null}</MensagemErro>
        </div>
        <Botao type="submit" largo carregando={enviando}>
          {enviando ? "Trocando..." : "Trocar senha"}
        </Botao>
      </Formulario>
    </Modal>
  );
}

function JanelaExcluir({ aoFechar }: { aoFechar: () => void }) {
  const { executar, enviando, erro, campos } = useAcao(acaoExcluirConta, {
    toastErro: false,
    mensagem: false,
    aoSucesso: () => {
      // Recarrega de verdade: nada da pessoa pode sobrar na memória desta aba.
      void limparCaches().finally(() => window.location.replace("/"));
    },
  });
  return (
    <Modal aberto aoFechar={aoFechar} travado={enviando} titulo="Excluir a sua conta?" texto="A gente vai sentir a sua falta. Mas os dados são seus, e a decisão também.">
      <div className="space-y-6">
        <div className="rounded-cartao bg-bege p-5">
          <p className="font-bold">O que some para sempre</p>
          <p className="mt-1.5">Seu perfil e a sua foto, presenças, pedidos de oração, comentários, testemunhos (mesmo os publicados), inscrições, escalas, pedidos à liderança e a sua trilha.</p>
          <p className="mt-3">
            Quer guardar uma cópia antes?{" "}
            <a href="/api/meus-dados" download className="font-semibold text-marrom underline decoration-2 underline-offset-4">
              Baixar meus dados
            </a>
          </p>
        </div>
        <Formulario erros={campos} className="space-y-5" aoEnviar={(d) => executar({ senha: String(d.get("senha")), confirmacao: String(d.get("confirmacao")).trim().toUpperCase() })}>
          <CampoSenha rotulo="Sua senha" nome="senha" autoComplete="current-password" required erro={campos.senha} />
          <CampoTexto rotulo="Escreva EXCLUIR para confirmar" nome="confirmacao" autoComplete="off" autoCapitalize="characters" spellCheck={false} required erro={campos.confirmacao} />
          <div role="alert">
            <MensagemErro>{Object.keys(campos).length === 0 ? erro : null}</MensagemErro>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Botao onClick={aoFechar} disabled={enviando} className="sm:flex-1">
              Quero ficar
            </Botao>
            <Botao type="submit" variante="perigo" carregando={enviando} className="sm:flex-1">
              {enviando ? "Excluindo..." : "Excluir minha conta"}
            </Botao>
          </div>
        </Formulario>
      </div>
    </Modal>
  );
}
