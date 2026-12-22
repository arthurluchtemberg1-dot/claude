import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { CapituloCulto } from "@/components/cultos/CapituloCulto";
import { MinhasPresencas } from "@/components/cultos/MinhasPresencas";
import { ProximoCulto } from "@/components/cultos/ProximoCulto";
import { paraTela } from "@/components/cultos/tipos";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Recipiente } from "@/components/ui/Texto";
import { formatarHora, nomeDiaSemana, ocorrenciaNaData } from "@/lib/tempo";
import { listarCultos, minhasPresencas } from "@/server/cultos";
import { atorAtual } from "@/server/sessao";

export const metadata: Metadata = {
  title: "Cultos e horários",
  description: "Os dias e horários dos cultos da Igreja Arca, quanto falta para o próximo e um jeito simples de confirmar que você vem.",
  alternates: { canonical: "/cultos" },
};

export default async function PaginaCultos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const agora = new Date();
  const eu = await atorAtual();
  const [todos, minhas, busca] = await Promise.all([listarCultos(), eu ? minhasPresencas(eu, agora) : null, searchParams]);
  // A semana na ordem em que a gente vive: começa na segunda e termina no domingo.
  const cultos = [...todos].sort((a, b) => ((a.diaSemana + 6) % 7) - ((b.diaSemana + 6) % 7) || a.hora.localeCompare(b.hora));

  // Quem tocou em "confirmar" antes de entrar volta para cá com o culto e a data.
  const pedido = eu && typeof busca.confirmar === "string" ? cultos.find((c) => c.id === busca.confirmar) : undefined;
  const dataPedida = pedido && typeof busca.data === "string" ? ocorrenciaNaData(pedido, busca.data) : null;
  const confirmar = pedido && dataPedida && dataPedida.fim > agora ? { id: pedido.id, data: dataPedida.data } : null;

  return (
    <>
      <CabecalhoPagina forma="imersivo" altura="media" foto="louvor" titulo="Tem um lugar guardado pra você" texto="De madrugada, no meio da semana ou no domingo inteiro. Escolha o seu encontro e venha como está.">
        {cultos.length > 0 && <ProximoCulto cultos={cultos.map(paraTela)} agora={agora} />}
      </CabecalhoPagina>

      {cultos.length === 0 ? (
        <Recipiente className="py-12">
          <EstadoVazio icone={CalendarDays} titulo="A agenda está sendo preparada" texto="Os horários dos cultos aparecem aqui assim que a liderança publicar." />
        </Recipiente>
      ) : (
        <>
          <Recipiente className="pb-12 pt-10 sm:pb-16 sm:pt-14">
            <nav aria-label="Cultos da semana">
              <ul className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4 lg:gap-0">
                {cultos.map((c) => (
                  <li key={c.id} className="lg:border-l-[1.5px] lg:border-areia lg:pl-6">
                    <Link href={`#${c.id}`} className="group block rounded-xl py-1">
                      <span className="block text-suave">{nomeDiaSemana(c.diaSemana)}</span>
                      <span className="block text-[2.25rem] font-extrabold leading-tight tracking-[-0.055em] text-marrom tabular-nums">{formatarHora(c.hora)}</span>
                      <span className="font-semibold leading-snug underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors group-hover:decoration-dourado">{c.nome}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Recipiente>
          {cultos.map((c, i) => (
            <CapituloCulto
              key={c.id}
              culto={c}
              indice={i}
              agora={agora}
              presencas={(minhas?.proximas ?? []).filter((p) => p.cultoId === c.id).map((p) => ({ data: p.data, acompanhantes: p.acompanhantes, criancas: p.criancas }))}
              confirmar={confirmar?.id === c.id ? confirmar.data : undefined}
            />
          ))}
          <MinhasPresencas presencas={minhas} cultos={cultos} agora={agora} />
        </>
      )}
    </>
  );
}
