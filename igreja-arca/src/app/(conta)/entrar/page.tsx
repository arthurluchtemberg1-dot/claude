import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EscolhaConta } from "@/components/conta/EscolhaConta";
import { FormularioEntrar } from "@/components/conta/FormularioEntrar";
import { MolduraConta } from "@/components/conta/MolduraConta";
import { textoDoMotivo } from "@/components/conta/motivos";
import { caminhoSeguro } from "@/lib/caminho";
import { atorAtual } from "@/server/sessao";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

type Busca = Promise<Record<string, string | string[] | undefined>>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PaginaEntrar({ searchParams }: { searchParams: Busca }) {
  const p = await searchParams;
  const destino = caminhoSeguro(um(p.voltar));
  if (await atorAtual()) redirect(destino);
  const motivo = um(p.motivo);

  return (
    <MolduraConta foto="hero" titulo="Que bom que você veio" texto={textoDoMotivo(motivo) ?? "Entre para confirmar presença, pedir oração e acompanhar a sua caminhada."} antes={<EscolhaConta atual="/entrar" voltar={destino} motivo={motivo} />}>
      <FormularioEntrar destino={destino} />
    </MolduraConta>
  );
}
