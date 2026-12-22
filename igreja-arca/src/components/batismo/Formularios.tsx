"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CampoTelefone } from "@/components/perfil/CampoTelefone";
import { Botao } from "@/components/ui/Botao";
import { CampoArea, CampoSelecao, CampoTexto, GrupoRadio, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import type { TipoSolicitacao } from "@/lib/dominio";
import { acaoEnviarSolicitacao } from "@/server/acoes/pastoral";

const iguais = (...textos: string[]) => textos.map((t) => ({ valor: t, rotulo: t }));

/** O que muda de um formulário para o outro. O rótulo dos campos em `extras` é o que a liderança lê no painel. */
const FORMULARIOS: Record<TipoSolicitacao, { extras: string[]; miolo: ReactNode; mensagem: { rotulo: string; ajuda?: string; obrigatoria?: boolean }; botao: string }> = {
  batismo: {
    extras: ["Já entregou a vida a Jesus?", "Já veio a um culto da Arca?", "Alguém vai se batizar junto?", "Algum cuidado especial?"],
    miolo: (
      <>
        <GrupoRadio legenda="Você já entregou a sua vida a Jesus?" nome="Já entregou a vida a Jesus?" compacto opcoes={iguais("Sim", "Quero conversar")} />
        <GrupoRadio legenda="Já veio a um culto da Arca?" nome="Já veio a um culto da Arca?" compacto opcoes={iguais("Sim", "Ainda não")} />
        <CampoTexto rotulo="Alguém da família quer se batizar junto?" nome="Alguém vai se batizar junto?" opcional maxLength={200} placeholder="Minha esposa, meu filho..." />
        <CampoTexto rotulo="Precisa de algum cuidado especial?" nome="Algum cuidado especial?" opcional maxLength={300} ajuda="Dificuldade para andar, gravidez, medo de água. Só conte se quiser, para a gente se preparar." />
      </>
    ),
    mensagem: { rotulo: "Quer contar um pouco da sua história?" },
    botao: "Quero me batizar",
  },
  membresia: {
    extras: ["Já foi batizado nas águas?", "Há quanto tempo frequenta a Arca?", "Já fez parte de outra igreja?"],
    miolo: (
      <>
        <GrupoRadio legenda="Você já foi batizado nas águas?" nome="Já foi batizado nas águas?" compacto opcoes={iguais("Sim", "Ainda não")} />
        <CampoSelecao rotulo="Há quanto tempo você vem à Arca?" nome="Há quanto tempo frequenta a Arca?" vazio="Escolha, se quiser" opcoes={["Ainda não fui", "Cheguei agora", "Alguns meses", "Mais de um ano"]} />
        <CampoTexto rotulo="Já fez parte de outra igreja?" nome="Já fez parte de outra igreja?" opcional maxLength={200} />
      </>
    ),
    mensagem: { rotulo: "O que te trouxe até aqui?" },
    botao: "Quero fazer parte",
  },
  decisao: {
    extras: ["O que está vivendo?", "Quer companhia no próximo culto?"],
    miolo: (
      <>
        <GrupoRadio
          legenda="O que você está vivendo?"
          nome="O que está vivendo?"
          padrao="Entreguei a minha vida a Jesus"
          opcoes={[
            { valor: "Entreguei a minha vida a Jesus", rotulo: "Entreguei a minha vida a Jesus", descricao: "É tudo novo e eu quero começar bem." },
            { valor: "Quero voltar", rotulo: "Quero voltar", descricao: "Eu me afastei e quero me reconciliar." },
            { valor: "Quero entender melhor", rotulo: "Quero entender melhor", descricao: "Ainda tenho perguntas antes de decidir." },
          ]}
        />
        <GrupoRadio legenda="Quer que alguém te espere no próximo culto?" nome="Quer companhia no próximo culto?" compacto opcoes={iguais("Quero, sim", "Prefiro ir só")} />
      </>
    ),
    mensagem: { rotulo: "Quer contar como foi?" },
    botao: "Quero caminhar com a Arca",
  },
  conversa: {
    extras: ["Como prefere conversar?"],
    miolo: <GrupoRadio legenda="Como você prefere conversar?" nome="Como prefere conversar?" colunas={3} opcoes={iguais("Pessoalmente", "Por ligação", "Por mensagem")} />,
    mensagem: { rotulo: "Sobre o que você gostaria de conversar?", ajuda: "Pode ser só uma frase. O resto a gente ouve com calma.", obrigatoria: true },
    botao: "Pedir uma conversa",
  },
};

export function FormularioPastoral({ tipo, telefone, aoEnviar }: { tipo: TipoSolicitacao; telefone: string; aoEnviar: () => void }) {
  const f = FORMULARIOS[tipo];
  const { executar, enviando, erro, campos } = useAcao(acaoEnviarSolicitacao, { toastErro: false, mensagem: false, aoSucesso: aoEnviar });
  const soltos = Object.entries(campos).some(([c]) => !["mensagem", "telefone", "melhorHorario"].includes(c));
  return (
    <Formulario
      erros={campos}
      className="space-y-7"
      aoEnviar={(d) => {
        const dados: Record<string, string> = {};
        for (const nome of f.extras) {
          const valor = String(d.get(nome) ?? "").trim();
          if (valor) dados[nome] = valor;
        }
        executar({ tipo, mensagem: String(d.get("mensagem")), telefone: String(d.get("telefone")), melhorHorario: String(d.get("melhorHorario")), dados });
      }}
    >
      {f.miolo}
      <CampoArea rotulo={f.mensagem.rotulo} ajuda={f.mensagem.ajuda} opcional={!f.mensagem.obrigatoria} required={f.mensagem.obrigatoria} nome="mensagem" rows={4} maxLength={2000} erro={campos.mensagem} />
      <div className="grid gap-7 sm:grid-cols-2 sm:gap-5">
        <CampoTelefone defaultValue={telefone} erro={campos.telefone} />
        <CampoTexto rotulo="Melhor horário para falar" nome="melhorHorario" opcional maxLength={160} placeholder="Depois das 19h" erro={campos.melhorHorario} />
      </div>
      <div role="alert">
        <MensagemErro>{erro && (Object.keys(campos).length === 0 || soltos) ? erro : null}</MensagemErro>
      </div>
      <Botao type="submit" tamanho="grande" carregando={enviando} className="max-sm:w-full">
        {enviando ? "Enviando..." : f.botao}
      </Botao>
      <p className="-mt-3 text-[0.9375rem] text-suave">
        Só os administradores da casa leem este pedido.{" "}
        <Link href="/privacidade" className="font-semibold text-marrom underline decoration-2 underline-offset-4">
          Como cuidamos dos seus dados
        </Link>
      </p>
    </Formulario>
  );
}
