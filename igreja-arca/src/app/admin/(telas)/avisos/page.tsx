import { CalendarDays, Megaphone, Pin, Plus, UsersRound } from "lucide-react";
import Link from "next/link";
import { AcoesAviso } from "@/components/admin/avisos/AcoesAviso";
import { comFiltros, escolha, type Busca } from "@/components/admin/dados";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { desde, plural } from "@/components/admin/whatsapp";
import { Filtros } from "@/components/ui/Abas";
import { LinkBotao } from "@/components/ui/Botao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Foto } from "@/components/ui/Foto";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { ROTULO_CATEGORIA_AVISO } from "@/lib/dominio";
import { fotos, type NomeFoto } from "@/lib/fotos";
import { formatarDataHora } from "@/lib/tempo";
import { listarAvisos, type Aviso } from "@/server/avisos";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Avisos e eventos no painel" };

const VISTAS = ["mural", "rascunhos", "passados"] as const;

export default async function Avisos({ searchParams }: { searchParams: Busca }) {
  const eu = await exigirPapelNaPagina("admin", "/admin/avisos");
  const vista = escolha((await searchParams).ver, VISTAS) ?? "mural";
  const agora = new Date();
  const todos = await listarAvisos(eu, { incluirRascunhos: true, limite: 200 }, agora);
  const grupos: Record<(typeof VISTAS)[number], Aviso[]> = {
    mural: todos.filter((a) => a.publicado && !a.encerrado),
    rascunhos: todos.filter((a) => !a.publicado),
    passados: todos.filter((a) => a.publicado && a.encerrado),
  };
  const lista = grupos[vista];
  const link = (ver: string) => comFiltros("/admin/avisos", { ver: ver === "mural" ? null : ver });

  return (
    <Area>
      <CabecalhoAdmin
        titulo="Avisos e eventos"
        texto="O que você publica aqui aparece no mural e chega como notificação para a família."
        acao={
          <LinkBotao href="/admin/avisos/novo" icone={Plus}>
            Escrever um aviso
          </LinkBotao>
        }
      />
      <Filtros
        rotulo="Quais avisos mostrar"
        valor={vista}
        opcoes={[
          { valor: "mural", rotulo: "No mural", contagem: grupos.mural.length, href: link("mural") },
          { valor: "rascunhos", rotulo: "Rascunhos", contagem: grupos.rascunhos.length, href: link("rascunhos") },
          { valor: "passados", rotulo: "Já aconteceram", contagem: grupos.passados.length, href: link("passados") },
        ]}
      />
      {lista.length === 0 ? (
        <EstadoVazio
          icone={Megaphone}
          titulo={vista === "mural" ? "O mural está vazio" : vista === "rascunhos" ? "Nenhum rascunho guardado" : "Nenhum encontro passou ainda"}
          texto={vista === "mural" ? "Conte para a família o que vem por aí: a próxima Santa Ceia, um encontro, uma ação social." : vista === "rascunhos" ? "Quando quiser escrever com calma, guarde como rascunho e publique depois." : "Os eventos vêm para cá sozinhos depois que terminam."}
          acao={vista !== "passados" && <LinkBotao href="/admin/avisos/novo">Escrever um aviso</LinkBotao>}
        />
      ) : (
        <ul className="mt-5">
          {lista.map((a) => (
            <li key={a.id} className="grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-4 border-t border-linha py-6 sm:grid-cols-[7rem_1fr] sm:gap-x-7">
              <div className="arco-caixa">
                <div className="arco relative aspect-[4/5] overflow-hidden bg-bege [--pe-do-arco:0.75rem]">
                  {a.fotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- foto enviada, servida por rota própria
                    <img src={a.fotoUrl} alt="" loading="lazy" className="size-full object-cover" />
                  ) : a.imagemChave ? (
                    <Foto foto={fotos[a.imagemChave as NomeFoto] ?? fotos.igreja} tamanhos="7rem" decorativa />
                  ) : (
                    <Megaphone aria-hidden className="absolute inset-0 m-auto size-7 text-marrom" strokeWidth={1.5} />
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Selo>{ROTULO_CATEGORIA_AVISO[a.categoria]}</Selo>
                  {a.fixado && (
                    <Selo tom="andamento" icone={Pin}>
                      No topo
                    </Selo>
                  )}
                  {a.exemplo && <SeloExemplo />}
                </div>
                <h2 className="mt-2 text-cartao text-marrom">
                  <Link href={`/admin/avisos/${a.id}`} className="hover:underline">
                    {a.titulo}
                  </Link>
                </h2>
                {a.eventoEm ? (
                  <p className="mt-1.5 flex items-start gap-2 text-[0.9375rem] font-medium leading-snug">
                    <CalendarDays aria-hidden className="size-[1.125rem] shrink-0 text-marrom" strokeWidth={1.9} />
                    {formatarDataHora(a.eventoEm)}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[0.9375rem] text-suave">Escrito {desde(a.criadoEm, agora)}</p>
                )}
                <p className="mt-2 line-clamp-2 max-w-[62ch] text-[0.9375rem] text-suave">{a.texto}</p>
                {a.permiteInteresse && (
                  <Link href={`/admin/avisos/${a.id}#confirmados`} className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-[6px]">
                    <UsersRound aria-hidden className="size-5" strokeWidth={1.8} />
                    {a.totalInteressados === 0 ? "Ninguém confirmou ainda" : plural(a.totalInteressados, "pessoa esperada", "pessoas esperadas")}
                  </Link>
                )}
              </div>
              <div className="col-span-2 sm:col-span-1 sm:col-start-2">
                <AcoesAviso id={a.id} titulo={a.titulo} fixado={a.fixado} interessados={a.totalInteressados} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Area>
  );
}
