import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormularioEntrar } from "@/components/conta/FormularioEntrar";
import { MolduraConta } from "@/components/conta/MolduraConta";
import { linkConta, textoDoMotivo } from "@/components/conta/motivos";
import { LinkBotao } from "@/components/ui/Botao";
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
    <MolduraConta foto="alegria" titulo="Que bom que você veio" texto={textoDoMotivo(motivo) ?? "Entre para confirmar presença, pedir oração e acompanhar a sua caminhada."}>
      <FormularioEntrar destino={destino} />
      <div className="mt-9 border-t border-areia pt-7">
        <p className="text-cartao">Ainda não tem conta?</p>
        <p className="mt-1 text-suave">Tem um lugar pra você aqui. Leva uns dois minutos.</p>
        <LinkBotao href={linkConta("/cadastro", destino, motivo)} variante="suave" tamanho="grande" largo className="mt-4">
          Criar minha conta
        </LinkBotao>
      </div>
    </MolduraConta>
  );
}
