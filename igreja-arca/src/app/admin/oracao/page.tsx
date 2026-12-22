import { EyeOff, Flame, HandHeart, Lock, MessageCircleHeart } from "lucide-react";
import Link from "next/link";
import { AcoesComentario, AcoesPedido } from "@/components/admin/AcoesOracao";
import { comFiltros, escolha, numerosDoPainel, type Busca } from "@/components/admin/dados";
import { Area, BotaoWhatsapp, CabecalhoAdmin } from "@/components/admin/Pecas";
import { plural } from "@/components/admin/whatsapp";
import { Filtros } from "@/components/ui/Abas";
import { cx } from "@/components/ui/cx";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { primeiroNome, STATUS_MODERACAO, type StatusModeracao } from "@/lib/dominio";
import { haQuantoTempo } from "@/lib/tempo";
import { listarComentariosAdmin, listarPedidosAdmin, type PedidoAdmin } from "@/server/oracao";
import type { Ator } from "@/server/auth";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Oração no painel" };

const VISTAS = ["abertos", "urgentes", "reservados", "respondidos", "retirados"] as const;
type Vista = (typeof VISTAS)[number];
const FILTRO: Record<Vista, (p: PedidoAdmin) => boolean> = {
  abertos: (p) => p.status === "ativo",
  urgentes: (p) => p.status === "ativo" && p.urgente,
  reservados: (p) => p.status === "ativo" && p.privado,
  respondidos: (p) => p.status === "respondido",
  retirados: (p) => p.status === "arquivado",
};
const VAZIO: Record<Vista, string> = {
  abertos: "Nenhum pedido aberto agora",
  urgentes: "Nenhum pedido urgente",
  reservados: "Nenhum pedido reservado",
  respondidos: "Ainda sem respostas marcadas",
  retirados: "Nada foi tirado do mural",
};

export default async function Oracao({ searchParams }: { searchParams: Busca }) {
  const eu = await exigirPapelNaPagina("admin", "/admin/oracao");
  const b = await searchParams;
  const aba = b.aba === "comentarios" ? "comentarios" : "pedidos";
  const n = await numerosDoPainel();
  return (
    <Area>
      <CabecalhoAdmin titulo="Oração" texto="Aqui a liderança cuida de quem pediu ajuda. O que é reservado fica só entre vocês." />
      <nav aria-label="Partes desta tela" className="flex gap-7 border-b-[1.5px] border-linha">
        {[
          { id: "pedidos", rotulo: "Pedidos", href: "/admin/oracao", n: 0 },
          { id: "comentarios", rotulo: "Palavras de apoio", href: "/admin/oracao?aba=comentarios", n: n.comentariosPendentes },
        ].map((x) => (
          <Link key={x.id} href={x.href} aria-current={aba === x.id ? "page" : undefined} className={cx("-mb-[1.5px] flex min-h-12 items-center gap-2 border-b-[3px] font-semibold", aba === x.id ? "border-marrom text-marrom" : "border-transparent text-suave hover:text-marrom")}>
            {x.rotulo}
            {x.n > 0 && <span className="rounded-full bg-areia px-2 py-0.5 text-[0.8125rem] leading-tight text-profundo">{x.n}</span>}
          </Link>
        ))}
      </nav>
      <div className="mt-5">{aba === "pedidos" ? <Pedidos eu={eu} vista={escolha(b.ver, VISTAS) ?? "abertos"} /> : <Comentarios eu={eu} status={escolha(b.status, STATUS_MODERACAO) ?? "pendente"} />}</div>
    </Area>
  );
}

