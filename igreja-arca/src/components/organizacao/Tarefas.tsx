"use client";

import { Check, ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Botao, BotaoIcone } from "@/components/ui/Botao";
import { CampoArea, CampoSelecao, CampoTexto, MensagemErro } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { cx } from "@/components/ui/cx";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { SeloExemplo } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { formatarDataLonga } from "@/lib/tempo";
import { acaoConcluirTarefa, acaoExcluirTarefa, acaoSalvarTarefa } from "@/server/acoes/organizacao";
import type { Tarefa } from "@/server/organizacao";

const FORA = "fora";

/** Uma tarefa com o botão de concluir. Usada também no perfil, sem edição. */
export function LinhaTarefa({ t, aoEditar }: { t: Tarefa; aoEditar?: () => void }) {
  const confirmar = useConfirmar();
  const concluir = useAcao(acaoConcluirTarefa);
  const excluir = useAcao(acaoExcluirTarefa);
  const ocupada = concluir.enviando || excluir.enviando;
  return (
    <div className={cx("flex items-start gap-3 py-4 transition-opacity sm:gap-4", ocupada && "opacity-50")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={t.concluida}
        aria-label={t.titulo}
        disabled={ocupada}
        onClick={() => concluir.executar({ id: t.id, concluida: !t.concluida })}
        className="group -ml-1.5 flex size-11 shrink-0 items-center justify-center rounded-full"
      >
        <span aria-hidden className={cx("flex h-8 w-7 items-center justify-center rounded-t-full rounded-b-md border-[1.5px] transition-colors", t.concluida ? "border-marrom bg-marrom text-creme" : "border-campo bg-branco text-transparent group-hover:border-marrom group-hover:text-campo")}>
          <Check className="size-4" strokeWidth={3} />
        </span>
      </button>
      <div className="min-w-0 flex-1 pt-2">
        <p className={cx("font-bold leading-snug", t.concluida && "text-suave line-through decoration-1")}>{t.titulo}</p>
        {t.detalhe && !t.concluida && <p className="mt-1 whitespace-pre-line">{t.detalhe}</p>}
        <p className="mt-1 text-[0.9375rem] text-suave">
          {[t.responsavelNome || "Sem responsável", t.ministerioNome].filter(Boolean).join(", ")}
          {t.prazo && !t.concluida && <span className={cx("block", t.atrasada && "font-semibold text-alerta")}>{t.atrasada ? `Era para ${formatarDataLonga(t.prazo)}` : `Até ${formatarDataLonga(t.prazo)}`}</span>}
        </p>
        {t.exemplo && <SeloExemplo />}
      </div>
      {aoEditar && (
        <div className="flex shrink-0 text-marrom max-sm:flex-col">
          {!t.concluida && <BotaoIcone icone={Pencil} rotulo={`Editar: ${t.titulo}`} onClick={aoEditar} disabled={ocupada} />}
          <BotaoIcone
            icone={Trash2}
            rotulo={`Excluir: ${t.titulo}`}
            disabled={ocupada}
            onClick={async () => {
              if (await confirmar({ titulo: "Excluir esta tarefa?", texto: `"${t.titulo}" sai da lista de todo mundo.`, confirmar: "Excluir", perigo: true })) excluir.executar({ id: t.id });
            }}
          />
        </div>
      )}
    </div>
  );
}

export interface TarefasProps {
  abertas: Tarefa[];
  concluidas: Tarefa[];
  pessoas: { id: string; nome: string }[];
  ministerios: { id: string; nome: string }[];
  prazoSugerido: string;
}

export function Tarefas({ abertas, concluidas, pessoas, ministerios, prazoSugerido }: TarefasProps) {
  const [editando, setEditando] = useState<Tarefa | "nova" | null>(null);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-guia text-suave">{abertas.length === 0 ? "Tudo em dia por aqui." : abertas.length === 1 ? "1 tarefa esperando alguém cuidar." : `${abertas.length} tarefas esperando alguém cuidar.`}</p>
        <Botao icone={Plus} onClick={() => setEditando("nova")}>
          Nova tarefa
        </Botao>
      </div>
      {abertas.length ? (
        <ul className="divide-y-[1.5px] divide-bege border-y-[1.5px] border-bege">
          {abertas.map((t) => (
            <li key={t.id}>
              <LinhaTarefa t={t} aoEditar={() => setEditando(t)} />
            </li>
          ))}
        </ul>
      ) : (
        <EstadoVazio icone={ListChecks} titulo="A casa está em ordem" texto="Quando houver algo para preparar esta semana, anote aqui e escolha quem vai cuidar." />
      )}
      {concluidas.length > 0 && (
        <details className="mt-6">
          <summary className="flex min-h-12 w-fit items-center font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-[6px]">Concluídas nas últimas duas semanas ({concluidas.length})</summary>
          <ul className="mt-2 divide-y-[1.5px] divide-bege">
            {concluidas.map((t) => (
              <li key={t.id}>
                <LinhaTarefa t={t} aoEditar={() => setEditando(t)} />
              </li>
            ))}
          </ul>
        </details>
      )}
      {editando && <ModalTarefa tarefa={editando === "nova" ? null : editando} {...{ pessoas, ministerios, prazoSugerido }} aoFechar={() => setEditando(null)} />}
    </>
  );
}

