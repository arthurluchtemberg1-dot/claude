"use client";

import { Check, Plus } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BotaoComConta } from "@/components/conta/BotaoComConta";
import { linkConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import type { TipoSolicitacao } from "@/lib/dominio";
import type { Solicitacao } from "@/server/pastoral";
import { FormularioPastoral } from "./Formularios";
import { StatusSolicitacao } from "./StatusSolicitacao";

const PASSOS: { tipo: TipoSolicitacao; ancora: string; titulo: string; frase: string; texto: string }[] = [
  { tipo: "batismo", ancora: "batizar", titulo: "Quero me batizar", frase: "Declarar diante de todos que eu pertenço a Jesus.", texto: "Que passo bonito. Antes do dia, alguém da liderança conversa com você, ouve a sua história e responde às suas perguntas." },
  { tipo: "membresia", ancora: "membresia", titulo: "Quero fazer parte da Igreja Arca", frase: "Chamar esta casa de minha.", texto: "Fazer parte é mais do que frequentar: é ser conhecido, cuidar e ser cuidado. Conte um pouco de você e a gente te explica o caminho." },
  { tipo: "decisao", ancora: "decisao", titulo: "Aceitei Jesus ou quero me reconciliar", frase: "Começar, ou recomeçar, sem precisar explicar tudo.", texto: "Não importa se foi hoje, num culto ou sozinho no quarto. Você não precisa saber o que fazer agora. A gente caminha junto." },
  { tipo: "conversa", ancora: "conversa", titulo: "Quero conversar com um pastor", frase: "Ser ouvido com calma, sem julgamento.", texto: "Pode ser uma dúvida, um luto, um casamento apertado ou só vontade de conversar. Escreva o que conseguir." },
];

function assinarAncora(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

/** Os quatro pedidos, cada um com o seu formulário. #batizar, #membresia, #decisao e #conversa já chegam abertos. */
export function PassosDeFe({ solicitacoes, telefone }: { /** Da mais nova para a mais antiga. */ solicitacoes: Solicitacao[]; telefone: string }) {
  const daUrl = useSyncExternalStore(
    assinarAncora,
    () => window.location.hash.slice(1),
    () => "",
  );
  /** null: segue o endereço da página. "": a pessoa fechou tudo. */
  const [escolha, setEscolha] = useState<string | null>(null);
  const aberto = escolha ?? daUrl;

  useEffect(() => {
    const ir = () => {
      setEscolha(null);
      const id = window.location.hash.slice(1);
      if (PASSOS.some((p) => p.ancora === id)) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    window.addEventListener("hashchange", ir);
    // Quem chega pelo login já vem com a âncora no endereço.
    const id = window.location.hash.slice(1);
    if (PASSOS.some((p) => p.ancora === id)) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    return () => window.removeEventListener("hashchange", ir);
  }, []);

  return (
    <ul className="border-t-[1.5px] border-marrom/25">
      {PASSOS.map((p) => {
        const sim = aberto === p.ancora;
        const ultima = solicitacoes.find((s) => s.tipo === p.tipo) ?? null;
        const emAberto = !!ultima && ultima.status !== "concluido";
        return (
          <li key={p.tipo} id={p.ancora} className="border-b-[1.5px] border-marrom/25">
            <h3>
              <button type="button" aria-expanded={sim} aria-controls={`${p.ancora}-painel`} onClick={() => setEscolha(sim ? "" : p.ancora)} className="group flex w-full items-center gap-5 py-6 text-left sm:gap-8 sm:py-8">
                <span className="min-w-0 flex-1">
                  <span className="block text-secao text-marrom">{p.titulo}</span>
                  <span className="mt-1 block text-guia">{p.frase}</span>
                  {emAberto && <span className="mt-2 block text-[0.9375rem] font-bold text-marrom">{ultima.status === "novo" ? "Pedido enviado, com a liderança" : "Em conversa com a liderança"}</span>}
                </span>
                <span aria-hidden className={cx("flex h-14 w-12 shrink-0 items-center justify-center rounded-t-full rounded-b-lg transition-colors duration-300", sim ? "bg-marrom text-creme" : "bg-creme text-marrom group-hover:bg-areia")}>
                  <Plus className={cx("size-5 transition-transform duration-300 ease-casa", sim && "rotate-45")} strokeWidth={2.2} />
                </span>
              </button>
            </h3>
            <div id={`${p.ancora}-painel`} hidden={!sim} className="pb-10 sm:pb-14">
              {sim && (
                <div className="grid animate-surgir gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
                  <p className="max-w-[44ch] text-guia">{p.texto}</p>
                  <div className="rounded-cartao bg-creme p-5 sm:p-9">
                    <Painel passo={p} ultima={ultima} telefone={telefone} />
                  </div>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Painel({ passo, ultima, telefone }: { passo: (typeof PASSOS)[number]; ultima: Solicitacao | null; telefone: string }) {
  const sessao = useSessao();
  const [enviado, setEnviado] = useState(false);
  const [denovo, setDenovo] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const comStatus = !!ultima && !denovo;
  // O status chega junto com a tela atualizada, um instante depois do envio.
  useEffect(() => {
    if (!enviado || !comStatus) return;
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.scrollIntoView({ block: "center" });
  }, [enviado, comStatus]);
  const voltar = `/batismo#${passo.ancora}`;

  if (!sessao) {
    return (
      <>
        <p className="text-secao text-marrom">A gente quer saber quem é você</p>
        <p className="mt-3">Entre na sua conta, ou crie uma em um minutinho, e a gente te traz de volta para este formulário.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <BotaoComConta motivo="batismo" voltar={voltar}>
            Entrar e continuar
          </BotaoComConta>
          <LinkBotao variante="contorno" href={linkConta("/cadastro", voltar, "batismo")}>
            Criar minha conta
          </LinkBotao>
        </div>
      </>
    );
  }
  if (ultima && comStatus) {
    return (
      <>
        <h4 ref={titulo} tabIndex={-1} className="flex items-center gap-3 text-secao text-marrom outline-none">
          {enviado && (
            <span aria-hidden className="flex size-9 shrink-0 animate-surgir items-center justify-center rounded-full bg-marrom text-creme">
              <Check className="size-5" strokeWidth={3} />
            </span>
          )}
          {enviado ? "Recebemos com alegria" : ultima.status === "concluido" ? "Você já deu este passo" : "O seu pedido está com a gente"}
        </h4>
        <div className="mt-2">
          <StatusSolicitacao s={ultima} />
        </div>
        {ultima.status === "concluido" && (
          <Botao variante="contorno" className="mt-6" onClick={() => {
              setEnviado(false);
              setDenovo(true);
            }}>
            Fazer um novo pedido
          </Botao>
        )}
      </>
    );
  }
  return (
    <FormularioPastoral
      tipo={passo.tipo}
      telefone={telefone}
      aoEnviar={() => {
        setEnviado(true);
        setDenovo(false);
      }}
    />
  );
}
