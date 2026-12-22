import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MARCA_OFFLINE } from "@/components/pwa/rotas";
import { AreaCandidatura } from "@/components/servir/AreaCandidatura";
import { IconeMinisterio } from "@/components/servir/IconeMinisterio";
import { CabecalhoPagina, LinkBotao, Recipiente, Secao } from "@/components/ui";
import { fotos, type NomeFoto } from "@/lib/fotos";
import { formatarHora, nomeDiaSemana } from "@/lib/tempo";
import { listarCultos } from "@/server/cultos";
import { listarMinisterios, minhasCandidaturas, minhasEquipes, obterMinisterio } from "@/server/servir";
import { atorAtual } from "@/server/sessao";

type Parametros = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Parametros): Promise<Metadata> {
  const m = await obterMinisterio((await params).id);
  return m?.ativo ? { title: `Servir: ${m.nome}`, description: m.resumo, other: MARCA_OFFLINE } : { title: "Servir" };
}

export default async function Pagina({ params }: Parametros) {
  const { id } = await params;
  const m = await obterMinisterio(id);
  if (!m || !m.ativo) notFound();
  const eu = await atorAtual();
  const [todos, cultos, candidaturas, equipes] = await Promise.all([listarMinisterios(), listarCultos(), eu ? minhasCandidaturas(eu) : [], eu ? minhasEquipes(eu) : []]);
  const abertos = todos.filter((x) => x.vagasAbertas).map((x) => ({ id: x.id, nome: x.nome }));
  const foto: NomeFoto = m.fotoChave in fotos ? (m.fotoChave as NomeFoto) : "igreja";
  const fichas = [
    ["Quando serve", m.quandoServe],
    ["Combina com", m.perfil],
    ["Quem lidera", m.liderNome],
    ["Vagas", m.vagasAbertas ? m.vagasTexto || "Aberto para novos voluntários" : "Equipe completa no momento"],
  ].filter(([, texto]) => texto);

  return (
    <>
      <CabecalhoPagina
        forma="imersivo"
        altura="media"
        foto={foto}
        titulo={m.nome}
        texto={m.resumo}
        acoes={
          <>
            {m.vagasAbertas && (
              <LinkBotao href="#candidatura" variante="claro" tamanho="grande">
                Quero servir aqui
              </LinkBotao>
            )}
            <LinkBotao href="/servir#ministerios" variante="contorno" tamanho="grande" icone={ArrowLeft}>
              Todos os ministérios
            </LinkBotao>
          </>
        }
      />

      <Recipiente className="grid gap-12 pb-16 pt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-24 lg:pb-24">
        <div>
          <IconeMinisterio nome={m.icone} className="size-11 text-dourado" />
          <h2 className="mt-5 text-titulo text-marrom">O que a gente faz</h2>
          <p className="mt-5 whitespace-pre-line text-[clamp(1.25rem,1.1rem+0.8vw,1.625rem)] font-medium leading-normal tracking-[-0.015em]">{m.oQueFaz || m.resumo}</p>
        </div>
        <dl className="divide-y-[1.5px] divide-areia border-y-[1.5px] border-areia lg:self-start">
          {fichas.map(([nome, texto]) => (
            <div key={nome} className="py-5">
              <dt className="font-bold text-marrom">{nome}</dt>
              <dd className="mt-1 text-suave">{texto}</dd>
            </div>
          ))}
        </dl>
      </Recipiente>

      <Secao id="candidatura" tom="bege" arco>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="candidatura-titulo" className="text-titulo text-marrom">
              Conte pra gente
            </h2>
            <p className="mt-4 max-w-[40ch] text-guia">Ninguém precisa chegar pronto. Precisa ter vontade de servir e disposição para caminhar junto.</p>
          </div>
          <div className="rounded-cartao bg-creme p-5 sm:p-9">
            <AreaCandidatura
              ministerio={{ id: m.id, nome: m.nome, vagasAbertas: m.vagasAbertas }}
              opcoes={abertos}
              cultos={cultos.map((c) => ({ id: c.id, rotulo: `${c.nome}, ${nomeDiaSemana(c.diaSemana).toLowerCase()} às ${formatarHora(c.hora)}` }))}
              telefone={eu?.telefone ?? ""}
              candidatura={candidaturas.find((c) => c.ministerioId === m.id) ?? null}
              naEquipe={equipes.some((e) => e.ministerioId === m.id)}
            />
          </div>
        </div>
      </Secao>

      <Secao titulo="Outros jeitos de servir">
        <ul className="grid border-t-[1.5px] border-areia sm:grid-cols-2 sm:gap-x-14">
          {todos
            .filter((x) => x.id !== m.id)
            .map((x) => (
              <li key={x.id} className="border-b-[1.5px] border-areia">
                <Link href={`/servir/${x.id}`} className="group flex min-h-16 items-center gap-4 py-3 text-marrom">
                  <IconeMinisterio nome={x.icone} className="size-6 shrink-0" />
                  <span className="text-cartao decoration-dourado decoration-2 underline-offset-[6px] group-hover:underline">{x.nome}</span>
                </Link>
              </li>
            ))}
        </ul>
      </Secao>
    </>
  );
}
