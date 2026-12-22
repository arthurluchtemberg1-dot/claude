"use client";

import { Plus, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Botao } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { Selo, TOM_STATUS } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { ROTULO_STATUS_ESCALA } from "@/lib/dominio";
import { acaoEscalar, acaoRemoverDaEscala } from "@/server/acoes/servir";
import type { PessoaEscalada } from "@/server/servir";
import { ErroGeral } from "./Erro";

export interface EquipeDaEscala {
  ministerioId: string;
  nome: string;
  pessoas: PessoaEscalada[];
  /** Gente da equipe que ainda não está neste culto. */
  livres: { id: string; nome: string }[];
  tamanhoEquipe: number;
}

export function EquipeEscala({ equipe, cultoId, data, quando }: { equipe: EquipeDaEscala; cultoId: string; data: string; quando: string }) {
  const [aberto, setAberto] = useState(false);
  const confirmar = useConfirmar();
  const escalar = useAcao(acaoEscalar, { aoSucesso: () => setAberto(false), toastErro: false });
  const tirar = useAcao(acaoRemoverDaEscala);
  const id = `escala-${equipe.ministerioId}`;

  return (
    <section aria-labelledby={id} className="grid gap-x-10 gap-y-3 border-t border-linha py-6 md:grid-cols-[14rem_1fr]">
      <div>
        <h3 id={id} className="text-cartao text-marrom">
          {equipe.nome}
        </h3>
        <p className="mt-1 text-[0.9375rem] text-suave">{equipe.tamanhoEquipe === 0 ? "Equipe sem ninguém" : `${equipe.tamanhoEquipe} na equipe`}</p>
      </div>
      <div>
        {equipe.pessoas.length > 0 && (
          <ul className="mb-3 space-y-2">
            {equipe.pessoas.map((p) => (
              <li key={p.escalaId} className="flex items-center gap-3 rounded-campo bg-branco py-2 pl-3 pr-1.5 shadow-suave">
                <Avatar nome={p.nome} foto={p.avatarUrl} tamanho="pequeno" />
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{p.nome}</span>
                    {p.funcao && <span className="block text-[0.9375rem] text-suave">{p.funcao}</span>}
                  </span>
                  <Selo tom={p.status === "recusada" ? "alerta" : TOM_STATUS[p.status]}>{ROTULO_STATUS_ESCALA[p.status]}</Selo>
                </span>
                <button
                  type="button"
                  aria-label={`Tirar ${p.nome} da escala`}
                  title="Tirar da escala"
                  disabled={tirar.enviando}
                  onClick={async () => {
                    if (await confirmar({ titulo: `Tirar ${p.nome} da escala?`, texto: "A pessoa recebe um aviso no app.", confirmar: "Tirar da escala", perigo: true })) tirar.executar({ id: p.escalaId });
                  }}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-marrom hover:bg-bege"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {equipe.livres.length > 0 ? (
          <Botao variante={equipe.pessoas.length ? "contorno" : "suave"} tamanho="pequeno" icone={Plus} onClick={() => setAberto(true)}>
            {equipe.pessoas.length ? "Colocar mais alguém" : "Escalar alguém"}
            <span className="sr-only"> em {equipe.nome}</span>
          </Botao>
        ) : equipe.tamanhoEquipe === 0 ? (
          <Link href={`/admin/ministerios/${equipe.ministerioId}#equipe`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-[6px]">
            <UserPlus aria-hidden className="size-5" strokeWidth={1.8} />
            Montar a equipe primeiro
          </Link>
        ) : (
          <p className="text-[0.9375rem] text-suave">A equipe inteira já está neste culto.</p>
        )}
      </div>

      <Modal
        aberto={aberto}
        aoFechar={() => {
          setAberto(false);
          escalar.limparErros();
        }}
        travado={escalar.enviando}
        titulo={`Quem serve em ${equipe.nome}?`}
        texto={quando}
        acoes={
          <Botao type="submit" form={`${id}-f`} carregando={escalar.enviando}>
            Colocar na escala
          </Botao>
        }
      >
        <Formulario
          id={`${id}-f`}
          erros={escalar.campos}
          className="space-y-5"
          aoEnviar={(d) => escalar.executar({ cultoId, data, ministerioId: equipe.ministerioId, usuarioId: String(d.get("usuarioId") ?? ""), funcao: String(d.get("funcao") ?? "") })}
        >
          <CampoSelecao rotulo="Pessoa" nome="usuarioId" vazio="Escolha alguém da equipe" opcoes={equipe.livres.map((p) => ({ valor: p.id, rotulo: p.nome }))} erro={escalar.campos.usuarioId && "Escolha alguém da equipe."} />
          <CampoTexto rotulo="O que vai fazer" nome="funcao" opcional maxLength={80} placeholder="Ex.: porta de entrada, violão, projeção" erro={escalar.campos.funcao} />
          <p className="text-[0.9375rem] text-suave">A pessoa recebe um aviso e confirma pelo app se consegue.</p>
          {!escalar.campos.usuarioId && <ErroGeral erro={escalar.erro} campos={escalar.campos} />}
        </Formulario>
      </Modal>
    </section>
  );
}
