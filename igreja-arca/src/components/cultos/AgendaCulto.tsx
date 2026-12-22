"use client";

import { CalendarPlus, Check, Send } from "lucide-react";
import { useState } from "react";
import { classesBotao } from "@/components/ui/Botao";
import { BotaoCompartilhar } from "@/components/ui/BotaoCompartilhar";
import { ContagemRegressiva, useAgora } from "@/components/ui/ContagemRegressiva";
import { cx } from "@/components/ui/cx";
import { formatarDataCurta, formatarDataLonga, formatarHora, quandoRelativo } from "@/lib/tempo";
import { BotaoPresenca } from "./BotaoPresenca";
import { textoConvite } from "./convite";
import { descreverGrupo, type CultoNaTela, type PresencaNaTela } from "./tipos";
import { useProximas } from "./useProxima";

/** Próximas datas de um culto, contagem e tudo o que dá para fazer com elas. */
export function AgendaCulto({ culto, presencas, agora, confirmar, escuro }: { culto: CultoNaTela; presencas: PresencaNaTela[]; agora: Date; /** Data vinda do login (?confirmar=). */ confirmar?: string; escuro?: boolean }) {
  const datas = useProximas(culto, agora, 4);
  const ms = useAgora(agora);
  const [escolhida, setEscolhida] = useState(confirmar ?? "");
  const oc = datas.find((d) => d.data === escolhida) ?? datas[0];
  if (!oc) return null;
  const minha = presencas.find((p) => p.data === oc.data);
  const naProxima = oc === datas[0];

  return (
    <div className="@container">
      <p className="text-cartao first-letter:uppercase">
        {formatarDataLonga(oc.data)}, às {formatarHora(culto.hora)}
      </p>
      <p className="mt-1 text-suave">
        {minha ? descreverGrupo(minha) : naProxima ? <ContagemRegressiva alvo={oc.inicio} fim={oc.fim} agora={agora} formato="linha" /> : "Já dá para guardar o seu lugar"}
      </p>

      <fieldset className="mt-5">
        <legend className="sr-only">Escolha a data do {culto.nome}</legend>
        <div className="grid max-w-md grid-cols-4 gap-2">
          {datas.map((d) => {
            const vou = presencas.some((p) => p.data === d.data);
            const relativo = quandoRelativo(d.data, new Date(ms));
            const curto = relativo === "hoje" || relativo === "amanhã" ? relativo : formatarDataCurta(d.data);
            return (
              <label
                key={d.data}
                className={cx(
                  "relative flex min-h-15 flex-col items-center justify-center rounded-t-[1.75rem] rounded-b-xl border-[1.5px] px-1 pb-2 pt-3 text-center text-[0.9375rem] font-semibold leading-tight transition-colors duration-200",
                  "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-anel",
                  escuro ? "border-areia/45 hover:border-creme has-checked:border-creme has-checked:bg-creme has-checked:text-profundo" : "border-campo/70 hover:border-marrom has-checked:border-marrom has-checked:bg-marrom has-checked:text-creme",
                )}
              >
                <input type="radio" name={`data-${culto.id}`} value={d.data} checked={d === oc} onChange={() => setEscolhida(d.data)} className="sr-only" />
                {curto}
                {vou && (
                  <>
                    <Check aria-hidden className="mt-0.5 size-4" strokeWidth={3} />
                    <span className="sr-only">presença confirmada</span>
                  </>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 grid grid-cols-2 items-center gap-2.5 @max-[17rem]:grid-cols-1 @min-[31rem]:flex">
        <BotaoPresenca culto={culto} presencas={presencas} agora={agora} data={oc.data} abrirAoChegar={!!confirmar} variante={escuro ? "claro" : "primario"} className="@max-[31rem]:col-span-full" />
        <BotaoCompartilhar texto={textoConvite(culto, oc.data, new Date(ms))} caminho={`/cultos#${culto.id}`} titulo={culto.nome} tituloJanela="Quem você quer trazer?" icone={Send} tamanho="grande" className="@max-[31rem]:px-3!">
          Convidar
        </BotaoCompartilhar>
        <a href={`/api/calendario/culto/${encodeURIComponent(culto.id)}?data=${oc.data}`} download className={cx(classesBotao({ variante: "contorno", tamanho: "grande" }), "@max-[31rem]:px-3!")}>
          <CalendarPlus aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />
          Calendário
          <span className="sr-only">: baixar o {culto.nome} para o seu celular</span>
        </a>
      </div>
    </div>
  );
}
