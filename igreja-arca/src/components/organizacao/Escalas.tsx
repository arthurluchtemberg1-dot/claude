"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { IconeMinisterio } from "@/components/servir/IconeMinisterio";
import { Avatar } from "@/components/ui/Avatar";
import { Botao, BotaoIcone, LinkBotao } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto, MensagemErro } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { cx } from "@/components/ui/cx";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { primeiroNome, ROTULO_STATUS_ESCALA } from "@/lib/dominio";
import { analisarData, formatarDataLonga, formatarHora, MESES_CURTOS, nomeDiaSemana } from "@/lib/tempo";
import { acaoEscalar, acaoRemoverDaEscala } from "@/server/acoes/servir";
import type { PessoaEscalada, PessoaMinisterio } from "@/server/servir";

export interface EscalaNaTela {
  chave: string;
  cultoId: string;
  cultoNome: string;
  diaSemana: number;
  hora: string;
  data: string;
  equipes: { ministerioId: string; nome: string; icone: string; total: number; pessoas: PessoaEscalada[] }[];
}

export interface EscalasProps {
  escalas: EscalaNaTela[];
  /** Membro em diante. */
  veNomes: boolean;
  logado: boolean;
  /** Só vem para líder e admin; é o que libera a edição (o servidor confere de novo). */
  equipes: Record<string, PessoaMinisterio[]> | null;
  admin: boolean;
}

