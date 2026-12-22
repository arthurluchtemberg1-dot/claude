"use client";

import Link from "next/link";
import { DataPorta } from "@/components/servir/DataPorta";
import { LinhaEscala } from "@/components/servir/MinhaEscala";
import { classesBotao } from "@/components/ui/Botao";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { useAcao } from "@/components/ui/useAcao";
import { dataSP, formatarDataLonga, horaDoInstante } from "@/lib/tempo";
import { acaoCancelarInteresse } from "@/server/acoes/avisos";
import { acaoCancelarPresenca } from "@/server/acoes/cultos";
import type { ItemEscala } from "@/server/servir";

export type ItemAgenda =
  | { tipo: "culto"; id: string; inicio: Date; titulo: string; cultoId: string; data: string; acompanhantes: number; criancas: number }
  | { tipo: "evento"; id: string; inicio: Date; titulo: string; acompanhantes: number }
  | { tipo: "escala"; id: string; inicio: Date; escala: ItemEscala };

function comQuem(acompanhantes: number, criancas = 0): string {
  if (!acompanhantes) return "Você vai";
  const c = criancas === 0 ? "" : criancas === 1 ? ", sendo 1 criança" : `, sendo ${criancas} crianças`;
  return `Você e mais ${acompanhantes} ${acompanhantes === 1 ? "pessoa" : "pessoas"}${c}`;
}
const LINK = classesBotao({ variante: "texto", tamanho: "pequeno" });

function LinhaPresenca({ item, agora }: { item: Exclude<ItemAgenda, { tipo: "escala" }>; agora: Date }) {
  const confirmar = useConfirmar();
  const culto = useAcao(acaoCancelarPresenca);
  const evento = useAcao(acaoCancelarInteresse);
  const enviando = culto.enviando || evento.enviando;
  const data = item.tipo === "culto" ? item.data : dataSP(item.inicio);
  const comecou = item.inicio.getTime() <= agora.getTime();
  return (
    <div className="flex items-start gap-4 sm:gap-5">
      <DataPorta data={data} />
      <div className="min-w-0 flex-1 pt-1">
        <h3 className="text-cartao">{item.titulo}</h3>
        <p className="mt-0.5 text-suave">
          <span className="block first-letter:uppercase">{formatarDataLonga(data)}, às {horaDoInstante(item.inicio)}</span>
          <span className="block">{comecou ? "Acontecendo agora" : item.tipo === "culto" ? comQuem(item.acompanhantes, item.criancas) : comQuem(item.acompanhantes)}</span>
        </p>
        <div className="mt-1 flex flex-wrap gap-x-5">
          <Link href={item.tipo === "culto" ? `/cultos#${item.cultoId}` : `/avisos/${item.id}`} className={LINK}>
            {comecou ? "Ver detalhes" : "Ver ou mudar"}
          </Link>
          {!comecou && (
            <button
              type="button"
              disabled={enviando}
              className={LINK}
              onClick={async () => {
                if (!(await confirmar({ titulo: "Não vai mais conseguir ir?", texto: `Vamos liberar o seu lugar em ${item.titulo}. Se mudar de ideia, é só confirmar de novo.`, confirmar: "Desmarcar", cancelar: "Eu vou, sim" }))) return;
                if (item.tipo === "culto") culto.executar({ cultoId: item.cultoId, data: item.data });
                else evento.executar({ avisoId: item.id });
              }}
            >
              {enviando ? "Desmarcando..." : "Desmarcar"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Agenda({ itens, agora }: { itens: ItemAgenda[]; agora: Date }) {
  return (
    <ul className="space-y-8">
      {itens.map((i) => (
        <li key={i.tipo + i.id}>{i.tipo === "escala" ? <LinhaEscala item={i.escala} agora={agora} /> : <LinhaPresenca item={i} agora={agora} />}</li>
      ))}
    </ul>
  );
}
