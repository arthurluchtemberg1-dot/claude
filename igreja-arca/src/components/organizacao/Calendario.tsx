"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { classesBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { ROTULO_CATEGORIA_AVISO } from "@/lib/dominio";
import { analisarData, DIAS_SEMANA, DIAS_SEMANA_CURTOS, formatarDataLonga, horaDoInstante, MESES } from "@/lib/tempo";
import type { DiaCalendario, ItemCalendario, MesCalendario } from "@/server/organizacao";

const hrefMes = (m: { ano: number; mes: number }) => `/organizacao?mes=${m.ano}-${String(m.mes).padStart(2, "0")}`;
const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function Marca({ tipo, className }: { tipo: ItemCalendario["tipo"]; className?: string }) {
  return <span aria-hidden className={cx("shrink-0", tipo === "culto" ? "h-2.5 w-2 rounded-t-full bg-current" : "size-2 rounded-full bg-dourado", className)} />;
}

/** O número do dia já está escrito na tela; isto completa a frase para quem ouve: "22 de dezembro, terça-feira, hoje. Culto..." */
function restoDoDia(d: DiaCalendario): string {
  const itens = d.itens.map((i) => `${i.titulo} às ${horaDoInstante(i.inicio)}`).join(", ");
  const [semana, data] = formatarDataLonga(d.data).split(", ");
  return ` ${data?.replace(/^\d+ /, "")}, ${semana}${d.hoje ? ", hoje" : ""}. ${itens || "Nada marcado"}`;
}

