"use client";

import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Botao, BotaoIcone } from "@/components/ui/Botao";
import { CampoArea, CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { cx } from "@/components/ui/cx";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { formatarDataLonga } from "@/lib/tempo";
import { acaoConcluirTarefa, acaoExcluirTarefa, acaoSalvarTarefa } from "@/server/acoes/organizacao";
import type { Tarefa } from "@/server/organizacao";
import { ErroGeral } from "./Erro";

export interface OpcoesTarefa {
  pessoas: { id: string; nome: string }[];
  ministerios: { id: string; nome: string }[];
  prazoSugerido: string;
}

function JanelaTarefa({ tarefa, opcoes, aoFechar }: { tarefa?: Tarefa; opcoes: OpcoesTarefa; aoFechar: () => void }) {
  const [quem, setQuem] = useState(tarefa?.responsavelId ?? (tarefa?.responsavelNome ? "outra" : ""));
  const { executar, enviando, erro, campos } = useAcao(acaoSalvarTarefa, { aoSucesso: aoFechar, toastErro: false });
  const id = `tarefa-${tarefa?.id ?? "nova"}`;
  return (
    <Modal
      aberto
      aoFechar={aoFechar}
      travado={enviando}
      titulo={tarefa ? "Mudar a tarefa" : "O que precisa ser feito?"}
      acoes={
        <Botao type="submit" form={id} carregando={enviando}>
          {tarefa ? "Salvar tarefa" : "Criar tarefa"}
        </Botao>
      }
    >
      <Formulario
        id={id}
        erros={campos}
        className="space-y-5"
        aoEnviar={(d) => {
          const s = (k: string) => String(d.get(k) ?? "");
          executar({ id: tarefa?.id, titulo: s("titulo"), detalhe: s("detalhe"), prazo: s("prazo"), ministerioId: s("ministerioId") || null, responsavelId: quem && quem !== "outra" ? quem : null, responsavelNome: quem === "outra" ? s("responsavelNome") : "" });
        }}
      >
        <CampoTexto rotulo="Tarefa" nome="titulo" maxLength={140} defaultValue={tarefa?.titulo} placeholder="Ex.: Comprar o suco da Santa Ceia" erro={campos.titulo} />
        <div className="grid gap-5 sm:grid-cols-2">
          <CampoSelecao rotulo="Quem faz" nome="responsavelId" vazio="Ainda ninguém" value={quem} onChange={(e) => setQuem(e.target.value)} opcoes={[...opcoes.pessoas.map((p) => ({ valor: p.id, rotulo: p.nome })), { valor: "outra", rotulo: "Outra pessoa (sem conta)" }]} erro={campos.responsavelId} />
          <CampoTexto rotulo="Até quando" nome="prazo" type="date" opcional defaultValue={tarefa ? (tarefa.prazo ?? "") : opcoes.prazoSugerido} erro={campos.prazo} />
        </div>
        {quem === "outra" && <CampoTexto rotulo="Nome de quem faz" nome="responsavelNome" maxLength={100} defaultValue={tarefa?.responsavelId ? "" : tarefa?.responsavelNome} erro={campos.responsavelNome} />}
        <CampoSelecao rotulo="Ministério" nome="ministerioId" opcional vazio="Da casa toda" defaultValue={tarefa?.ministerioId ?? ""} opcoes={opcoes.ministerios.map((m) => ({ valor: m.id, rotulo: m.nome }))} erro={campos.ministerioId} />
        <CampoArea rotulo="Detalhes" nome="detalhe" opcional rows={3} maxLength={1000} defaultValue={tarefa?.detalhe} erro={campos.detalhe} />
        <ErroGeral erro={erro} campos={campos} />
      </Formulario>
    </Modal>
  );
}

export function NovaTarefa({ opcoes }: { opcoes: OpcoesTarefa }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Botao icone={Plus} onClick={() => setAberto(true)}>
        Nova tarefa
      </Botao>
      {aberto && <JanelaTarefa opcoes={opcoes} aoFechar={() => setAberto(false)} />}
    </>
  );
}

export function LinhaTarefa({ tarefa: t, opcoes }: { tarefa: Tarefa; opcoes: OpcoesTarefa }) {
  const [editando, setEditando] = useState(false);
  const confirmar = useConfirmar();
  const concluir = useAcao(acaoConcluirTarefa);
  const excluir = useAcao(acaoExcluirTarefa);
  const feito = concluir.enviando ? !t.concluida : t.concluida;
  const extras = [t.responsavelNome || "Ainda sem responsável", t.ministerioNome, t.prazo && !t.concluida ? (t.atrasada ? `venceu ${formatarDataLonga(t.prazo)}` : `até ${formatarDataLonga(t.prazo)}`) : ""].filter(Boolean);
  return (
    <li className="flex flex-wrap items-start gap-x-2 border-t border-linha py-3 last:border-b">
      <button
        type="button"
        role="checkbox"
        aria-checked={feito}
        aria-label={`${t.titulo}: ${t.concluida ? "reabrir" : "marcar como feita"}`}
        disabled={concluir.enviando}
        onClick={() => concluir.executar({ id: t.id, concluida: !t.concluida })}
        className="flex size-12 shrink-0 items-center justify-center rounded-full hover:bg-bege"
      >
        <span aria-hidden className={cx("flex size-7 items-center justify-center rounded-full border-2 transition-colors", feito ? "border-marrom bg-marrom text-creme" : "border-campo bg-branco")}>
          {feito && <Check className="size-4" strokeWidth={3} />}
        </span>
      </button>
      <div className="min-w-0 flex-1 py-1.5 max-sm:min-w-[calc(100%-3.75rem)]">
        <p className={cx("font-bold leading-snug", feito && "text-suave line-through decoration-1")}>{t.titulo}</p>
        <p className={cx("mt-0.5 text-[0.9375rem] leading-snug", t.atrasada ? "font-semibold text-alerta" : "text-suave")}>{extras.join(", ")}</p>
        {t.detalhe && !feito && <p className="mt-1.5 max-w-[62ch] whitespace-pre-line text-[0.9375rem]">{t.detalhe}</p>}
      </div>
      <span className="flex max-sm:-ml-3 max-sm:pl-14">
        {!t.concluida && <BotaoIcone icone={Pencil} rotulo={`Mudar: ${t.titulo}`} onClick={() => setEditando(true)} className="text-marrom" />}
        <BotaoIcone
          icone={Trash2}
          rotulo={`Excluir: ${t.titulo}`}
          disabled={excluir.enviando}
          className="text-marrom"
          onClick={async () => {
            if (await confirmar({ titulo: "Excluir esta tarefa?", texto: `"${t.titulo}" some da lista. Se já foi feita, prefira marcar como concluída.`, confirmar: "Excluir", perigo: true })) excluir.executar({ id: t.id });
          }}
        />
      </span>
      {editando && <JanelaTarefa tarefa={t} opcoes={opcoes} aoFechar={() => setEditando(false)} />}
    </li>
  );
}
