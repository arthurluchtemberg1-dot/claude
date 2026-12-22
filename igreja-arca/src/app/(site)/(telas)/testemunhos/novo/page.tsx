import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { linkConta } from "@/components/conta/motivos";
import { FormularioTestemunho } from "@/components/testemunhos/FormularioTestemunho";
import { Recipiente } from "@/components/ui/Texto";
import { atorAtual } from "@/server/sessao";
import { rascunhoDoPedido } from "@/server/testemunhos";

export const metadata: Metadata = { title: "Contar meu testemunho", robots: { index: false } };

const PASSOS = [
  { titulo: "Como era antes", texto: "O que doía, o que faltava, o que você já tinha desistido de pedir." },
  { titulo: "O que aconteceu", texto: "O dia, a conversa, a oração. Os detalhes pequenos são os que mais tocam." },
  { titulo: "Como está hoje", texto: "Não precisa estar tudo resolvido. Conte até onde Deus já trouxe você." },
];

export default async function NovoTestemunho({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await searchParams;
  const pedidoId = typeof p.pedido === "string" ? p.pedido.slice(0, 80) : "";
  const eu = await atorAtual();
  if (!eu) redirect(linkConta("/entrar", pedidoId ? `/testemunhos/novo?pedido=${encodeURIComponent(pedidoId)}` : "/testemunhos/novo", "testemunho"));
  const r = pedidoId ? await rascunhoDoPedido(eu, pedidoId) : null;
  const inicio = r ? { categoria: r.categoria, historia: r.historia, anonimo: !!r.anonimo, pedidoId } : null;

  return (
    <Recipiente className="pb-20 pt-8 sm:pb-28 sm:pt-12">
      <Link href="/testemunhos" className="inline-flex min-h-11 items-center gap-2 font-semibold text-marrom">
        <ArrowLeft aria-hidden className="size-5" strokeWidth={1.9} />
        Testemunhos
      </Link>
      <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <header className="lg:sticky lg:top-[calc(var(--altura-topo)+2.5rem)] lg:self-start">
          <h1 className="text-titulo text-marrom">{inicio ? "Deus respondeu. Agora conte como foi" : "Conte o que Deus fez. A gente quer ouvir"}</h1>
          <p className="mt-5 text-guia text-suave">
            {inicio ? "Já trouxemos o seu pedido de oração para a folha. Mude o que quiser, complete o que falta." : "Não precisa escrever bonito. Precisa ser verdade."}
          </p>
          <ol className="mt-9 hidden space-y-6 border-l-[1.5px] border-areia pl-6 sm:block">
            {PASSOS.map((x) => (
              <li key={x.titulo} className="relative">
                <span aria-hidden className="absolute -left-[1.95rem] top-1.5 size-3 rounded-full bg-marrom ring-4 ring-creme" />
                <p className="text-cartao text-marrom">{x.titulo}</p>
                <p className="mt-1 text-suave">{x.texto}</p>
              </li>
            ))}
          </ol>
        </header>
        <div>
          {pedidoId && !inicio && <p className="mb-5 rounded-campo bg-bege px-5 py-4">Não encontramos esse pedido entre os seus pedidos respondidos. Você pode contar a história mesmo assim.</p>}
          <FormularioTestemunho inicio={inicio} />
        </div>
      </div>
    </Recipiente>
  );
}
