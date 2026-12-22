"use client";

import { Check, MessagesSquare } from "lucide-react";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { CampoArea } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { primeiroNome, type StatusCandidatura } from "@/lib/dominio";
import { acaoAtualizarCandidatura } from "@/server/acoes/servir";
import type { CandidaturaAdmin } from "@/server/servir";
import { ErroGeral } from "./Erro";

const JANELA: Record<StatusCandidatura, (nome: string, ministerio: string, estava: StatusCandidatura) => { titulo: string; texto: string; botao: string; exemplo: string }> = {
  recebida: (n) => ({ titulo: "Voltar para recebida?", texto: `${n} verá que a inscrição está esperando de novo.`, botao: "Voltar para recebida", exemplo: "" }),
  em_conversa: (n) => ({ titulo: `Chamar ${n} para conversar?`, texto: `${n} fica sabendo pelo app que a liderança vai procurar.`, botao: "Avisar que vamos conversar", exemplo: "Ex.: Te chamo no WhatsApp ainda esta semana." }),
  aprovada: (n, m) => ({ titulo: `${n} entra na equipe?`, texto: `Passa a fazer parte de ${m}, vira voluntário no app e já pode ser escalado.`, botao: "Aprovar e dar boas-vindas", exemplo: "Ex.: Que alegria ter você! O primeiro encontro é antes do culto de domingo." }),
  nao_agora: (n, m, estava) => ({ titulo: "Não neste momento?", texto: estava === "aprovada" ? `${n} sai da equipe de ${m} e das próximas escalas.` : `${n} recebe um aviso cuidadoso. Um recado seu faz diferença.`, botao: "Confirmar e avisar", exemplo: "Ex.: Vamos caminhar juntos mais um pouco antes. Podemos tomar um café?" }),
};

export function CuidarCandidatura({ c }: { c: CandidaturaAdmin }) {
  const [para, setPara] = useState<StatusCandidatura | null>(null);
  const { executar, enviando, erro, campos, limparErros } = useAcao(acaoAtualizarCandidatura, { aoSucesso: () => setPara(null), toastErro: false });
  const nome = primeiroNome(c.nome);
  const j = para && JANELA[para](nome, c.ministerioNome, c.status);
  const idForm = `cand-${c.id}`;
  const abrir = (s: StatusCandidatura) => {
    limparErros();
    setPara(s);
  };
  return (
    <>
      {c.status !== "aprovada" && (
        <Botao tamanho="pequeno" icone={Check} onClick={() => abrir("aprovada")}>
          Aprovar<span className="sr-only"> {c.nome}</span>
        </Botao>
      )}
      {c.status !== "em_conversa" && c.status !== "aprovada" && (
        <Botao tamanho="pequeno" variante="suave" icone={MessagesSquare} onClick={() => abrir("em_conversa")}>
          Vamos conversar<span className="sr-only">: {c.nome}</span>
        </Botao>
      )}
      {c.status !== "nao_agora" && (
        <Botao tamanho="pequeno" variante="contorno" onClick={() => abrir("nao_agora")}>
          {c.status === "aprovada" ? "Tirar da equipe" : "Não agora"}
          <span className="sr-only">: {c.nome}</span>
        </Botao>
      )}
      <Modal
        aberto={!!j}
        aoFechar={() => setPara(null)}
        travado={enviando}
        titulo={j?.titulo}
        texto={j?.texto}
        acoes={
          <>
            <Botao variante="contorno" disabled={enviando} onClick={() => setPara(null)}>
              Voltar
            </Botao>
            <Botao type="submit" form={idForm} carregando={enviando}>
              {j?.botao}
            </Botao>
          </>
        }
      >
        <Formulario id={idForm} erros={campos} aoEnviar={(d) => para && executar({ id: c.id, status: para, recado: String(d.get("recado") ?? "") })}>
          <CampoArea rotulo={`Recado para ${nome}`} nome="recado" opcional rows={3} maxLength={500} contador placeholder={j?.exemplo} erro={campos.recado} />
          <ErroGeral erro={campos.recado ? null : erro} campos={campos} />
        </Formulario>
      </Modal>
    </>
  );
}
