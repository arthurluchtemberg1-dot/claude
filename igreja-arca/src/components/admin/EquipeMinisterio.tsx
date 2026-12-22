"use client";

import { UserPlus, UsersRound } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Botao } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/Campo";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Modal } from "@/components/ui/Modal";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { normalizar } from "@/lib/busca";
import { primeiroNome } from "@/lib/dominio";
import { acaoAdicionarNaEquipe, acaoRemoverDaEquipe } from "@/server/acoes/servir";
import type { PessoaMinisterio } from "@/server/servir";
import { BotaoAcao } from "./BotaoAcao";
import { ErroGeral } from "./Erro";

export function EquipeMinisterio({ ministerioId, nome, equipe, pessoas }: { ministerioId: string; nome: string; equipe: PessoaMinisterio[]; pessoas: { id: string; nome: string; email: string }[] }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const termo = normalizar(useDeferredValue(busca).trim());
  const por = useAcao(acaoAdicionarNaEquipe, { aoSucesso: () => setAberto(false), toastErro: false });
  const livres = pessoas.filter((p) => !equipe.some((e) => e.usuarioId === p.id));
  const achados = livres.filter((p) => normalizar(`${p.nome} ${p.email}`).includes(termo));

  return (
    <>
      {equipe.length === 0 ? (
        <EstadoVazio className="py-6!" icone={UsersRound} titulo="A equipe começa com uma pessoa" texto="Quem você colocar aqui já pode entrar na escala." />
      ) : (
        <ul className="mb-5">
          {equipe.map((p) => (
            <li key={p.usuarioId} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-linha py-3.5">
              <Avatar nome={p.nome} foto={p.avatarUrl} />
              <span className="min-w-32 flex-1">
                <span className="block font-bold leading-snug">{p.nome}</span>
                <span className="mt-1 flex flex-wrap items-center gap-2">
                  {p.funcao === "lider" && <Selo tom="andamento">Lidera a equipe</Selo>}
                  {p.exemplo && <SeloExemplo />}
                </span>
              </span>
              <span className="flex flex-wrap gap-2 max-sm:w-full">
                <BotaoAcao variante="suave" acao={acaoAdicionarNaEquipe} entrada={{ ministerioId, usuarioId: p.usuarioId, funcao: p.funcao === "lider" ? ("voluntario" as const) : ("lider" as const) }}>
                  {p.funcao === "lider" ? "Deixar de liderar" : "Marcar como líder"}
                </BotaoAcao>
                <BotaoAcao variante="contorno" acao={acaoRemoverDaEquipe} entrada={{ ministerioId, usuarioId: p.usuarioId }} confirmar={{ titulo: `Tirar ${primeiroNome(p.nome)} da equipe?`, texto: `Sai de ${nome} e das próximas escalas deste ministério.`, confirmar: "Tirar da equipe", perigo: true }}>
                  Tirar
                </BotaoAcao>
              </span>
            </li>
          ))}
        </ul>
      )}
      <Botao
        icone={UserPlus}
        largo
        onClick={() => {
          setBusca("");
          por.limparErros();
          setAberto(true);
        }}
      >
        Colocar alguém na equipe
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} travado={por.enviando} titulo={`Quem entra em ${nome}?`} texto="Toque no nome. A pessoa recebe um aviso e passa a ser voluntária no app.">
        <CampoTexto rotulo="Procurar" nome="busca" type="search" autoComplete="off" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome ou e-mail" />
        <ErroGeral erro={por.erro} />
        <ul className="mt-3" aria-live="polite">
          {achados.slice(0, 30).map((p) => (
            <li key={p.id} className="border-b border-linha">
              <button type="button" disabled={por.enviando} onClick={() => por.executar({ ministerioId, usuarioId: p.id })} className="flex min-h-14 w-full items-center gap-3 rounded-campo px-2 py-2 text-left hover:bg-bege disabled:opacity-60">
                <Avatar nome={p.nome} tamanho="pequeno" />
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug">{p.nome}</span>
                  <span className="block truncate text-[0.9375rem] text-suave">{p.email}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {achados.length === 0 && <p className="py-5 text-center text-suave">{livres.length === 0 ? "Todo mundo que tem conta já está nesta equipe." : "Ninguém com esse nome. A pessoa precisa ter conta no app."}</p>}
        {achados.length > 30 && <p className="pt-3 text-center text-[0.9375rem] text-suave">Escreva o nome para encontrar mais gente.</p>}
      </Modal>
    </>
  );
}
