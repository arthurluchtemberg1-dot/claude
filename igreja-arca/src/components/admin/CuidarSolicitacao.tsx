"use client";

import { Check, NotebookPen } from "lucide-react";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { CampoArea } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { cx } from "@/components/ui/cx";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { primeiroNome, ROTULO_STATUS_SOLICITACAO, STATUS_SOLICITACAO, type StatusSolicitacao, type TipoSolicitacao } from "@/lib/dominio";
import { acaoAtualizarSolicitacao } from "@/server/acoes/pastoral";

/** O que o app faz sozinho quando a liderança conclui cada tipo de pedido. */
const AO_CONCLUIR: Record<TipoSolicitacao, (nome: string) => string> = {
  batismo: (n) => `Conclua só depois do batismo. ${n} fica como batizado(a) no app e recebe uma mensagem de celebração.`,
  membresia: (n) => `${n} passa a ser membro da Igreja Arca no app e recebe as boas-vindas da família.`,
  decisao: (n) => `${n} recebe uma mensagem e o passo da conversa fica cumprido na sua caminhada.`,
  conversa: (n) => `${n} recebe um agradecimento e o passo da conversa fica cumprido na sua caminhada.`,
};

/** As três etapas em linha: toque na etapa para mudar. */
export function EtapasSolicitacao({ id, tipo, status, nome }: { id: string; tipo: TipoSolicitacao; status: StatusSolicitacao; nome: string }) {
  const confirmar = useConfirmar();
  const { executar, enviando } = useAcao(acaoAtualizarSolicitacao);
  const atual = STATUS_SOLICITACAO.indexOf(status);
  return (
    <div role="group" aria-label={`Andamento do pedido de ${nome}`} className="flex max-w-md rounded-full bg-bege p-1" aria-busy={enviando || undefined}>
      {STATUS_SOLICITACAO.map((s, i) => (
        <button
          key={s}
          type="button"
          aria-pressed={i === atual}
          disabled={enviando}
          onClick={async () => {
            if (i === atual) return;
            if (s === "concluido" && !(await confirmar({ titulo: "Concluir este pedido?", texto: AO_CONCLUIR[tipo](primeiroNome(nome)), confirmar: "Concluir" }))) return;
            if (status === "concluido" && !(await confirmar({ titulo: "Reabrir este pedido?", texto: "Ele volta para a lista de quem espera. O que já foi registrado na caminhada da pessoa continua lá.", confirmar: "Reabrir" }))) return;
            executar({ id, status: s });
          }}
          className={cx("flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-[0.9375rem] font-semibold leading-tight transition-colors", i === atual ? "bg-marrom text-creme" : "text-profundo hover:bg-areia", enviando && "opacity-60")}
        >
          {i < atual && <Check aria-hidden className="size-4" strokeWidth={2.6} />}
          {ROTULO_STATUS_SOLICITACAO[s]}
        </button>
      ))}
    </div>
  );
}

export function AnotacaoSolicitacao({ id, anotacao, nome }: { id: string; anotacao: string; nome: string }) {
  const [editando, setEditando] = useState(false);
  const { executar, enviando, erro, campos } = useAcao(acaoAtualizarSolicitacao, { mensagem: "Anotação guardada.", aoSucesso: () => setEditando(false) });
  if (!editando) {
    return (
      <div>
        {anotacao && (
          <p className="mb-2 whitespace-pre-line rounded-campo bg-bege/70 px-4 py-3">
            <strong className="block text-[0.9375rem] text-marrom">Anotação da liderança</strong>
            {anotacao}
          </p>
        )}
        <Botao variante="texto" tamanho="pequeno" icone={NotebookPen} onClick={() => setEditando(true)}>
          {anotacao ? "Mudar a anotação" : "Fazer uma anotação"}
          <span className="sr-only"> sobre {nome}</span>
        </Botao>
      </div>
    );
  }
  return (
    <Formulario erros={campos} className="max-w-xl" aoEnviar={(d) => executar({ id, anotacao: String(d.get("anotacao") ?? "") })}>
      <CampoArea rotulo="Anotação da liderança" nome="anotacao" rows={3} maxLength={2000} defaultValue={anotacao} autoFocus ajuda={`Só administradores leem. ${primeiroNome(nome)} não vê.`} erro={campos.anotacao ?? erro} />
      <div className="mt-3 flex gap-2">
        <Botao type="submit" tamanho="pequeno" carregando={enviando}>
          Guardar anotação
        </Botao>
        <Botao variante="contorno" tamanho="pequeno" disabled={enviando} onClick={() => setEditando(false)}>
          Voltar
        </Botao>
      </div>
    </Formulario>
  );
}