/** Use com `key={ano-mes}` para recomeçar a seleção a cada mês. */
export function Calendario({ mes }: { mes: MesCalendario }) {
  const dias = mes.semanas.flat().filter((d): d is DiaCalendario => !!d);
  const inicial = dias.find((d) => d.hoje) ?? dias.find((d) => d.itens.length) ?? dias[0];
  const [escolhido, setEscolhido] = useState(inicial?.data ?? "");
  const dia = dias.find((d) => d.data === escolhido) ?? inicial;
  const eventos = dias.flatMap((d) => d.itens.filter((i) => i.tipo === "evento").map((i) => ({ ...i, data: d.data })));
  const nomeMes = MESES[mes.mes - 1] ?? "";

  return (
    <div className="grid gap-10 lg:grid-cols-[1.75fr_1fr] lg:gap-12">
      <div className="min-w-0">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3 aria-live="polite" className="text-secao text-marrom">
            <span className="inline-block first-letter:uppercase">{nomeMes}</span> <span className="font-medium text-suave">{mes.ano}</span>
          </h3>
          <nav aria-label="Mudar o mês" className="flex gap-1">
            {(
              [
                [mes.anterior, ChevronLeft],
                [mes.proximo, ChevronRight],
              ] as const
            ).map(([alvo, Icone]) => (
              <Link key={hrefMes(alvo)} href={hrefMes(alvo)} scroll={false} aria-label={`Ver ${MESES[alvo.mes - 1]} de ${alvo.ano}`} className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-areia text-marrom transition-colors hover:bg-bege">
                <Icone aria-hidden className="size-5" strokeWidth={2} />
              </Link>
            ))}
          </nav>
        </div>

        <table className="w-full table-fixed border-separate border-spacing-0.5 sm:border-spacing-1.5">
          <caption className="sr-only">
            Calendário de {nomeMes} de {mes.ano}. Escolha um dia para ver o que acontece.
          </caption>
          <thead>
            <tr>
              {DIAS_SEMANA_CURTOS.map((d, i) => (
                <th key={d} scope="col" className="pb-2 text-center text-[0.8125rem] font-semibold text-suave md:pl-2.5 md:text-left md:text-[0.9375rem]">
                  <abbr title={DIAS_SEMANA[i]} className="no-underline">
                    {d}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mes.semanas.map((semana, s) => (
              <tr key={s}>
                {semana.map((d, i) => {
                  if (!d) return <td key={i} />;
                  const sim = d.data === dia?.data;
                  return (
                    <td key={i} className="p-0 align-top">
                      <button
                        type="button"
                        aria-pressed={sim}
                        aria-current={d.hoje ? "date" : undefined}
                        onClick={() => setEscolhido(d.data)}
                        className={cx(
                          "flex h-14 w-full flex-col items-center gap-1 rounded-xl pt-1.5 transition-colors md:h-28 md:items-stretch md:rounded-2xl md:p-2.5 md:text-left",
                          sim ? "tom-escuro bg-marrom" : d.itens.length ? "bg-bege/75 text-marrom hover:bg-areia" : "text-suave hover:bg-bege/50",
                        )}
                      >
                        <span className={cx("flex size-7 items-center justify-center rounded-full text-base font-bold tabular-nums leading-none", d.hoje && (sim ? "bg-creme text-marrom" : "bg-marrom text-creme"))}>{analisarData(d.data)?.dia}</span>
                        <span className="sr-only">{restoDoDia(d)}</span>
                        <span aria-hidden className="flex gap-1 md:hidden">
                          {d.itens.slice(0, 4).map((x) => (
                            <Marca key={x.tipo + x.id} tipo={x.tipo} />
                          ))}
                        </span>
                        <span aria-hidden className="hidden min-h-0 flex-col gap-1 overflow-hidden md:flex">
                          {d.itens.slice(0, 2).map((x) => (
                            <span key={x.tipo + x.id} className="flex items-center gap-1.5 text-[0.8125rem] font-semibold leading-tight">
                              <Marca tipo={x.tipo} />
                              <span className="truncate">{horaDoInstante(x.inicio)}</span>
                            </span>
                          ))}
                          {d.itens.length > 2 && <span className="text-[0.8125rem] leading-tight">mais {d.itens.length - 2}</span>}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p aria-hidden className="mt-4 flex gap-6 text-[0.9375rem] text-suave">
          <span className="flex items-center gap-2">
            <Marca tipo="culto" className="text-marrom" /> Culto
          </span>
          <span className="flex items-center gap-2">
            <Marca tipo="evento" /> Evento
          </span>
        </p>
      </div>

      <div className="min-w-0 lg:pt-1">
        {dia && (
          <div aria-live="polite" className="arco-baixo bg-bege px-6 pb-7 pt-12 sm:px-8">
            <h3 className="text-cartao text-marrom first-letter:uppercase">{formatarDataLonga(dia.data)}</h3>
            {dia.itens.length ? (
              <ul className="mt-3 divide-y-[1.5px] divide-areia">
                {dia.itens.map((i) => (
                  <li key={i.tipo + i.id}>
                    <Link href={i.link} className="group flex items-center gap-4 py-4">
                      <span className="w-[4.25rem] shrink-0 whitespace-nowrap text-lg font-extrabold tracking-[-0.03em] text-marrom">{horaDoInstante(i.inicio)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold decoration-dourado decoration-2 underline-offset-4 group-hover:underline">{i.titulo}</span>
                        <span className="block text-[0.9375rem]">{i.tipo === "culto" ? "Culto da semana" : i.categoria ? ROTULO_CATEGORIA_AVISO[i.categoria] : "Evento"}</span>
                      </span>
                      <ArrowRight aria-hidden className="size-5 shrink-0 text-marrom" strokeWidth={1.8} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3">Nada marcado neste dia. Bom para descansar e para orar em casa.</p>
            )}
          </div>
        )}
        <div className="mt-8">
          <h3 className="text-cartao text-marrom">{eventos.length ? `${contar(eventos.length, "evento", "eventos")} em ${nomeMes}` : `Sem eventos em ${nomeMes}`}</h3>
          {eventos.length ? (
            <ul className="mt-3 space-y-1">
              {eventos.map((e) => (
                <li key={e.id}>
                  <Link href={e.link} className="flex min-h-11 items-baseline gap-3 py-2 hover:underline">
                    <span className="w-14 shrink-0 font-semibold tabular-nums text-suave">
                      {analisarData(e.data)?.dia}/{String(mes.mes).padStart(2, "0")}
                    </span>
                    <span className="font-semibold">{e.titulo}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-suave">
              Os cultos seguem firmes toda semana. <Link href="/avisos" className={classesBotao({ variante: "texto", tamanho: "pequeno" })}>Ver os avisos</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
