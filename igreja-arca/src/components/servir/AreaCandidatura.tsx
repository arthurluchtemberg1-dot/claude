"use client";

import { ArrowRight, Check, UserPlus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BotaoComConta } from "@/components/conta/BotaoComConta";
import { linkConta } from "@/components/conta/motivos";
import { CampoTelefone } from "@/components/perfil/CampoTelefone";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoArea, CampoSelecao, GrupoMarcacao, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { acaoCandidatar } from "@/server/acoes/servir";
import type { Candidatura } from "@/server/servir";
import { Inscricao } from "./MinhasInscricoes";

const OUTROS_DIAS = ["Durante a semana, de dia", "Durante a semana, à noite", "Sábado"];

export interface AreaCandidaturaProps {
  ministerio: { id: string; nome: string; vagasAbertas: boolean };
  /** Ministérios com vaga, para a pessoa poder mudar de ideia. */
  opcoes: { id: string; nome: string }[];
  cultos: { id: string; rotulo: string }[];
  telefone: string;
  /** A inscrição mais recente para este ministério. */
  candidatura: Candidatura | null;
  naEquipe: boolean;
}

export function AreaCandidatura(p: AreaCandidaturaProps) {
  const sessao = useSessao();
  const [enviadoPara, setEnviadoPara] = useState<{ id: string; nome: string } | null>(null);
  const aviso = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (enviadoPara) {
      aviso.current?.focus({ preventScroll: true });
      aviso.current?.scrollIntoView({ block: "center" });
    }
  }, [enviadoPara]);

  if (enviadoPara) {
    return (
      <div className="text-center">
        <span aria-hidden className="mx-auto flex h-28 w-24 animate-surgir items-end justify-center rounded-t-full rounded-b-2xl bg-marrom pb-7 text-creme">
          <Check className="size-10" strokeWidth={2.4} />
        </span>
        <h3 ref={aviso} tabIndex={-1} className="mt-6 text-secao text-marrom outline-none">
          Recebemos a sua inscrição
        </h3>
        <p className="mx-auto mt-3 max-w-[44ch] text-guia">Obrigado por querer cuidar da casa com a gente. A liderança vai ler o que você escreveu sobre {enviadoPara.nome} e te procurar.</p>
        <LinkBotao href="/servir#minhas-inscricoes" className="mt-7" iconeDepois={ArrowRight}>
          Acompanhar a minha inscrição
        </LinkBotao>
      </div>
    );
  }
  if (p.naEquipe) {
    return (
      <div>
        <h3 className="text-secao text-marrom">Você já é desta equipe</h3>
        <p className="mt-3 text-guia">Obrigado por servir em {p.ministerio.nome}. Quando a liderança montar as escalas, elas aparecem para você confirmar.</p>
        <LinkBotao href="/servir#escala" className="mt-6" iconeDepois={ArrowRight}>
          Ver a minha escala
        </LinkBotao>
      </div>
    );
  }
  if (p.candidatura && (p.candidatura.status === "recebida" || p.candidatura.status === "em_conversa")) {
    return (
      <div>
        <h3 className="text-secao text-marrom">A sua inscrição está com a gente</h3>
        <Inscricao c={p.candidatura} semTitulo />
      </div>
    );
  }
  if (!p.ministerio.vagasAbertas) {
    return (
      <div>
        <h3 className="text-secao text-marrom">Esta equipe está completa agora</h3>
        <p className="mt-3 text-guia">Mas a casa é grande. Veja os outros ministérios, tem lugar para você em algum deles.</p>
        <LinkBotao href="/servir#ministerios" className="mt-6">
          Conhecer outros ministérios
        </LinkBotao>
      </div>
    );
  }
  const aqui = `/servir/${p.ministerio.id}#candidatura`;
  if (!sessao) {
    return (
      <div>
        <h3 className="text-secao text-marrom">Primeiro, quem é você?</h3>
        <p className="mt-3 text-guia">Para a liderança te encontrar, você precisa de uma conta. Leva um minutinho, e depois a gente te traz de volta para cá.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <BotaoComConta motivo="servir" voltar={aqui}>
            Entrar e me inscrever
          </BotaoComConta>
          <LinkBotao variante="contorno" icone={UserPlus} href={linkConta("/cadastro", aqui, "servir")}>
            Criar minha conta
          </LinkBotao>
        </div>
      </div>
    );
  }
  return <FormularioCandidatura {...p} aoEnviar={setEnviadoPara} />;
}

function FormularioCandidatura({ ministerio, opcoes, cultos, telefone, candidatura, aoEnviar }: AreaCandidaturaProps & { aoEnviar: (m: { id: string; nome: string }) => void }) {
  const [escolhido, setEscolhido] = useState(ministerio.id);
  const { executar, enviando, erro, campos } = useAcao(acaoCandidatar, {
    toastErro: false,
    mensagem: false,
    aoSucesso: () => aoEnviar(opcoes.find((o) => o.id === escolhido) ?? ministerio),
  });
  return (
    <>
      {candidatura?.status === "nao_agora" && <p className="mb-6 border-l-[3px] border-dourado pl-4">A sua inscrição anterior não seguiu adiante naquele momento. Se o seu coração continua aqui, pode tentar de novo.</p>}
      <Formulario
        erros={campos}
        className="space-y-7"
        aoEnviar={(d) =>
          executar({
            ministerioId: String(d.get("ministerioId")),
            disponibilidade: d.getAll("disponibilidade").map(String),
            experiencia: String(d.get("experiencia")),
            motivo: String(d.get("motivo")),
            telefone: String(d.get("telefone")),
          })
        }
      >
        <CampoSelecao rotulo="Onde você quer servir?" nome="ministerioId" opcoes={opcoes.map((o) => ({ valor: o.id, rotulo: o.nome }))} value={escolhido} onChange={(e) => setEscolhido(e.target.value)} erro={campos.ministerioId} />
        <GrupoMarcacao legenda="Quando você pode?" ajuda="Marque tudo o que costuma dar certo para você." nome="disponibilidade" opcoes={[...cultos.map((c) => ({ valor: c.id, rotulo: c.rotulo })), ...OUTROS_DIAS.map((o) => ({ valor: o, rotulo: o }))]} erro={campos.disponibilidade} />
        <CampoArea rotulo="Por que você quer servir?" nome="motivo" required rows={4} maxLength={1000} contador ajuda="Não precisa ser bonito, só precisa ser seu." erro={campos.motivo} />
        <CampoArea rotulo="Você já fez algo parecido?" nome="experiencia" opcional rows={3} maxLength={800} ajuda="Se nunca fez, tudo bem. A gente aprende junto." erro={campos.experiencia} />
        <CampoTelefone defaultValue={telefone} ajuda="Só os administradores veem, para falar com você." erro={campos.telefone} />
        <div role="alert">
          <MensagemErro>{Object.keys(campos).length === 0 ? erro : null}</MensagemErro>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Botao type="submit" tamanho="grande" carregando={enviando} className="max-sm:w-full">
            {enviando ? "Enviando..." : "Quero servir"}
          </Botao>
          <p className="text-[0.9375rem]">
            Saiba{" "}
            <Link href="/privacidade" className="font-semibold text-marrom underline decoration-2 underline-offset-4">
              como cuidamos dos seus dados
            </Link>
            .
          </p>
        </div>
      </Formulario>
    </>
  );
}
