import type { Metadata } from "next";
import { GuiaInstalar } from "@/components/instalar/GuiaInstalar";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Secao } from "@/components/ui/Texto";

export const metadata: Metadata = {
  title: "Instale o app da Arca",
  description: "Coloque a Igreja Arca na tela do seu celular em menos de um minuto. Passo a passo para iPhone e Android.",
  alternates: { canonical: "/instalar" },
};

export default function PaginaInstalar() {
  return (
    <>
      <CabecalhoPagina forma="soleira" titulo="A Arca na tela do seu celular" texto="Sem loja de aplicativos e sem ocupar espaço. Em menos de um minuto, a porta da casa fica a um toque de você." />
      <Secao>
        <GuiaInstalar />
      </Secao>
      <Secao tom="bege" titulo="O que muda quando você instala">
        <dl className="grid gap-x-12 gap-y-7 md:grid-cols-3">
          {[
            ["Abre como aplicativo", "Tela cheia, sem barra de endereço. Tocou, entrou."],
            ["Funciona sem internet", "As páginas públicas que você já visitou continuam abrindo quando o sinal cai."],
            ["Você não precisa entrar toda vez", "A sua conta continua aberta neste aparelho, até você sair."],
          ].map(([t, d]) => (
            <div key={t} className="border-t-[1.5px] border-areia pt-5">
              <dt className="text-cartao text-marrom">{t}</dt>
              <dd className="mt-1.5 text-marrom">{d}</dd>
            </div>
          ))}
        </dl>
      </Secao>
    </>
  );
}
