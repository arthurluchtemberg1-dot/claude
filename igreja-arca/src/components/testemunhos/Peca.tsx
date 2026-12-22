import Link from "next/link";
import type { ReactNode } from "react";
import { SeloExemplo } from "@/components/ui/Selo";
import { cx } from "@/components/ui/cx";
import { ROTULO_CATEGORIA_TESTEMUNHO } from "@/lib/dominio";
import { formatarDia } from "@/lib/tempo";
import type { Testemunho } from "@/server/testemunhos";
import { BotaoGloria } from "./BotaoGloria";
import { entreAspas, paragrafos, trechoFinal } from "./texto";

/** Os jeitos de diagramar uma história no mural. A variação é de página, nunca um juízo sobre a história. */
export type Diagramacao = "abertura" | "citacao" | "soleira" | "manchete" | "palavra";

function Titulo({ t, className }: { t: Testemunho; className?: string }) {
  return (
    <h3 className={cx("text-secao [overflow-wrap:anywhere]", className)}>
      {/* O link cobre a peça inteira; o botão de glória fica por cima. */}
      <Link href={`/testemunhos/${t.id}`} className="outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-anel">
        <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_2px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-500 ease-casa group-hover:bg-[length:100%_2px]">{t.titulo}</span>
      </Link>
    </h3>
  );
}

function Assinatura({ t, forte, centro }: { t: Testemunho; /** Sobre bege ou areia: texto secundário mais escuro. */ forte?: boolean; centro?: boolean }) {
  return (
    <div className={cx("text-[0.9375rem] leading-snug", centro && "text-center")}>
      <p className="font-semibold">{t.nome}</p>
      <p className={cx("mt-0.5", forte ? "text-marrom" : "text-suave")}>
        {ROTULO_CATEGORIA_TESTEMUNHO[t.categoria]}, <span className="whitespace-nowrap">{formatarDia(t.data)}</span>
      </p>
      {t.exemplo && <SeloExemplo className={cx("mt-2", forte && "text-marrom!")} />}
    </div>
  );
}

function Moldura({ t, className, children }: { t: Testemunho; className: string; children: ReactNode }) {
  return (
    <article id={`t-${t.id}`} className={cx("group relative mb-5 break-inside-avoid transition-[transform,box-shadow] duration-300 ease-casa sm:mb-6", className)}>
      {children}
    </article>
  );
}

export function Peca({ t, forma }: { t: Testemunho; forma: Diagramacao }) {
  const gloria = (classe?: string) => <BotaoGloria id={t.id} glorias={t.glorias} jaGlorifiquei={t.jaGlorifiquei} ancora={`t-${t.id}`} className={cx("relative z-10", classe)} />;
  const comeco = paragrafos(t.historia)[0] ?? "";
  const fim = trechoFinal(t.historia);

  if (t.fotoUrl) {
    return (
      <Moldura t={t} className="arco-baixo overflow-hidden bg-branco shadow-suave hover:shadow-alta">
        {/* eslint-disable-next-line @next/next/no-img-element -- foto enviada com o testemunho, servida por rota que confere a moderação */}
        <img src={t.fotoUrl} alt="" loading="lazy" className="max-h-[26rem] w-full object-cover object-[50%_28%]" />
        <div className="p-6 sm:p-7">
          <Titulo t={t} className="text-marrom" />
          <p className="mt-3 line-clamp-4">{comeco}</p>
          <div className="mt-5 space-y-4">
            <Assinatura t={t} />
            {gloria("text-marrom")}
          </div>
        </div>
      </Moldura>
    );
  }
  if (forma === "citacao" && fim) {
    return (
      <Moldura t={t} className="tom-escuro rounded-cartao bg-profundo px-6 pb-7 pt-8 hover:-translate-y-1 hover:shadow-alta sm:px-8 sm:pt-10">
        <blockquote className="text-[1.375rem] font-medium leading-[1.36] tracking-[-0.018em] text-areia sm:text-[1.5rem]">{entreAspas(fim)}</blockquote>
        <span aria-hidden className="mt-7 block h-px w-14 bg-dourado" />
        <Titulo t={t} className="mt-6 text-cartao!" />
        <div className="mt-3 space-y-5">
          <Assinatura t={t} />
          {gloria()}
        </div>
      </Moldura>
    );
  }
  if (forma === "soleira") {
    return (
      <Moldura t={t} className="arco-baixo bg-bege px-6 pb-8 pt-14 text-center hover:-translate-y-1 hover:shadow-alta sm:px-9 sm:pt-20">
        <Titulo t={t} className="text-marrom" />
        <p className="mt-4 line-clamp-5">{comeco}</p>
        <div className="mt-6 space-y-5">
          <Assinatura t={t} forte centro />
          {gloria("text-profundo")}
        </div>
      </Moldura>
    );
  }
  if (forma === "palavra" && t.versiculo) {
    return (
      <Moldura t={t} className="rounded-cartao bg-areia p-6 hover:-translate-y-1 hover:shadow-alta sm:p-8">
        <Titulo t={t} className="text-profundo" />
        <p className="mt-4 line-clamp-3 text-profundo">{comeco}</p>
        <p className="mt-6 border-t-[1.5px] border-marrom/35 pt-5 font-semibold leading-snug text-marrom">
          {t.versiculo}
          {t.versiculoRef && <span className="mt-1.5 block font-medium">{t.versiculoRef}</span>}
        </p>
        <div className="mt-6 space-y-5 text-profundo">
          <Assinatura t={t} forte />
          {gloria()}
        </div>
      </Moldura>
    );
  }
  if (forma === "manchete") {
    return (
      <Moldura t={t} className="border-t-[3px] border-marrom pb-5 pt-5">
        <Titulo t={t} className="text-[clamp(1.875rem,1.5rem+1.5vw,2.625rem)]! font-extrabold! leading-[1.04]! text-marrom" />
        <p className="mt-4 line-clamp-4">{comeco}</p>
        <div className="mt-5 space-y-4">
          <Assinatura t={t} />
          {gloria("text-marrom")}
        </div>
      </Moldura>
    );
  }
  return (
    <Moldura t={t} className="rounded-cartao bg-branco p-6 shadow-suave hover:-translate-y-1 hover:shadow-alta sm:p-8">
      <Titulo t={t} className="text-marrom" />
      <p className="mt-4 line-clamp-6 first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:text-[3.6rem] first-letter:font-extrabold first-letter:leading-[0.78] first-letter:text-marrom">{comeco}</p>
      <div className="mt-6 space-y-4">
        <Assinatura t={t} />
        {gloria("text-marrom")}
      </div>
    </Moldura>
  );
}
