"use client";

import { BotaoCompartilhar } from "@/components/ui/BotaoCompartilhar";
import { useAgora } from "@/components/ui/ContagemRegressiva";
import { Foto } from "@/components/ui/Foto";
import { Recipiente } from "@/components/ui/Texto";
import type { NomeFoto } from "@/lib/fotos";
import { versiculoDoDia } from "@/lib/versiculos";

/** Uma palavra por dia, igual para toda a família. */
export function VersiculoDoDia({ agora, foto }: { agora: Date; foto: NomeFoto }) {
  const v = versiculoDoDia(new Date(useAgora(agora)));
  return (
    <section aria-labelledby="versiculo-titulo" className="tom-escuro relative isolate overflow-hidden bg-profundo">
      <Foto foto={foto} corte="auto" decorativa className="absolute inset-0 -z-10 opacity-45" />
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-profundo/80 via-profundo/55 to-profundo/90" />
      <Recipiente className="flex min-h-[34rem] flex-col items-center justify-center py-20 text-center sm:min-h-[40rem]">
        <h2 id="versiculo-titulo" className="text-cartao text-areia">
          Palavra para hoje
        </h2>
        <figure className="mt-7">
          <blockquote className="mx-auto max-w-[22ch] text-[clamp(1.75rem,1.2rem+2.7vw,3.75rem)] font-bold leading-[1.12] tracking-[-0.04em] text-balance">{v.texto}</blockquote>
          <figcaption className="mt-7">
            <span className="block text-guia font-semibold">{v.referencia}</span>
            <span className="text-[0.9375rem] text-suave">{v.fonte === "paráfrase livre" ? "em paráfrase livre" : v.fonte}</span>
          </figcaption>
        </figure>
        <BotaoCompartilhar texto={`“${v.texto}”\n${v.referencia} (${v.fonte})\n\nPalavra de hoje no app da Igreja Arca.`} caminho="/" titulo="Palavra para hoje" tituloJanela="Mande esta palavra para alguém" className="mt-9">
          Enviar para alguém
        </BotaoCompartilhar>
      </Recipiente>
    </section>
  );
}