async function Pedidos({ eu, vista }: { eu: Ator; vista: Vista }) {
  const agora = new Date();
  const todos = await listarPedidosAdmin(eu);
  const lista = todos.filter(FILTRO[vista]);
  return (
    <>
      <Filtros
        rotulo="Quais pedidos mostrar"
        valor={vista}
        opcoes={VISTAS.map((x) => ({ valor: x, rotulo: { abertos: "Abertos", urgentes: "Urgentes", reservados: "Reservados", respondidos: "Deus respondeu", retirados: "Fora do mural" }[x], contagem: todos.filter(FILTRO[x]).length, href: comFiltros("/admin/oracao", { ver: x === "abertos" ? null : x }) }))}
      />
      {lista.length === 0 ? (
        <EstadoVazio icone={HandHeart} titulo={VAZIO[vista]} texto="Os pedidos da família aparecem aqui assim que chegam." />
      ) : (
        <ul className="mt-5">
          {lista.map((p) => (
            <li key={p.id} className="border-t border-linha py-6">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <strong>{p.autorNome || "Pessoa fictícia"}</strong>
                <span className="text-[0.9375rem] text-suave">{haQuantoTempo(p.criadoEm, agora)}</span>
                {p.urgente && (
                  <Selo tom="alerta" icone={Flame}>
                    Urgente
                  </Selo>
                )}
                {p.privado && (
                  <Selo tom="feito" icone={Lock}>
                    Reservado
                  </Selo>
                )}
                {p.exemplo && <SeloExemplo />}
              </p>
              {p.anonimo && (
                <p className="mt-1.5 flex items-center gap-2 text-[0.9375rem] text-suave">
                  <EyeOff aria-hidden className="size-4 shrink-0" /> Pediu para não ser identificado. Guarde este nome com você.
                </p>
              )}
              <p className="mt-3 max-w-[68ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{p.texto}</p>
              {p.status === "respondido" && (
                <p className="mt-3 max-w-[68ch] rounded-campo bg-bege px-4 py-3">
                  <strong className="text-marrom">Deus respondeu.</strong> {p.respostaTexto}
                </p>
              )}
              <p className="mt-2.5 text-[0.9375rem] text-suave">
                {p.oracoes === 0 ? "Ninguém marcou que orou ainda" : plural(p.oracoes, "pessoa orou", "pessoas oraram")}
                {p.comentarios > 0 && `, ${plural(p.comentarios, "palavra de apoio", "palavras de apoio")}`}
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {p.autorTelefone && <BotaoWhatsapp telefone={p.autorTelefone} nome={p.autorNome} mensagem={`Oi, ${primeiroNome(p.autorNome)}! Aqui é da liderança da Igreja Arca. Li o seu pedido de oração e estou orando por você. Como você está?`} />}
                <AcoesPedido id={p.id} status={p.status} privado={p.privado} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

async function Comentarios({ eu, status }: { eu: Ator; status: StatusModeracao }) {
  const agora = new Date();
  const lista = await listarComentariosAdmin(eu, status);
  const link = (s: StatusModeracao) => comFiltros("/admin/oracao", { aba: "comentarios", status: s === "pendente" ? null : s });
  return (
    <>
      <Filtros
        rotulo="Situação das palavras de apoio"
        valor={status}
        opcoes={[
          { valor: "pendente", rotulo: "Esperando você", href: link("pendente") },
          { valor: "aprovado", rotulo: "Publicadas", href: link("aprovado") },
          { valor: "recusado", rotulo: "Não publicadas", href: link("recusado") },
        ]}
      />
      {lista.length === 0 ? (
        <EstadoVazio icone={MessageCircleHeart} titulo={status === "pendente" ? "Nada para conferir" : "Nenhuma mensagem aqui"} texto={status === "pendente" ? "Quando alguém deixar uma palavra de apoio em um pedido, ela passa por você primeiro." : undefined} />
      ) : (
        <ul className="mt-5">
          {lista.map((c) => (
            <li key={c.id} className="grid gap-x-10 gap-y-3 border-t border-linha py-6 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <strong>{c.autorNome}</strong>
                  <span className="text-[0.9375rem] text-suave">{haQuantoTempo(c.criadoEm, agora)}</span>
                  {c.exemplo && <SeloExemplo />}
                </p>
                <p className="mt-2 text-[1.0625rem] font-medium leading-relaxed">{c.texto}</p>
              </div>
              <div className="text-[0.9375rem] text-suave lg:border-l lg:border-linha lg:pl-8">
                <p className="font-semibold">{c.pedidoPrivado ? "No pedido reservado" : "No pedido"}</p>
                <p className="mt-1 line-clamp-3">{c.pedidoTexto}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <AcoesComentario id={c.id} status={c.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
