"use client";

import { ChevronRight, ShieldOff, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Botao } from "@/components/ui/Botao";
import { GrupoRadio } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { Modal } from "@/components/ui/Modal";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { nivel, PAPEIS, primeiroNome, ROTULO_PAPEL, type Papel } from "@/lib/dominio";
import { formatarDia } from "@/lib/tempo";
import { acaoAbrirRedefinicaoPara, acaoAlterarAtivo, acaoAlterarPapel, acaoExcluirUsuario } from "@/server/acoes/admin";
import type { UsuarioAdmin } from "@/server/admin";
import { ErroGeral } from "./Erro";
import { LinkSenha } from "./LinkSenha";
import { O_QUE_FAZ } from "./papeis";
import { BotaoWhatsapp, Ficha, Telefone } from "./Pecas";

export function PessoaDetalhe({ u }: { u: UsuarioAdmin }) {
  const [aberto, setAberto] = useState(false);
  const [papel, setPapel] = useState<Papel>(u.papel);
  const confirmar = useConfirmar();
  const mudar = useAcao(acaoAlterarPapel, { toastErro: false });
  const ativo = useAcao(acaoAlterarAtivo, { toastErro: false });
  const excluir = useAcao(acaoExcluirUsuario, { toastErro: false, aoSucesso: () => setAberto(false) });
  const ocupado = mudar.enviando || ativo.enviando || excluir.enviando;
  const primeiro = primeiroNome(u.nome);
  const erro = mudar.erro ?? ativo.erro ?? excluir.erro;

  function abrir() {
    setPapel(u.papel);
    mudar.limparErros();
    ativo.limparErros();
    excluir.limparErros();
    setAberto(true);
  }
  async function salvarPapel() {
    const texto =
      papel === "admin"
        ? `${primeiro} vai ver telefones, pedidos reservados e listas, e poderá mudar tudo neste painel. Só confirme se for alguém de confiança da liderança.`
        : nivel(papel) < nivel(u.papel)
          ? `${primeiro} deixa de ser ${ROTULO_PAPEL[u.papel].toLowerCase()} e perde o que só esse papel vê e faz.`
          : O_QUE_FAZ[papel];
    if (await confirmar({ titulo: `Mudar ${primeiro} para ${ROTULO_PAPEL[papel].toLowerCase()}?`, texto, confirmar: "Sim, mudar", perigo: nivel(papel) < nivel(u.papel) })) mudar.executar({ usuarioId: u.id, papel });
  }

  return (
    <>
      <button type="button" onClick={abrir} aria-haspopup="dialog" className="group -mx-3 grid w-[calc(100%+1.5rem)] grid-cols-[auto_1fr_auto] items-center gap-x-4 rounded-campo px-3 py-3.5 text-left transition-colors hover:bg-bege/50 md:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_9rem_auto] md:gap-x-6">
        <Avatar nome={u.nome} foto={u.avatarUrl} />
        <span className="min-w-0">
          <span className="block font-bold leading-snug">
            {u.nome}
            {u.euMesmo && <span className="font-medium text-suave"> (você)</span>}
          </span>
          <span className="block truncate text-[0.9375rem] text-suave">
            <span className="md:hidden">{ROTULO_PAPEL[u.papel]}, </span>
            {u.email}
          </span>
          {(u.exemplo || !u.ativo) && <span className="mt-1.5 flex flex-wrap items-center gap-2">{!u.ativo && <Selo tom="alerta">Acesso suspenso</Selo>}{u.exemplo && <SeloExemplo />}</span>}
        </span>
        <span className="text-[0.9375rem] tabular-nums max-md:hidden">{u.telefone || <span className="text-suave">Sem telefone</span>}</span>
        <span className="max-md:hidden">
          <Selo tom={u.papel === "admin" ? "feito" : u.papel === "lider" ? "andamento" : u.papel === "visitante" ? "espera" : "neutro"}>{ROTULO_PAPEL[u.papel]}</Selo>
        </span>
        <ChevronRight aria-hidden className="size-5 text-marrom transition-transform group-hover:translate-x-1" />
      </button>

      <Modal aberto={aberto} aoFechar={() => setAberto(false)} travado={ocupado} tamanho="grande" titulo={u.nome} texto={`${ROTULO_PAPEL[u.papel]}. Chegou no app em ${formatarDia(u.criadoEm)}.`}>
        <div className="mb-5 flex flex-wrap justify-center gap-2">
          {u.telefone && (
            <BotaoWhatsapp telefone={u.telefone} nome={u.nome} mensagem={`Oi, ${primeiro}! Aqui é da Igreja Arca. Tudo bem com você?`} variante="primario" />
          )}
          {!u.exemplo && !u.euMesmo && (
            <LinkSenha acao={acaoAbrirRedefinicaoPara} entrada={{ usuarioId: u.id }} nome={u.nome} variante="contorno">
              Criar link de senha nova
            </LinkSenha>
          )}
        </div>
        <Ficha
          itens={[
            ["Telefone", u.telefone && <Telefone numero={u.telefone} className="min-h-0!" />],
            ["E-mail", u.email],
            ["Nascimento", u.nascimento && u.nascimento.split("-").reverse().join("/")],
            ["Como conheceu a Arca", u.comoConheceu],
            ["No cadastro, disse que", `${u.jaMembro ? "já é membro" : "ainda não é membro"} e ${u.jaBatizado ? "já foi batizado(a)" : "ainda não foi batizado(a)"}`],
            ["Serve em", u.ministerios.join(", ") || <span className="font-normal text-suave">Nenhuma equipe ainda</span>],
            ["Tem interesse em", u.ministeriosInteresse.join(", ")],
          ]}
        />

        {u.euMesmo ? (
          <p className="mt-6 rounded-campo bg-bege px-4 py-3">Esta é a sua conta. Para mudar o seu papel, peça a outro administrador. Os seus dados ficam em Minha conta.</p>
        ) : (
          <>
            <div className="mt-8">
              <GrupoRadio legenda="Papel na casa" nome={`papel-${u.id}`} valor={papel} aoMudar={(v) => setPapel(v as Papel)} opcoes={PAPEIS.map((p) => ({ valor: p, rotulo: ROTULO_PAPEL[p] + (p === u.papel ? " (atual)" : ""), descricao: O_QUE_FAZ[p], desativada: u.exemplo && nivel(p) >= nivel("lider") }))} />
              <Botao className="mt-4" largo disabled={papel === u.papel || ocupado} carregando={mudar.enviando} onClick={salvarPapel}>
                {papel === u.papel ? "Escolha outro papel para mudar" : `Mudar para ${ROTULO_PAPEL[papel].toLowerCase()}`}
              </Botao>
            </div>
            <ErroGeral erro={erro} />
            <div className="mt-8 border-t border-linha pt-5">
              <p className="font-semibold">Acesso ao app</p>
              <p className="mt-1 text-[0.9375rem] text-suave">Suspender impede a pessoa de entrar, mas guarda tudo. Apagar é para quando ela pedir: some a conta e tudo o que é dela.</p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <Botao
                  variante="contorno"
                  tamanho="pequeno"
                  icone={u.ativo ? ShieldOff : Undo2}
                  carregando={ativo.enviando}
                  disabled={ocupado}
                  onClick={async () => {
                    if (!u.ativo || (await confirmar({ titulo: `Suspender o acesso de ${primeiro}?`, texto: "A pessoa sai do app em todos os aparelhos e não consegue entrar até você devolver o acesso.", confirmar: "Suspender", perigo: true }))) ativo.executar({ usuarioId: u.id, ativo: !u.ativo });
                  }}
                >
                  {u.ativo ? "Suspender acesso" : "Devolver acesso"}
                </Botao>
                <Botao
                  variante="perigo"
                  tamanho="pequeno"
                  icone={Trash2}
                  carregando={excluir.enviando}
                  disabled={ocupado}
                  onClick={async () => {
                    if (await confirmar({ titulo: `Apagar a conta de ${u.nome}?`, texto: "Presenças, pedidos de oração, testemunhos, escalas e fotos desta pessoa somem de vez. Não dá para desfazer.", confirmar: "Apagar tudo", perigo: true })) excluir.executar({ usuarioId: u.id });
                  }}
                >
                  Apagar conta
                </Botao>
              </div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
