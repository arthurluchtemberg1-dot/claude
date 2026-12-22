import { Droplets, HeartHandshake, MessageCircle, Sprout, UsersRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { AnotacaoSolicitacao, EtapasSolicitacao } from "@/components/admin/CuidarSolicitacao";
import { comFiltros, escolha, type Busca } from "@/components/admin/dados";
import { Area, BotaoWhatsapp, CabecalhoAdmin, LinkCsv, Telefone } from "@/components/admin/Pecas";
import { Filtros } from "@/components/ui/Abas";
import { LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { primeiroNome, ROTULO_TIPO_SOLICITACAO, STATUS_SOLICITACAO, TIPOS_SOLICITACAO, type TipoSolicitacao } from "@/lib/dominio";
import { haQuantoTempo } from "@/lib/tempo";
import { listarSolicitacoes } from "@/server/pastoral";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Batismo e conversas" };

const PORTA: Record<TipoSolicitacao, { rotulo: string; icone: LucideIcon; mensagem: string }> = {
  batismo: { rotulo: "Batismo", icone: Droplets, mensagem: "Que alegria saber que você quer se batizar! Vamos conversar sobre esse passo?" },
  membresia: { rotulo: "Fazer parte", icone: UsersRound, mensagem: "Que bom que você quer fazer parte da família Arca! Vamos conversar?" },
  decisao: { rotulo: "Novo começo", icone: Sprout, mensagem: "Li o que você escreveu e estamos muito felizes com esse novo começo. Podemos conversar?" },
  conversa: { rotulo: "Conversar com o pastor", icone: MessageCircle, mensagem: "Recebemos o seu pedido de conversa. Qual é o melhor horário para você?" },
};

export default async function Solicitacoes({ searchParams }: { searchParams: Busca }) {
  const eu = await exigirPapelNaPagina("admin", "/admin/solicitacoes");
  const b = await searchParams;
  const tipo = escolha(b.tipo, TIPOS_SOLICITACAO);
  const status = escolha(b.status, STATUS_SOLICITACAO);
  const agora = new Date();
  const todas = await listarSolicitacoes(eu);
  const doTipo = todas.filter((s) => !tipo || s.tipo === tipo);
  const lista = doTipo.filter((s) => !status || s.status === status);
  const link = (m: { tipo?: string | null; status?: string | null }) => comFiltros("/admin/solicitacoes", { tipo, status, ...m });

  return (
    <Area>
      <CabecalhoAdmin titulo="Passos de fé" texto="Quem quer se batizar, fazer parte da igreja, recomeçar com Jesus ou conversar com um pastor." acao={doTipo.length > 0 && <LinkCsv href={comFiltros("/api/admin/exportar/solicitacoes", { tipo })}>{tipo ? `Baixar lista: ${PORTA[tipo].rotulo}` : "Baixar lista"}</LinkCsv>} />
      <nav aria-label="Tipo de pedido">
        <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {TIPOS_SOLICITACAO.map((t) => {
            const P = PORTA[t];
            const sim = tipo === t;
            const abertos = todas.filter((s) => s.tipo === t && s.status !== "concluido").length;
            return (
              <li key={t}>
                <Link href={link({ tipo: sim ? null : t })} scroll={false} aria-current={sim ? "true" : undefined} className={cx("arco-baixo flex h-full flex-col items-center px-3 pb-5 pt-8 text-center transition-colors [--flecha:2rem]", sim ? "tom-escuro bg-marrom" : "bg-bege/75 hover:bg-areia")}>
                  <P.icone aria-hidden className="size-6" strokeWidth={1.7} />
                  <span className="mt-2 font-semibold leading-tight">{P.rotulo}</span>
                  <span className={cx("mt-1 text-[0.9375rem]", sim ? "text-areia" : "text-marrom")}>{abertos === 0 ? "Ninguém esperando" : abertos === 1 ? "1 em aberto" : `${abertos} em aberto`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Filtros
        className="mt-5"
        rotulo="Andamento"
        valor={status ?? ""}
        opcoes={[
          { valor: "", rotulo: "Todos", contagem: doTipo.length, href: link({ status: null }) },
          { valor: "novo", rotulo: "Novos", contagem: doTipo.filter((s) => s.status === "novo").length, href: link({ status: "novo" }) },
          { valor: "em_conversa", rotulo: "Em conversa", contagem: doTipo.filter((s) => s.status === "em_conversa").length, href: link({ status: "em_conversa" }) },
          { valor: "concluido", rotulo: "Concluídos", contagem: doTipo.filter((s) => s.status === "concluido").length, href: link({ status: "concluido" }) },
        ]}
      />
      {lista.length === 0 ? (
        <EstadoVazio icone={HeartHandshake} titulo="Ninguém esperando por aqui" texto="Quando alguém der um passo pelo app, o pedido chega nesta tela e a liderança recebe um aviso." acao={todas.length > 0 && <LinkBotao href="/admin/solicitacoes">Ver todos os pedidos</LinkBotao>} />
      ) : (
        <ul className="mt-5">
          {lista.map((s) => (
            <li key={s.id} className="grid gap-x-12 gap-y-5 border-t border-linha py-7 xl:grid-cols-[1fr_24rem]">
              <div className="min-w-0">
                <h2 className="text-cartao text-marrom">{s.nome}</h2>
                <p className="mt-0.5 text-[0.9375rem] text-suave">
                  {ROTULO_TIPO_SOLICITACAO[s.tipo]}, {haQuantoTempo(s.criadoEm, agora)}
                </p>
                {s.mensagem && <p className="mt-3 max-w-[64ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{s.mensagem}</p>}
                {(s.melhorHorario || Object.keys(s.dados).length > 0) && (
                  <dl className="mt-3 space-y-1 text-[0.9375rem]">
                    {s.melhorHorario && (
                      <div className="flex flex-wrap gap-x-2">
                        <dt className="text-suave">Melhor horário:</dt>
                        <dd className="font-medium">{s.melhorHorario}</dd>
                      </div>
                    )}
                    {Object.entries(s.dados).map(([k, v]) => (
                      <div key={k} className="flex flex-wrap gap-x-2">
                        <dt className="text-suave">{/[?:]$/.test(k) ? k : `${k}:`}</dt>
                        <dd className="font-medium">{typeof v === "boolean" ? (v ? "Sim" : "Não") : v || "Não respondeu"}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <BotaoWhatsapp telefone={s.telefone} nome={s.nome} variante={s.status === "novo" ? "primario" : "suave"} mensagem={`Oi, ${primeiroNome(s.nome)}! Aqui é da liderança da Igreja Arca. ${PORTA[s.tipo].mensagem}`} />
                  {s.telefone && <Telefone numero={s.telefone} />}
                </div>
              </div>
              <div className="space-y-3">
                <EtapasSolicitacao id={s.id} tipo={s.tipo} status={s.status} nome={s.nome} />
                <AnotacaoSolicitacao id={s.id} anotacao={s.anotacao} nome={s.nome} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Area>
  );
}
