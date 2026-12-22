import { KeyRound, Search, SearchX } from "lucide-react";
import Link from "next/link";
import { comFiltros, escolha, numerosDoPainel, type Busca } from "@/components/admin/dados";
import { LinkSenha } from "@/components/admin/LinkSenha";
import { Area, CabecalhoAdmin, LinkCsv } from "@/components/admin/Pecas";
import { PessoaDetalhe } from "@/components/admin/PessoaDetalhe";
import { desde, plural } from "@/components/admin/whatsapp";
import { Filtros } from "@/components/ui/Abas";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Selo } from "@/components/ui/Selo";
import { PAPEIS, primeiroNome, ROTULO_PAPEL } from "@/lib/dominio";
import { acaoGerarLinkRedefinicao } from "@/server/acoes/admin";
import { listarUsuarios } from "@/server/admin";
import { listarPedidosRedefinicao, type Ator } from "@/server/auth";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Pessoas da casa" };

export default async function Pessoas({ searchParams }: { searchParams: Busca }) {
  const b = await searchParams;
  const senhas = b.aba === "senhas";
  const eu = await exigirPapelNaPagina("admin", senhas ? "/admin/usuarios?aba=senhas" : "/admin/usuarios");
  const n = await numerosDoPainel();
  return (
    <Area>
      <CabecalhoAdmin titulo="Pessoas da casa" texto="Quem já tem conta no app, o papel de cada um e quem precisa de ajuda para entrar." acao={!senhas && <LinkCsv href="/api/admin/exportar/membros">Baixar lista completa</LinkCsv>} />
      <nav aria-label="Partes desta tela" className="flex gap-7 border-b-[1.5px] border-linha">
        {[
          { rotulo: "Todas as pessoas", href: "/admin/usuarios", ativa: !senhas, n: 0 },
          { rotulo: "Ajuda com senha", href: "/admin/usuarios?aba=senhas", ativa: senhas, n: n.pedidosDeSenha },
        ].map((x) => (
          <Link key={x.href} href={x.href} aria-current={x.ativa ? "page" : undefined} className={cx("-mb-[1.5px] flex min-h-12 items-center gap-2 border-b-[3px] font-semibold", x.ativa ? "border-marrom text-marrom" : "border-transparent text-suave hover:text-marrom")}>
            {x.rotulo}
            {x.n > 0 && <span className="rounded-full bg-areia px-2 py-0.5 text-[0.8125rem] leading-tight text-profundo">{x.n}</span>}
          </Link>
        ))}
      </nav>
      {senhas ? <Senhas eu={eu} /> : <Lista eu={eu} b={await searchParams} />}
    </Area>
  );
}

async function Lista({ eu, b }: { eu: Ator; b: Awaited<Busca> }) {
  const busca = typeof b.busca === "string" ? b.busca.slice(0, 80) : "";
  const papel = escolha(b.papel, PAPEIS);
  const pagina = Number(b.pagina) || 1;
  const { itens, total, temMais, pagina: atual } = await listarUsuarios(eu, { busca, papel, pagina, porPagina: 40 });
  const link = (m: { papel?: string | null; pagina?: number }) => comFiltros("/admin/usuarios", { busca, papel: m.papel === undefined ? papel : m.papel, pagina: m.pagina && m.pagina > 1 ? String(m.pagina) : null });
  return (
    <>
      <form role="search" action="/admin/usuarios" className="mt-6 flex max-w-xl gap-2.5">
        <label htmlFor="busca-pessoas" className="sr-only">
          Procurar por nome, e-mail ou telefone
        </label>
        {papel && <input type="hidden" name="papel" value={papel} />}
        <input id="busca-pessoas" name="busca" type="search" key={busca} defaultValue={busca} placeholder="Nome, e-mail ou telefone" className="min-h-13 min-w-0 flex-1 rounded-full border-[1.5px] border-campo bg-branco px-5 placeholder:text-[#7a6350] hover:border-marrom" />
        <Botao type="submit" icone={Search} className="max-sm:px-4!">
          <span className="max-sm:sr-only">Procurar</span>
        </Botao>
      </form>
      <Filtros className="mt-3" rotulo="Papel" valor={papel ?? ""} opcoes={[{ valor: "", rotulo: "Todos os papéis", href: link({ papel: null }) }, ...PAPEIS.map((p) => ({ valor: p, rotulo: ROTULO_PAPEL[p], href: link({ papel: p }) }))]} />
      <p role="status" className="mt-4 text-[0.9375rem] text-suave">
        {plural(total, "pessoa", "pessoas")}
        {busca && ` com "${busca}"`}. Toque em um nome para ver os detalhes.
      </p>
      {itens.length === 0 ? (
        <EstadoVazio icone={SearchX} titulo="Não encontramos ninguém" texto="Tente só o primeiro nome ou parte do telefone." acao={<LinkBotao href="/admin/usuarios">Ver todas as pessoas</LinkBotao>} />
      ) : (
        <ul className="mt-2">
          {itens.map((u) => (
            <li key={u.id} className="border-t border-linha last:border-b">
              <PessoaDetalhe u={u} />
            </li>
          ))}
        </ul>
      )}
      {(atual > 1 || temMais) && (
        <nav aria-label="Páginas" className="mt-7 flex items-center justify-center gap-4">
          {atual > 1 && (
            <LinkBotao href={link({ pagina: atual - 1 })} variante="contorno" tamanho="pequeno">
              Anterior
            </LinkBotao>
          )}
          <span className="text-suave">Página {atual}</span>
          {temMais && (
            <LinkBotao href={link({ pagina: atual + 1 })} variante="contorno" tamanho="pequeno">
              Próxima
            </LinkBotao>
          )}
        </nav>
      )}
    </>
  );
}

const SITUACAO = {
  pendente: { tom: "espera", texto: "Esperando o link" },
  link_gerado: { tom: "andamento", texto: "Link criado" },
  usado: { tom: "feito", texto: "Senha trocada" },
  expirado: { tom: "neutro", texto: "Venceu" },
} as const;

async function Senhas({ eu }: { eu: Ator }) {
  const agora = new Date();
  const lista = await listarPedidosRedefinicao(eu);
  if (!lista.length) return <EstadoVazio icone={KeyRound} titulo="Todo mundo está conseguindo entrar" texto="Quando alguém esquecer a senha, o pedido aparece aqui para você enviar o link pelo WhatsApp." />;
  return (
    <>
      <p className="mt-6 max-w-[62ch] text-suave">Crie o link e envie para a pessoa. Ele vale por 1 hora e só funciona uma vez. Se vencer, é só criar outro. Ninguém da liderança vê a senha nova.</p>
      <ul className="mt-5">
        {lista.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-linha py-5">
            <div className="min-w-56 flex-1">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <strong>{p.nome}</strong>
                <Selo tom={SITUACAO[p.status].tom}>{SITUACAO[p.status].texto}</Selo>
              </p>
              <p className="mt-1 text-[0.9375rem] text-suave [overflow-wrap:anywhere]">
                Pediu {desde(p.criadoEm, agora)}. {p.email}
                {p.telefone && `, ${p.telefone}`}
              </p>
              {p.canal === "email" && <p className="text-[0.9375rem] text-suave">O link foi enviado por e-mail para {primeiroNome(p.nome)}.</p>}
            </div>
            {p.status !== "usado" && (
              <LinkSenha acao={acaoGerarLinkRedefinicao} entrada={{ pedidoId: p.id }} nome={p.nome} variante={p.status === "pendente" ? "primario" : "contorno"}>
                {p.status === "pendente" ? "Criar o link" : "Criar outro link"}
              </LinkSenha>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