function ModalTarefa({ tarefa, pessoas, ministerios, prazoSugerido, aoFechar }: Pick<TarefasProps, "pessoas" | "ministerios" | "prazoSugerido"> & { tarefa: Tarefa | null; aoFechar: () => void }) {
  const { executar, enviando, erro, campos } = useAcao(acaoSalvarTarefa, { toastErro: false, aoSucesso: aoFechar });
  const [quem, setQuem] = useState(tarefa?.responsavelId ?? (tarefa?.responsavelNome ? FORA : ""));
  // Quem deixou de ser da equipe continua visível até alguém trocar.
  const opcoes = pessoas.map((p) => ({ valor: p.id, rotulo: p.nome }));
  if (tarefa?.responsavelId && !pessoas.some((p) => p.id === tarefa.responsavelId)) opcoes.unshift({ valor: tarefa.responsavelId, rotulo: tarefa.responsavelNome });
  return (
    <Modal aberto aoFechar={aoFechar} travado={enviando} titulo={tarefa ? "Editar tarefa" : "Nova tarefa da semana"}>
      <Formulario
        erros={campos}
        className="space-y-5"
        aoEnviar={(d) =>
          executar({
            id: tarefa?.id,
            titulo: String(d.get("titulo")),
            detalhe: String(d.get("detalhe")),
            responsavelId: quem && quem !== FORA ? quem : null,
            responsavelNome: quem === FORA ? String(d.get("responsavelNome")) : "",
            ministerioId: String(d.get("ministerioId")) || null,
            prazo: String(d.get("prazo")),
          })
        }
      >
        <CampoTexto rotulo="O que precisa ser feito?" nome="titulo" required maxLength={140} defaultValue={tarefa?.titulo} erro={campos.titulo} />
        <CampoArea rotulo="Detalhes" nome="detalhe" opcional rows={3} maxLength={1000} defaultValue={tarefa?.detalhe} erro={campos.detalhe} />
        <CampoSelecao rotulo="Quem vai cuidar?" nome="responsavelId" vazio="Ninguém ainda" opcoes={[...opcoes, { valor: FORA, rotulo: "Alguém sem conta no app" }]} value={quem} onChange={(e) => setQuem(e.target.value)} erro={campos.responsavelId} />
        {quem === FORA && <CampoTexto rotulo="Nome da pessoa" nome="responsavelNome" maxLength={100} defaultValue={tarefa?.responsavelId ? "" : tarefa?.responsavelNome} erro={campos.responsavelNome} />}
        <div className="grid gap-5 sm:grid-cols-2">
          <CampoSelecao rotulo="Ministério" nome="ministerioId" vazio="Toda a casa" opcoes={ministerios.map((m) => ({ valor: m.id, rotulo: m.nome }))} defaultValue={tarefa?.ministerioId ?? ""} erro={campos.ministerioId} />
          <CampoTexto rotulo="Prazo" nome="prazo" type="date" opcional defaultValue={tarefa ? (tarefa.prazo ?? "") : prazoSugerido} erro={campos.prazo} />
        </div>
        <div role="alert">
          <MensagemErro>{Object.keys(campos).length === 0 ? erro : null}</MensagemErro>
        </div>
        <Botao type="submit" largo carregando={enviando}>
          {enviando ? "Guardando..." : tarefa ? "Guardar mudanças" : "Criar tarefa"}
        </Botao>
      </Formulario>
    </Modal>
  );
}