export function Escalas({ escalas, veNomes, logado, equipes, admin }: EscalasProps) {
  const [chave, setChave] = useState(escalas[0]?.chave ?? "");
  const [escalando, setEscalando] = useState<string | null>(null);
  const atual = escalas.find((e) => e.chave === chave) ?? escalas[0];
  if (!atual) return <p className="text-guia text-suave">Nenhum culto na agenda por enquanto.</p>;
  const alvo = atual.equipes.find((e) => e.ministerioId === escalando) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-14">
      <div role="group" aria-label="Escolha o culto" className="rolagem-oculta -mx-[clamp(1.125rem,4.5vw,3rem)] flex gap-2.5 overflow-x-auto px-[clamp(1.125rem,4.5vw,3rem)] py-1 lg:mx-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0">
        {escalas.map((e) => {
          const sim = e.chave === atual.chave;
          const d = analisarData(e.data);
          return (
            <button
              key={e.chave}
              type="button"
              aria-pressed={sim}
              onClick={() => setChave(e.chave)}
              className={cx("flex shrink-0 items-center gap-3.5 rounded-campo px-4 py-3 text-left transition-colors max-lg:w-60 lg:w-full", sim ? "tom-escuro bg-marrom" : "bg-branco hover:bg-areia")}
            >
              <span className="w-9 shrink-0 text-center leading-none">
                <span className="block text-2xl font-extrabold tracking-[-0.04em]">{d?.dia}</span>
                <span className="mt-0.5 block text-[0.8125rem] font-semibold">{d && MESES_CURTOS[d.mes - 1]}</span>
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block font-bold">{e.cultoNome}</span>
                <span className="mt-0.5 block text-[0.9375rem] text-suave">
                  {nomeDiaSemana(e.diaSemana).replace("-feira", "")}, {formatarHora(e.hora)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="min-w-0 rounded-cartao bg-creme p-5 sm:p-9">
        <h3 className="text-secao text-marrom">{atual.cultoNome}</h3>
        <p className="mt-1 text-suave first-letter:uppercase">
          {formatarDataLonga(atual.data)}, às {formatarHora(atual.hora)}
        </p>
        <ul className="mt-6 divide-y-[1.5px] divide-bege border-t-[1.5px] border-bege">
          {atual.equipes.map((eq) => (
            <li key={eq.ministerioId} className="grid items-start gap-x-6 gap-y-3 py-5 sm:grid-cols-[13rem_1fr_auto]">
              <h4 className="flex items-center gap-3 font-bold leading-snug text-marrom sm:min-h-11">
                <IconeMinisterio nome={eq.icone} className="size-5.5 shrink-0" />
                {eq.nome}
              </h4>
              {eq.pessoas.length ? (
                <ul className="min-w-0 space-y-1.5">
                  {eq.pessoas.map((p) => (
                    <Pessoa key={p.escalaId} p={p} editavel={!!equipes} ministerio={eq.nome} />
                  ))}
                </ul>
              ) : (
                <p className="text-suave sm:flex sm:min-h-11 sm:items-center">{eq.total === 0 ? "Ninguém escalado ainda" : eq.total === 1 ? "1 pessoa escalada" : `${eq.total} pessoas escaladas`}</p>
              )}
              {equipes && (
                <Botao variante="suave" tamanho="pequeno" icone={Plus} onClick={() => setEscalando(eq.ministerioId)} aria-label={`Escalar alguém em ${eq.nome}`} className="w-fit">
                  Escalar
                </Botao>
              )}
            </li>
          ))}
        </ul>
        {!veNomes && <p className="mt-6 text-[0.9375rem] text-suave">{logado ? "Os nomes de quem serve aparecem para os membros da casa. A liderança confirma a sua membresia." : "Os nomes de quem serve aparecem só para os membros da casa, depois de entrar na conta."}</p>}
      </div>

      {equipes && alvo && (
        <ModalEscalar key={atual.chave + alvo.ministerioId} escala={atual} ministerio={alvo} equipe={equipes[alvo.ministerioId] ?? []} admin={admin} aoFechar={() => setEscalando(null)} />
      )}
    </div>
  );
}

function Pessoa({ p, editavel, ministerio }: { p: PessoaEscalada; editavel: boolean; ministerio: string }) {
  const confirmar = useConfirmar();
  const { executar, enviando } = useAcao(acaoRemoverDaEscala);
  return (
    <li className={cx("flex min-h-11 items-center gap-3", enviando && "opacity-50")}>
      <Avatar nome={p.nome} foto={p.avatarUrl} tamanho="pequeno" />
      <span className="min-w-0 flex-1 leading-snug">
        <span className={cx("font-semibold", p.status === "recusada" && "line-through decoration-2")}>{p.nome}</span>
        <span className="block text-[0.9375rem] text-suave">
          {p.funcao && `${p.funcao}. `}
          {ROTULO_STATUS_ESCALA[p.status]}
        </span>
      </span>
      {editavel && (
        <BotaoIcone
          icone={X}
          rotulo={`Tirar ${p.nome} da escala`}
          disabled={enviando}
          className="text-marrom"
          onClick={async () => {
            if (await confirmar({ titulo: `Tirar ${primeiroNome(p.nome)} da escala?`, texto: `A pessoa recebe um aviso de que não está mais em ${ministerio} neste culto.`, confirmar: "Tirar da escala", perigo: true })) executar({ id: p.escalaId });
          }}
        />
      )}
    </li>
  );
}

function ModalEscalar({ escala, ministerio, equipe, admin, aoFechar }: { escala: EscalaNaTela; ministerio: EscalaNaTela["equipes"][number]; equipe: PessoaMinisterio[]; admin: boolean; aoFechar: () => void }) {
  const { executar, enviando, erro, campos } = useAcao(acaoEscalar, { toastErro: false, aoSucesso: aoFechar });
  const livres = equipe.filter((p) => !ministerio.pessoas.some((x) => x.usuarioId === p.usuarioId));
  return (
    <Modal aberto aoFechar={aoFechar} travado={enviando} tamanho="pequeno" titulo={`Escalar em ${ministerio.nome}`} texto={`${escala.cultoNome}, ${formatarDataLonga(escala.data)}, às ${formatarHora(escala.hora)}.`}>
      {livres.length === 0 ? (
        <div className="pb-2 text-center">
          <p>{equipe.length ? "Toda a equipe já está nesta escala." : "Esta equipe ainda não tem ninguém. As pessoas aparecem aqui quando a inscrição delas é aprovada por um administrador."}</p>
          {admin && (
            <LinkBotao href="/admin/voluntarios" variante="contorno" className="mt-5">
              Ver inscrições e equipes
            </LinkBotao>
          )}
        </div>
      ) : (
        <Formulario
          erros={campos}
          className="space-y-5"
          aoEnviar={(d) => executar({ cultoId: escala.cultoId, data: escala.data, ministerioId: ministerio.ministerioId, usuarioId: String(d.get("usuarioId")), funcao: String(d.get("funcao")) })}
        >
          <CampoSelecao rotulo="Quem vai servir?" nome="usuarioId" opcoes={livres.map((p) => ({ valor: p.usuarioId, rotulo: p.funcao === "lider" ? `${p.nome} (líder)` : p.nome }))} ajuda="Só aparece quem já é da equipe." erro={campos.usuarioId} />
          <CampoTexto rotulo="Função" nome="funcao" opcional maxLength={80} placeholder="Teclado, porta principal, projeção..." erro={campos.funcao} />
          <div role="alert">
            <MensagemErro>{Object.keys(campos).length === 0 ? erro : null}</MensagemErro>
          </div>
          <Botao type="submit" largo carregando={enviando}>
            {enviando ? "Escalando..." : "Escalar e avisar"}
          </Botao>
        </Formulario>
      )}
    </Modal>
  );
}
