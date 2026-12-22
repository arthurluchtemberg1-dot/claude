"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { BotaoPresenca } from "@/components/cultos/BotaoPresenca";
import { textoConvite } from "@/components/cultos/convite";
import { descreverGrupo, type CultoNaTela, type PresencaNaTela } from "@/components/cultos/tipos";
import { useProximoEntre } from "@/components/cultos/useProxima";
import { BotaoCompartilhar } from "@/components/ui/BotaoCompartilhar";
import { ContagemRegressiva } from "@/components/ui/ContagemRegressiva";
import { Foto } from "@/components/ui/Foto";
import type { NomeFoto } from "@/lib/fotos";
import { formatarDataLonga, formatarHora } from "@/lib/tempo";

export interface CultoDaSemana extends CultoNaTela {
  foto: NomeFoto;
  /** Presença já confirmada na próxima data. */
  presencas: PresencaNaTela[];
}

export function BotaoProximaPresenca({ cultos, agora }: { cultos: CultoDaSemana[]; agora: Date }) {
  const p = useProximoEntre(cultos, agora);
  if (!p) return null;
  return (
    <BotaoPresenca key={p.culto.id} culto={p.culto} presencas={p.culto.presencas} agora={agora} variante="claro">
      Confirmar presença no próximo culto
    </BotaoPresenca>
  );
}

/** A porta: o próximo culto dentro de um arco, com contagem ao vivo. */
export function PortaDoCulto({ cultos, agora }: { cultos: CultoDaSemana[]; agora: Date }) {
  const router = useRouter();
  const p = useProximoEntre(cultos, agora);
  if (!p) return null;
  const { culto, ocorrencia: oc, ms } = p;
  const minha = culto.presencas.find((x) => x.data === oc.data);
  return (
    <div className="arco-caixa relative">
      <span aria-hidden className="arco pointer-events-none absolute -inset-2.5 border-[1.5px] border-dourado/70 [--pe-do-arco:2.1rem] sm:-inset-4 sm:[--pe-do-arco:2.4rem]" style={{ borderTopLeftRadius: "calc(50cqw + 1rem)", borderTopRightRadius: "calc(50cqw + 1rem)" }} />
      <article aria-label="Próximo culto" className="arco tom-escuro relative isolate flex flex-col justify-end overflow-hidden bg-profundo">
        <div className="absolute inset-x-0 top-0 -z-10 h-[62%]">
          <Foto key={culto.foto} foto={culto.foto} decorativa tamanhos="(min-width: 64rem) 32rem, 92vw" />
          <span className="absolute inset-0 bg-linear-to-t from-profundo via-profundo/25 via-55% to-profundo/10" />
        </div>
        <div className="px-6 pb-7 pt-[86cqw] sm:px-10 sm:pb-10 sm:pt-[78cqw]">
          <h3 className="text-secao">{culto.nome}</h3>
          <p className="mt-1.5 text-guia font-medium first-letter:uppercase">
            {formatarDataLonga(oc.data)}, às {formatarHora(culto.hora)}
          </p>
          <ContagemRegressiva key={oc.data} alvo={oc.inicio} fim={oc.fim} agora={agora} aoTerminar={() => router.refresh()} className="mt-6" />
          {minha && <p className="mt-5 text-suave">{descreverGrupo(minha)}. A casa já está te esperando.</p>}
          <div className="mt-6 grid gap-2.5">
            <BotaoPresenca key={culto.id} culto={culto} presencas={culto.presencas} agora={agora} variante="claro" largo />
            <BotaoCompartilhar texto={textoConvite(culto, oc.data, new Date(ms))} caminho={`/cultos#${culto.id}`} titulo={culto.nome} tituloJanela="Quem você quer trazer?" icone={Send} tamanho="grande" largo>
              Convidar alguém
            </BotaoCompartilhar>
          </div>
        </div>
      </article>
    </div>
  );
}
