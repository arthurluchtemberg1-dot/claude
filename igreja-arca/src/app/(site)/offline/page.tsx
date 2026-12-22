import type { Metadata } from "next";
import { SemInternet } from "@/components/pwa/SemInternet";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Secao } from "@/components/ui/Texto";

export const metadata: Metadata = { title: "Sem internet", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function PaginaSemInternet() {
  return (
    <>
      <CabecalhoPagina forma="soleira" titulo="A internet deu uma pausa. A casa, não." texto="Assim que a conexão voltar, esta tela se abre sozinha." />
      <Secao>
        <SemInternet agora={new Date()} />
      </Secao>
    </>
  );
}
