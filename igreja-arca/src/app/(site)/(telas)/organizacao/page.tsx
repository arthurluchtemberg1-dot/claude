import Link from "next/link";
import { Calendario } from "@/components/organizacao/Calendario";
import { Escalas } from "@/components/organizacao/Escalas";
import { Tarefas } from "@/components/organizacao/Tarefas";
import { LogoSimbolo } from "@/components/marca/Logo";
import { IconeMinisterio } from "@/components/servir/IconeMinisterio";
import { CabecalhoPagina, IconeInstagram, LinkBotao, Secao } from "@/components/ui";
import { temPapel } from "@/lib/dominio";
import { obterConfig } from "@/server/config";
import { calendarioDoMes, listarTarefas, possiveisResponsaveis, prazoSugerido } from "@/server/organizacao";
import { listarEquipe, listarEscalas, listarMinisterios } from "@/server/servir";
import { atorAtual } from "@/server/sessao";

export const metadata = { title: "Organização", description: "Calendário do mês, escalas dos cultos e ministérios da Igreja Arca." };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ mes?: string | string[] }> }) {
  const { mes: pedido } = await searchParams;
  const [ano, mes] = (typeof pedido === "string" && /^\d{4}-\d{2}$/.test(pedido) ? pedido : "0-0").split("-").map(Number);
  const eu = await atorAtual();
  const lidera = temPapel(eu?.papel, "lider");
  const admin = eu?.papel === "admin";
  const [calendario, escalas, ministerios, cfg, tarefas, pessoas] = await Promise.all([
    calendarioDoMes(ano ?? 0, mes ?? 0),
    listarEscalas(eu, 2),
    listarMinisterios(),
    obterConfig(),
    lidera ? listarTarefas(eu) : null,
    lidera ? possiveisResponsaveis(eu) : [],
  ]);
  const equipes = lidera ? Object.fromEntries(await Promise.all(ministerios.filter((m) => m.naEscala).map(async (m) => [m.id, await listarEquipe(eu, m.id)] as const))) : null;
  const atalhos = [["#calendario", "Calendário"], ["#escalas", "Escalas"], ...(lidera ? [["#tarefas", "Tarefas da semana"]] : []), ["#ministerios", "Ministérios"]] as [string, string][];

  return (
    <>
      <CabecalhoPagina forma="simples" titulo="Como a casa se organiza" texto={lidera ? "O mês inteiro, quem serve em cada culto e o que falta preparar. Obrigado por cuidar da casa." : "O que acontece no mês, quem serve em cada culto e como cada ministério cuida da família."}>
        <nav aria-label="Nesta página" className="-mx-2 -mt-2 flex flex-wrap gap-x-2 gap-y-1">
          {atalhos.map(([href, rotulo]) => (
            <a key={href} href={href} className="flex min-h-11 items-center rounded-full px-3 font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-[6px] hover:bg-bege">
              {rotulo}
            </a>
          ))}
        </nav>
      </CabecalhoPagina>

      <Secao id="calendario" className="pt-10! sm:pt-12!">
        <h2 className="sr-only">Calendário do mês</h2>
        <Calendario key={`${calendario.ano}-${calendario.mes}`} mes={calendario} />
      </Secao>

      <Secao
        id="escalas"
        tom="bege"
        arco
        titulo="Quem serve em cada culto"
        texto={<span className="text-preto">{lidera ? "Escolha o culto e monte a equipe. Cada pessoa escalada recebe um aviso para confirmar." : "Por trás de cada culto tem gente que chegou antes e preparou tudo com carinho."}</span>}
      >
        <Escalas
          escalas={escalas.map((e) => ({
            chave: `${e.culto.id}-${e.ocorrencia.data}`,
            cultoId: e.culto.id,
            cultoNome: e.culto.nome,
            diaSemana: e.culto.diaSemana,
            hora: e.culto.hora,
            data: e.ocorrencia.data,
            equipes: e.equipes.map((q) => ({ ministerioId: q.ministerio.id, nome: q.ministerio.nome, icone: q.ministerio.icone, total: q.total, pessoas: q.pessoas })),
          }))}
          veNomes={temPapel(eu?.papel, "membro")}
          logado={!!eu}
          equipes={equipes}
          admin={admin}
        />
      </Secao>

      {tarefas && (
        <Secao id="tarefas">
          <div className="grid gap-8 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
            <div>
              <h2 className="text-titulo text-marrom">Tarefas da semana</h2>
              <p className="mt-4 max-w-[36ch] text-suave">Só a liderança vê esta lista. Quem recebe uma tarefa é avisado e pode concluir pelo perfil.</p>
            </div>
            <div className="min-w-0">
              <Tarefas {...tarefas} pessoas={pessoas} ministerios={ministerios.map((m) => ({ id: m.id, nome: m.nome }))} prazoSugerido={prazoSugerido()} />
            </div>
          </div>
        </Secao>
      )}

      <Secao id="ministerios" titulo="Ministérios e liderança" className={tarefas ? "pt-0!" : undefined} acao={admin ? <LinkBotao href="/admin/ministerios" variante="contorno">Editar no painel</LinkBotao> : undefined}>
        <div className="grid gap-12 lg:grid-cols-[19rem_1fr] lg:gap-20">
          <div className="arco-baixo tom-escuro flex flex-col items-center self-start bg-profundo px-6 pb-9 pt-14 text-center">
            <LogoSimbolo variante="clara" decorativa className="h-24 w-auto" />
            <h3 className="mt-7 text-secao">Pr. Paulo Roberto</h3>
            <p className="mt-1 text-suave">Pastor da Igreja Arca</p>
            {cfg.instagramPastor && (
              <a href={`https://www.instagram.com/${cfg.instagramPastor}/`} target="_blank" rel="noopener noreferrer" className="mt-3 flex min-h-11 items-center gap-2 break-all font-semibold hover:underline">
                <IconeInstagram className="size-5 shrink-0" />@{cfg.instagramPastor}
                <span className="sr-only"> (abre em outra janela)</span>
              </a>
            )}
          </div>
          <ul className="border-t-[1.5px] border-areia">
            {ministerios.map((m) => (
              <li key={m.id} className="border-b-[1.5px] border-areia">
                <Link href={`/servir/${m.id}`} className="group grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                  <span className="flex items-start gap-4 text-marrom">
                    <IconeMinisterio nome={m.icone} className="mt-0.5 size-6 shrink-0" />
                    <span>
                      <span className="block text-cartao decoration-dourado decoration-2 underline-offset-[6px] group-hover:underline">{m.nome}</span>
                      <span className="mt-1 block text-[0.9375rem] font-semibold">{m.liderNome}</span>
                    </span>
                  </span>
                  <span className="text-suave max-sm:pl-10">{m.oQueFaz || m.resumo}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Secao>
    </>
  );
}
